import { Router } from "express";
import Property from "../models/Property.js";
import { parseQuery, buildFilter, getCities, formatPrice } from "../nlp.js";

const router = Router();

const SORTS = { "price-asc": { price: 1 }, "price-desc": { price: -1 } };
const TYPE_LABEL = { house: "houses", apartment: "apartments", villa: "villas", plot: "plots", commercial: "commercial properties" };

const brief = (p) => ({
  _id: p._id,
  title: p.title,
  city: p.city,
  address: p.address,
  price: p.price,
  priceLabel: formatPrice(p.price),
  type: p.type,
  bedrooms: p.bedrooms,
  image: p.images?.[0],
});

const TYPE_ONE = { house: "house", apartment: "apartment", villa: "villa", plot: "plot", commercial: "commercial property" };

const describe = (f, total = 2) => {
  const noun = f.type ? (total === 1 ? TYPE_ONE[f.type] : TYPE_LABEL[f.type]) : total === 1 ? "property" : "properties";
  let s = `${f.beds ? `${f.beds}+ bed ` : ""}${noun}`;
  if (f.city) s += ` in ${f.city}`;
  if (f.maxPrice) s += ` under ${formatPrice(f.maxPrice)}`;
  if (f.minPrice) s += ` above ${formatPrice(f.minPrice)}`;
  return s;
};

router.post("/", async (req, res) => {
  const message = String(req.body?.message || "").trim().slice(0, 300);
  if (!message) return res.status(400).json({ message: "Message is required" });
  const lower = message.toLowerCase();
  const cities = await getCities();

  if (/^(hi|hello|hey|salam|assalam|aoa|slam)\b/.test(lower)) {
    return res.json({
      reply: "Hello! I'm Aurum's property assistant. Tell me what you're looking for, e.g. \"3 bed house in Lahore under 5 crore\" or \"plot in Bahawalpur\".",
      suggestions: ["Houses in Lahore", "Plots in Bahawalpur", "Apartment under 2 crore", "Luxury villa"],
    });
  }
  if (/\b(thanks|thank you|shukriya|shukria)\b/.test(lower)) {
    return res.json({ reply: "You're welcome! Ask me anything else about our listings.", suggestions: [] });
  }
  if (/\b(help|what can you do|kya kar)\b/.test(lower)) {
    return res.json({
      reply: `I can search by city, type, bedrooms and budget, and I understand small typos and Roman Urdu. We currently list properties in: ${cities.sort().join(", ")}.`,
      suggestions: ["Cheapest house", "4 bed villa", "Shop in Karachi"],
    });
  }
  if (/\b(contact|agent|call|phone|number)\b/.test(lower)) {
    return res.json({
      reply: "You can reach our agents from the Contact page, or open any property and use the enquiry form on it.",
      suggestions: [],
      link: { label: "Open Contact page", to: "/contact" },
    });
  }

  const parsed = await parseQuery(message);
  const hasFilter = parsed.city || parsed.type || parsed.beds || parsed.minPrice || parsed.maxPrice || parsed.featured || parsed.keywords.length;

  if (!hasFilter) {
    // generic ask ("show properties") -> show featured listings instead of an error
    if (/\b(propert|show|dikha|batao|listing|available|sale)/.test(lower)) {
      const featured = await Property.find({ status: { $ne: "sold" } }).sort({ featured: -1, createdAt: -1 }).limit(4);
      return res.json({
        reply: "Here are some of our featured properties. Tell me a city, type or budget to narrow it down:",
        properties: featured.map(brief),
        link: { label: "See all properties", to: "/properties" },
        suggestions: ["Houses in Lahore", "Cheapest plot", "Luxury villa"],
      });
    }
    return res.json({
      reply: "I didn't catch that. Try something like \"2 bed apartment in Islamabad\" or \"plot under 50 lakh\".",
      suggestions: ["Houses in Lahore", "Cheapest plot", "Luxury villa"],
    });
  }

  if (parsed.unknownPlace) {
    return res.json({
      reply: `Sorry, we don't have listings in "${parsed.unknownPlace}" yet. We currently cover: ${[...cities].sort().join(", ")}.`,
      suggestions: [...cities].sort().slice(0, 4).map((c) => `Properties in ${c}`),
    });
  }

  const sort = SORTS[parsed.sort] || { featured: -1, createdAt: -1 };
  const find = async (p) => {
    const filter = { ...buildFilter(p), status: { $ne: "sold" } };
    const [items, total] = await Promise.all([Property.find(filter).sort(sort).limit(4), Property.countDocuments(filter)]);
    return { items, total };
  };

  let { items, total } = await find(parsed);

  // Extra words ("pool", "marla"...) are only a bonus: if they match nothing, ignore them rather than fail.
  let ignored = "";
  if (!total && parsed.keywords.length) {
    const soft = await find({ ...parsed, keywords: [] });
    if (soft.total) {
      ({ items, total } = soft);
      ignored = ` Nothing mentions "${parsed.keywords.join(" ")}" specifically, so I ignored that.`;
    }
  }

  const note = parsed.corrections.length ? ` (I read "${parsed.corrections[0].from}" as "${parsed.corrections[0].to}")` : "";
  const query = new URLSearchParams();
  if (parsed.city) query.set("city", parsed.city);
  if (parsed.type) query.set("type", parsed.type);
  if (parsed.beds) query.set("beds", parsed.beds);
  if (parsed.minPrice) query.set("minPrice", parsed.minPrice);
  if (parsed.maxPrice) query.set("maxPrice", parsed.maxPrice);
  if (parsed.sort) query.set("sort", parsed.sort);

  if (!total) {
    // step down: drop budget/bedrooms, then the type, so the user always gets the nearest real options
    const base = { ...parsed, keywords: [], beds: undefined, minPrice: undefined, maxPrice: undefined };
    let relaxed = await find(base);
    let what = describe(base);
    if (!relaxed.total && base.type && base.city) {
      relaxed = await find({ ...base, type: undefined });
      what = `properties in ${base.city}`;
    }
    const cityList = [...cities].sort().join(", ");
    return res.json({
      reply: relaxed.total
        ? `I couldn't find an exact match for ${describe(parsed)}${note}. Closest available: ${what}:`
        : `I couldn't find ${describe(parsed)}${note}. We have listings in ${cityList}. Try one of those?`,
      properties: relaxed.items.map(brief),
      suggestions: relaxed.total ? [] : ["Houses in Lahore", "Plots in Bahawalpur", "Cheapest apartment"],
    });
  }

  res.json({
    reply: `I found ${total} ${describe(parsed, total)}${note}.${ignored} Here ${total > 4 ? "are the top 4" : total === 1 ? "is" : "are"}:`,
    properties: items.map(brief),
    link: total > 4 ? { label: `See all ${total}`, to: `/properties?${query}` } : undefined,
    suggestions: [],
  });
});

export default router;
