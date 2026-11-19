import { Router } from "express";
import User from "../models/User.js";
import { protect, signToken } from "../middleware/auth.js";

const router = Router();

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6)
    return res.status(400).json({ message: "Name, email and a password of 6+ characters are required" });
  if (await User.findOne({ email: String(email).toLowerCase() }))
    return res.status(409).json({ message: "Email already registered" });
  const user = await User.create({ name, email, password });
  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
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
