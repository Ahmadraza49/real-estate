import crypto from "node:crypto";
import { Router } from "express";
import { mailEnabled, resetEmail, sendMail } from "../mail.js";
import User from "../models/User.js";
import { protect, signToken } from "../middleware/auth.js";

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

router.post("/register", async (req, res) => {
  const name = String(req.body?.name || "").trim().slice(0, 100);
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!name || !email || password.length < 6)
    return res.status(400).json({ message: "Name, email and a password of 6+ characters are required" });
  if (email.length > 200 || !EMAIL_RE.test(email)) return res.status(400).json({ message: "Please enter a valid email" });
  if (password.length > 128) return res.status(400).json({ message: "Password is too long (max 128 characters)" });
  if (await User.exists({ email })) return res.status(409).json({ message: "Email already registered" });
  try {
    const user = await User.create({ name, email, password });
    res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
  } catch (err) {
    // two sign-ups with the same email at the same moment: the unique index rejects the second one
    if (err.code === 11000) return res.status(409).json({ message: "Email already registered" });
    throw err;
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || "").toLowerCase() }).select("+password");
  if (!user || !(await user.matchPassword(String(password || ""))))
    return res.status(401).json({ message: "Invalid email or password" });
  res.json({ token: signToken(user._id), user: publicUser(user) });
});

router.get("/me", protect, (req, res) => res.json({ user: publicUser(req.user) }));

const RESET_MINUTES = 30;
const hashToken = (t) => crypto.createHash("sha256").update(t).digest("hex");
const siteUrl = () => (process.env.CLIENT_URL || "http://localhost:5173").split(",")[0].trim().replace(/\/+$/, "");

// "Forgot password" needs a way to deliver the link: email in production, the server terminal in development.
// Without email set up on the live site the feature is simply switched off and the link is hidden.
const resetAvailable = () => mailEnabled() || process.env.NODE_ENV !== "production";

router.get("/options", (_req, res) => res.json({ passwordReset: resetAvailable() }));

router.post("/forgot", async (req, res) => {
  if (!resetAvailable()) return res.status(503).json({ message: "Password reset isn't available on this site." });
  const email = String(req.body?.email || "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return res.status(400).json({ message: "Please enter a valid email" });
  // same answer whether the email has an account or not, so nobody can probe which emails are registered
  const answer = { message: "If an account exists for this email, a reset link is on its way. Check your inbox and spam folder." };

  const user = await User.findOne({ email });
  // admin/demo passwords come from the server's .env, a reset would be undone on the next restart
  if (!user || user.role !== "user") return res.json(answer);

  const token = crypto.randomBytes(32).toString("hex");
  user.resetTokenHash = hashToken(token);
  user.resetTokenExpires = new Date(Date.now() + RESET_MINUTES * 60 * 1000);
  await user.save();
  const link = `${siteUrl()}/reset-password?token=${token}`;

  if (!mailEnabled()) {
    // development only (see resetAvailable): no email service, so show the link in the terminal
    console.log(`\n[dev] Email is not set up, so here is the reset link for ${email}:\n${link}\n`);
    return res.json(answer);
  }
  try {
    await sendMail({ to: user.email, name: user.name, ...resetEmail({ name: user.name, link }) });
  } catch (err) {
    console.error("Could not send the reset email:", err.message);
    return res.status(502).json({ message: "We couldn't send the email right now. Please try again in a few minutes." });
  }
  res.json(answer);
});

router.post("/reset", async (req, res) => {
  const token = typeof req.body?.token === "string" ? req.body.token : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (password.length < 6 || password.length > 128)
    return res.status(400).json({ message: "Password must be 6 to 128 characters" });
  const user = token
    ? await User.findOne({ resetTokenHash: hashToken(token), resetTokenExpires: { $gt: new Date() } })
    : null;
  if (!user) return res.status(400).json({ message: "This reset link is invalid or has expired. Please ask for a new one." });

  user.password = password;
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save(); // also signs out every other device (passwordChangedAt)
  res.json({ token: signToken(user._id), user: publicUser(user), message: "Password changed. You are now logged in." });
});

export default router;
