import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { connectDB } from "./db.js";
import { seedAdmin, seedProperties } from "./seedData.js";
import authRoutes from "./routes/auth.js";
import propertyRoutes from "./routes/properties.js";
import inquiryRoutes from "./routes/inquiries.js";
import favoriteRoutes from "./routes/favorites.js";
import chatRoutes from "./routes/chat.js";
import newsletterRoutes from "./routes/newsletter.js";

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Copy .env.example to .env first.");
  process.exit(1);
}

if (process.env.NODE_ENV === "production") {
  if (process.env.JWT_SECRET.length < 24 || /change-me/i.test(process.env.JWT_SECRET)) {
    console.error("Set JWT_SECRET to a long random string (24+ chars) before running in production.");
    process.exit(1);
  }
  if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD === "Admin@123")
    console.warn("WARNING: ADMIN_PASSWORD is the default. Set a strong one in your host's environment variables.");
}

const app = express();
// behind Render/Vercel/etc. the real client IP is in X-Forwarded-For; needed for correct rate limiting
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
// browsers send the origin without a trailing slash, so "https://site.app/" in CLIENT_URL would never match
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins }));
// only the inquiries route accepts photos, so only it gets the larger body limit
app.use("/api/inquiries", express.json({ limit: "4mb" }));
app.use(express.json({ limit: "1mb" }));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true });
const inquiryLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 20, standardHeaders: true });

app.get("/api/health", (_req, res) => res.json({ ok: true }));
// reset emails: a few per hour per visitor, so nobody can flood someone's inbox
app.use("/api/auth/forgot", rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: true }));
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/inquiries", inquiryLimiter, inquiryRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/newsletter", inquiryLimiter, newsletterRoutes);
app.use("/api/chat", rateLimit({ windowMs: 60 * 1000, limit: 30, standardHeaders: true }), chatRoutes);

app.use("/api", (_req, res) => res.status(404).json({ message: "Route not found" }));

// Express 5 forwards async errors here
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid id" });
  res.status(500).json({ message: "Something went wrong" });
});

const port = process.env.PORT || 5000;

await connectDB();
await seedAdmin();
await seedProperties();
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
