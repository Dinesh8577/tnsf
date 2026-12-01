// Creates (or updates) a super administrator in an already-seeded database. Safe to run again.
//   npm run create:admin -- <email> <password> [first name] [last name]
//   (or set ADMIN_EMAIL / ADMIN_PASSWORD in the environment so the password stays out of the shell history)
// An existing account with that email keeps its data: its password is replaced and it is given the super admin role.
import mongoose from "mongoose";

try { process.loadEnvFile(new URL("../.env", import.meta.url)); } catch { /* no .env: use the real environment */ }
const uri = process.env.MONGODB_URI ?? process.env.MONGODB;
if (!uri) throw new Error("MONGODB_URI (or MONGODB) is not set");

const [, , argEmail, argPassword, first = "Admin", last = "User"] = process.argv;
const email = (argEmail ?? process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
const password = argPassword ?? process.env.ADMIN_PASSWORD ?? "";
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) {
  console.error("Usage: npm run create:admin -- <email> <password> [first name] [last name]");
  process.exit(1);
}

const { default: User } = await import("../src/app/api/models/User.ts");
const { default: UserRole } = await import("../src/app/api/models/UserRole.ts");
const { default: Role } = await import("../src/app/api/models/Role.ts");
const { default: Tenant } = await import("../src/app/api/models/Tenant.ts");
const { default: CONSTANT } = await import("../src/app/api/utils/const.ts");

await mongoose.connect(uri);
try {
  const role = await Role.findOne({ role: CONSTANT.SUPER_ADMIN_ROLE });
  const tenant = await Tenant.findOne({});
  if (!role || !tenant) throw new Error("The database has not been seeded yet. Run `npm run seed` first.");
  const access = [CONSTANT.CREATE_ACCESS, CONSTANT.VIEW_ACCESS, CONSTANT.EDIT_ACCESS, CONSTANT.DELETE_ACCESS, CONSTANT.COMMON_ACCESS, CONSTANT.APPROVE_ACCESS];

  let user = await User.findOne({ email });
  if (user) {
    user.password = password; // hashed by the model on save; also signs out older sessions
    user.passwordChangedAt = new Date();
    user.isActive = true;
    await user.save();
    console.log(`Updated the existing account ${email}.`);
  } else {
    const userRoleId = new mongoose.Types.ObjectId();
    user = await User.create({
      email, password, firstName: first, lastName: last, gender: "Male", phoneNumber: "9000000000", contactNumber: "9000000000",
      dateOfBirth: "1990-01-01", userRoleId, tenantId: tenant.tenantId,
    });
    await UserRole.create({ _id: userRoleId, userId: user._id, roleId: role._id, access });
    console.log(`Created super administrator ${email}.`);
    await mongoose.disconnect();
    process.exit(0);
  }
  await UserRole.updateOne({ userId: user._id }, { $set: { roleId: role._id, access, isActive: true } }, { upsert: true });
  console.log("Role: SUPER_ADMIN with full access.");
} finally {
  await mongoose.disconnect().catch(() => {});
}
