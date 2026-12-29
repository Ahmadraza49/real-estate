import mongoose from "mongoose";
import path from "node:path";
import fs from "node:fs";
import dns from "node:dns";
import { fileURLToPath } from "node:url";

let memoryServer;

export async function connectDB() {
  let uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/realestate";

  if (uri === "memory") {
    // Optional: embedded MongoDB (downloads a ~780 MB binary on first run), data kept in server/.data
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    const dbPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.data");
    fs.mkdirSync(dbPath, { recursive: true });
    memoryServer = await MongoMemoryServer.create({
      instance: { dbPath, storageEngine: "wiredTiger", port: 27018 },
    });
    uri = memoryServer.getUri("realestate");
    console.log("Using embedded MongoDB (set MONGO_URI to use your own database)");
  }

  try {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    } catch (err) {
      // Atlas "mongodb+srv://" addresses need a DNS SRV lookup. Some PCs point Node at a DNS server that
      // isn't running (e.g. 127.0.0.1 left behind by a VPN): retry once through public DNS.
      if (!/querySrv|ENOTFOUND|ECONNREFUSED/.test(err.message) || !uri.startsWith("mongodb+srv://")) throw err;
      console.warn(`DNS lookup failed (${err.message}), retrying with public DNS...`);
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    }
  } catch (err) {
    // never print the password that is inside the connection string
    const safeUri = uri.replace(/\/\/[^@/]*@/, "//***:***@");
    console.error(`
Could not connect to MongoDB at ${safeUri}
${err.message}
`);
    console.error("Install MongoDB Community locally, or set MONGO_URI in server/.env to a free MongoDB Atlas connection string.");
    process.exit(1);
  }
  console.log("MongoDB connected");
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
