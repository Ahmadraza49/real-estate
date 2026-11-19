import { Router } from "express";
import mongoose from "mongoose";
import User from "../models/User.js";
import Property from "../models/Property.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/", async (req, res) => {
  const user = await User.findById(req.user._id).populate("favorites");
  res.json(user.favorites);
});

router.get("/ids", (req, res) => res.json(req.user.favorites.map(String)));

router.post("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id) || !(await Property.exists({ _id: req.params.id })))
    return res.status(404).json({ message: "Property not found" });
  await User.updateOne({ _id: req.user._id }, { $addToSet: { favorites: req.params.id } });
  res.json({ message: "Added" });
});

router.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Not found" });
  await User.updateOne({ _id: req.user._id }, { $pull: { favorites: req.params.id } });
  res.json({ message: "Removed" });
});

export default router;
