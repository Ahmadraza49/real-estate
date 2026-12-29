import { Router } from "express";
import mongoose from "mongoose";
import Property, { TYPES } from "../models/Property.js";
import { protect, adminOnly } from "../middleware/auth.js";
import { parseQuery, buildFilter, getCities, closest, escapeRegex, TYPE_ALIASES } from "../nlp.js";

const router = Router();

const SORTS = {
  newest: { createdAt: -1 },
  "price-asc": { price: 1 },
  "price-desc": { price: -1 },
  "area-desc": { area: -1 },
};

router.get("/", async (req, res) => {
  // ?city[]=x would arrive as an array: take plain strings only
  const one = (v) => (typeof v === "string" ? v : undefined);
  const [q, type, city, minPrice, maxPrice, beds, featured, status] = ["q", "type", "city", "minPrice", "maxPrice", "beds", "featured", "status"].map(
    (k) => one(req.query[k])
  );
  const sort = one(req.query.sort) || "newest";
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(48, Math.max(1, parseInt(req.query.limit) || 9));

  const filter = {};
  let didYouMean = null;
  if (q) {
    // typo tolerant: "islammabad" -> city Islamabad, "flat" -> apartment, leftovers matched as keywords
    const parsed = await parseQuery(q);
    Object.assign(filter, buildFilter({ keywords: parsed.keywords, city: parsed.city, type: parsed.type }));
    if (parsed.corrections.length) didYouMean = parsed.corrections.map((c) => c.to).join(", ");
  }
  if (type && TYPES.includes(type)) filter.type = type;
  if (city) filter.city = new RegExp(`^${escapeRegex(city)}$`, "i");
  if (status === "for-sale" || status === "sold") filter.status = status;
  if (featured === "true") filter.featured = true;
  if (beds) filter.bedrooms = { $gte: Number(beds) };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const [items, total] = await Promise.all([
    Property.find(filter)
      .sort(SORTS[sort] || SORTS.newest)
      .skip((page - 1) * limit)
      .limit(limit),
    Property.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit), didYouMean });
});

router.get("/suggest", async (req, res) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  if (!q) return res.json({ suggestions: [], didYouMean: null });
  const re = new RegExp(escapeRegex(q), "i");
  const cities = await getCities();
  const suggestions = [];
  let didYouMean = null;

  let cityHits = cities.filter((c) => re.test(c));
  if (!cityHits.length) {
    const fixed = closest(q, cities);
    if (fixed) {
      cityHits = [fixed];
      didYouMean = fixed;
    }
  }
  cityHits.forEach((c) => suggestions.push({ kind: "city", label: c, hint: "City", params: { city: c } }));

  Object.entries(TYPE_ALIASES).forEach(([t, list]) => {
    if (list.some((a) => a.startsWith(q)))
      suggestions.push({ kind: "type", label: t[0].toUpperCase() + t.slice(1), hint: "Type", params: { type: t } });
  });

  const props = await Property.find({ $or: [{ title: re }, { address: re }] }).select("title address").limit(4);
  props.forEach((p) => suggestions.push({ kind: "property", label: p.title, hint: p.address, id: p._id }));

  res.json({ suggestions: suggestions.slice(0, 8), didYouMean });
});

router.get("/meta/summary", async (_req, res) => {
  const [cities, types, stats] = await Promise.all([
    Property.distinct("city"),
    Property.aggregate([{ $group: { _id: "$type", count: { $sum: 1 } } }]),
    Property.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          sold: { $sum: { $cond: [{ $eq: ["$status", "sold"] }, 1, 0] } },
        },
      },
    ]),
  ]);
  res.json({
    cities: cities.sort(),
    types: Object.fromEntries(types.map((t) => [t._id, t.count])),
    total: stats[0]?.total || 0,
    sold: stats[0]?.sold || 0,
  });
});

router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(404).json({ message: "Property not found" });
  const property = await Property.findById(req.params.id);
  if (!property) return res.status(404).json({ message: "Property not found" });
  const similar = await Property.find({
    _id: { $ne: property._id },
    $or: [{ city: property.city }, { type: property.type }],
  }).limit(3);
  res.json({ property, similar });
});

// counted separately from GET, so refreshes, admin edits and bots reading the API don't inflate it;
// the site calls this once per visitor session
router.post("/:id/view", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Property not found" });
  await Property.updateOne({ _id: req.params.id }, { $inc: { views: 1 } });
  res.json({ ok: true });
});

router.post("/", protect, adminOnly, async (req, res) => {
  res.status(201).json(await Property.create(req.body));
});

router.put("/:id", protect, adminOnly, async (req, res) => {
  const property = await Property.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!property) return res.status(404).json({ message: "Property not found" });
  res.json(property);
});

router.delete("/:id", protect, adminOnly, async (req, res) => {
  const property = await Property.findByIdAndDelete(req.params.id);
  if (!property) return res.status(404).json({ message: "Property not found" });
  res.json({ message: "Deleted" });
});

export default router;
