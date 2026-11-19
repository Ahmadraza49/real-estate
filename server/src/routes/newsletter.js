import { Router } from "express";
import Subscriber from "../models/Subscriber.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.post("/", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: "Please enter a valid email" });
  // same answer whether new or existing, so emails can't be probed
  await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
  res.status(201).json({ message: "Thanks for subscribing! You'll hear from us about new listings." });
});

router.get("/", protect, adminOnly, async (_req, res) => {
  res.json(await Subscriber.find().sort({ createdAt: -1 }));
});

router.delete("/:id", protect, adminOnly, async (req, res) => {
  await Subscriber.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

export default router;
