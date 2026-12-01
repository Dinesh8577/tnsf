// First-run seed: the tenant, the super administrator role and the default super administrator (only into empty collections).
//   npm run seed
// Change the default administrator passwords (see CONSTANT.SUPER_ADMIN_USER_DATA) immediately after the first sign-in.
import mongoose from "mongoose";

try { process.loadEnvFile(new URL("../.env", import.meta.url)); } catch { /* no .env: use the real environment */ }
const uri = process.env.MONGODB_URI ?? process.env.MONGODB;
if (!uri) throw new Error("MONGODB_URI (or MONGODB) is not set");

const { seedDefaults } = await import("../src/app/api/services/seedService.ts");
await mongoose.connect(uri);
const seeded = await seedDefaults();
console.log(seeded.length ? `Seeded: ${seeded.join(", ")}` : "Nothing to seed: every collection already has data.");
await mongoose.disconnect();
