import "dotenv/config";
import { connectDB, disconnectDB } from "./db.js";
import { seedAdmin, seedProperties } from "./seedData.js";

await connectDB();
await seedAdmin();
await seedProperties({ force: true });
await disconnectDB();
process.exit(0);
