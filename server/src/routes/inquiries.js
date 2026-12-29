import { Router } from "express";
import mongoose from "mongoose";
import Inquiry, { KINDS } from "../models/Inquiry.js";
import { protect, adminOnly, adminView } from "../middleware/auth.js";
import { maskEmail, maskPhone } from "../mask.js";

const router = Router();

const str = (v, max = 200) => (v == null || v === "" ? undefined : String(v).slice(0, max));
const num = (v) => (v == null || v === "" || Number.isNaN(Number(v)) ? undefined : Number(v));

router.post("/", async (req, res) => {
  const b = req.body || {};
  const kind = KINDS.includes(b.kind) ? b.kind : "inquiry";
  if (!b.name || !b.email) return res.status(400).json({ message: "Name and email are required" });
  if (!/^\S+@\S+\.\S+$/.test(String(b.email))) return res.status(400).json({ message: "Invalid email" });

  const doc = {
    kind,
    name: String(b.name).slice(0, 100),
    email: String(b.email).slice(0, 200),
    phone: str(b.phone, 40),
    message: str(b.message, 2000) || "",
    contactMethod: ["phone", "email", "whatsapp"].includes(b.contactMethod) ? b.contactMethod : "phone",
  };

  if (kind === "inquiry") {
    if (!doc.message) return res.status(400).json({ message: "Message is required" });
    if (mongoose.isValidObjectId(b.property)) doc.property = b.property;
  }

  if (kind === "viewing") {
    const date = new Date(b.viewingDate);
    if (Number.isNaN(date.getTime())) return res.status(400).json({ message: "Please choose a viewing date" });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) return res.status(400).json({ message: "Viewing date can't be in the past" });
    if (!doc.phone) return res.status(400).json({ message: "Phone is required so the agent can confirm" });
    doc.viewingDate = date;
    doc.viewingTime = str(b.viewingTime, 20);
    if (mongoose.isValidObjectId(b.property)) doc.property = b.property;
  }

  if (kind === "sell") {
    const s = b.sell || {};
    if (!str(s.city) || !doc.phone) return res.status(400).json({ message: "City and phone are required" });
    doc.sell = {
      type: str(s.type, 40),
      city: str(s.city, 80),
      address: str(s.address),
      price: num(s.price),
      area: num(s.area),
      bedrooms: num(s.bedrooms),
    };
    if (Array.isArray(b.images) && b.images.length) {
      const ok = b.images.every(
        (x) => typeof x === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x) && x.length <= 600_000
      );
      if (!ok || b.images.length > 6) return res.status(400).json({ message: "Photos must be up to 6 images (JPG, PNG or WebP)" });
      doc.images = b.images;
    }
  }

  await Inquiry.create(doc);
  const messages = {
    inquiry: "Inquiry received. We will contact you soon.",
    viewing: "Viewing request sent! Our agent will confirm the time with you shortly.",
    sell: "Thanks! Our team will review your property and call you within 24 hours.",
  };
  res.status(201).json({ message: messages[kind] });
});

router.get("/", protect, adminView, async (req, res) => {
  // photos are large data URLs: the list only says how many there are, the admin loads them on demand
  const list = await Inquiry.aggregate([
    { $sort: { createdAt: -1 } },
    { $addFields: { imageCount: { $size: { $ifNull: ["$images", []] } } } },
    { $project: { images: 0 } },
  ]);
  await Inquiry.populate(list, { path: "property", select: "title" });
  if (req.user.role === "demo")
    list.forEach((i) => {
      i.email = maskEmail(i.email);
      i.phone = maskPhone(i.phone);
      i.imageCount = 0;
    });
  res.json(list);
});

router.get("/:id/images", protect, adminOnly, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Not found" });
  const inquiry = await Inquiry.findById(req.params.id).select("images");
  if (!inquiry) return res.status(404).json({ message: "Not found" });
  res.json(inquiry.images || []);
});

router.patch("/:id/read", protect, adminOnly, async (req, res) => {
  const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, { read: true }, { new: true });
  if (!inquiry) return res.status(404).json({ message: "Not found" });
  res.json(inquiry);
});

router.delete("/:id", protect, adminOnly, async (req, res) => {
  await Inquiry.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

export default router;
