import Property from "./models/Property.js";

export const TYPE_ALIASES = {
  house: ["house", "houses", "home", "homes", "ghar", "kothi"],
  apartment: ["apartment", "apartments", "flat", "flats", "apt"],
  villa: ["villa", "villas"],
  plot: ["plot", "plots", "land", "zameen", "zamin"],
  commercial: ["commercial", "shop", "shops", "dukan", "office", "plaza"],
};

const STOP = new Set([
  "a", "an", "the", "in", "at", "for", "of", "to", "and", "with", "near", "me", "my", "i", "want", "need",
  "show", "find", "looking", "search", "sale", "buy", "property", "properties", "please", "any", "some",
  "mein", "main", "ka", "ki", "ke", "chahiye", "dikhao", "batao", "hai", "koi", "aur", "tak", "se",
  "under", "below", "above", "over", "within", "budget", "price", "around", "bed", "beds", "bedroom", "bedrooms",
  "cheap", "cheapest", "sasta", "luxury", "expensive", "best", "featured", "is", "are", "you", "have", "do",
  "affordable", "premium", "mehnga", "more", "than", "less", "least", "minimum", "maximum", "max", "min",
  "ma", "mai", "may", "wala", "wali", "wale", "mujhe", "mujhy", "hy", "he", "kuch", "ko", "par", "pe", "per",
  "bhi", "ye", "yeh", "wo", "woh", "kisi", "ek", "marla", "kanal", "sqft", "yard", "yards", "available",
]);

// Short names people type or say. Only used when that city really has listings.
const CITY_ALIASES = {
  bwp: "Bahawalpur", bhw: "Bahawalpur", bahawal: "Bahawalpur",
  isb: "Islamabad", isbd: "Islamabad", islo: "Islamabad",
  lhr: "Lahore", lahor: "Lahore",
  khi: "Karachi", karchi: "Karachi",
  rwp: "Rawalpindi", pindi: "Rawalpindi",
  fsd: "Faisalabad", lyallpur: "Faisalabad",
  mux: "Multan",
  pwr: "Peshawar", pesh: "Peshawar",
};

export const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function lev(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

/** Closest candidate within a typo tolerance that scales with word length. */
export function closest(word, candidates) {
  if (word.length < 3) return null;
  const max = word.length <= 4 ? 1 : word.length <= 8 ? 2 : 3;
  let best = null;
  let bestD = Infinity;
  for (const c of candidates) {
    const d = lev(word, c.toLowerCase());
    if (d < bestD) [best, bestD] = [c, d];
  }
  return bestD <= max ? best : null;
}

let cityCache = { at: 0, cities: [] };
export async function getCities() {
  if (Date.now() - cityCache.at > 30000) {
    cityCache = { at: Date.now(), cities: await Property.distinct("city") };
  }
  return cityCache.cities;
}

const aliasToType = Object.fromEntries(
  Object.entries(TYPE_ALIASES).flatMap(([t, list]) => list.map((a) => [a, t]))
);

const UNIT = { crore: 1e7, cr: 1e7, karor: 1e7, lakh: 1e5, lakhs: 1e5, lac: 1e5, million: 1e6, m: 1e6 };

export function formatPrice(n) {
  const t = (x) => String(Number(x.toFixed(2)));
  if (n >= 1e7) return `Rs ${t(n / 1e7)} Crore`;
  if (n >= 1e5) return `Rs ${t(n / 1e5)} Lakh`;
  return `Rs ${n.toLocaleString("en-PK")}`;
}

/** Understands "3 bed house in lahore under 5 crore", "bahawalpur plot", roman-urdu words and typos. */
export async function parseQuery(text) {
  const cities = await getCities();
  const cityByLower = Object.fromEntries(cities.map((c) => [c.toLowerCase(), c]));
  let s = String(text || "").toLowerCase();
  const out = { keywords: [], corrections: [] };

  const beds = s.match(/(\d+)\s*\+?\s*(?:bed(?:room)?s?|bhk|br)\b/);
  if (beds) {
    out.beds = Number(beds[1]);
    s = s.replace(beds[0], " ");
  }

  const money = s.match(/(\d+(?:\.\d+)?)\s*(crore|karor|cr|lakhs?|lac|million|m)\b/);
  if (money) {
    const value = Number(money[1]) * UNIT[money[2]];
    const before = s.slice(Math.max(0, money.index - 18), money.index);
    if (/(above|over|more than|minimum|min|at least)\s*$/.test(before)) out.minPrice = value;
    else out.maxPrice = value;
    s = s.replace(money[0], " ");
  }

  if (/\b(cheap|cheapest|sasta|affordable)\b/.test(s)) out.sort = "price-asc";
  else if (/\b(luxury|expensive|premium|mehnga)\b/.test(s)) out.sort = "price-desc";
  if (/\b(featured|best)\b/.test(s)) out.featured = true;

  const inMatch = s.match(/\b(?:in|at|near|mein|main|me|ma|mai)\s+([a-z]{3,})/);
  const unknownCandidate = inMatch?.[1];

  const words = s.match(/[a-z]+/g) || [];
  for (const raw of words) {
    if (STOP.has(raw)) continue;
    if (cityByLower[raw]) { out.city = cityByLower[raw]; continue; }
    const aliased = CITY_ALIASES[raw] && cityByLower[CITY_ALIASES[raw].toLowerCase()];
    if (aliased) { out.city = aliased; continue; }
    if (aliasToType[raw]) { out.type = aliasToType[raw]; continue; }
    const fixedCity = closest(raw, cities);
    if (fixedCity) {
      out.city = fixedCity;
      out.corrections.push({ from: raw, to: fixedCity });
      continue;
    }
    const fixedType = closest(raw, Object.keys(aliasToType));
    if (fixedType) {
      out.type = aliasToType[fixedType];
      out.corrections.push({ from: raw, to: fixedType });
      continue;
    }
    out.keywords.push(raw);
  }

  if (!out.city && unknownCandidate && out.keywords.includes(unknownCandidate)) {
    out.unknownPlace = unknownCandidate;
  }
  return out;
}

/** Mongo filter from a parsed query. Leftover keywords must appear in some text field. */
export function buildFilter(p) {
  const f = {};
  if (p.city) f.city = new RegExp(`^${escapeRegex(p.city)}$`, "i");
  if (p.type) f.type = p.type;
  if (p.beds) f.bedrooms = { $gte: p.beds };
  if (p.featured) f.featured = true;
  if (p.minPrice || p.maxPrice) {
    f.price = {};
    if (p.minPrice) f.price.$gte = p.minPrice;
    if (p.maxPrice) f.price.$lte = p.maxPrice;
  }
  if (p.keywords?.length) {
    f.$and = p.keywords.map((k) => {
      const re = new RegExp(escapeRegex(k), "i");
      return { $or: [{ title: re }, { address: re }, { city: re }, { description: re }, { features: re }] };
    });
  }
  return f;
}
