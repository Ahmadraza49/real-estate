import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

export async function protect(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Not authenticated" });
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user) return res.status(401).json({ message: "User no longer exists" });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

export function adminOnly(req, res, next) {
  if (req.user?.role === "demo")
    return res.status(403).json({ message: "This is a read-only demo account, changes are disabled." });
  if (req.user?.role !== "admin") return res.status(403).json({ message: "Admin only" });
  next();
}

// read-only admin pages: the real admin, or the public demo account
export function adminView(req, res, next) {
  if (req.user?.role !== "admin" && req.user?.role !== "demo") return res.status(403).json({ message: "Admin only" });
  next();
}
