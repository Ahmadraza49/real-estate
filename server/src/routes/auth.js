import { Router } from "express";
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

export default router;
