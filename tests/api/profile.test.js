// Profile (old portal): a staff member's own details, picture and password. Only the signed-in person's own record is
// read or changed; e-mail, role, state and districts are not editable here. All data is fake.
const mongoose = require("mongoose");
const { request } = require("./helpers/request");
const testSetup = require("./setup");
const District = require("../../src/app/api/models/District").default;
const State = require("../../src/app/api/models/State").default;
const Role = require("../../src/app/api/models/Role").default;
const User = require("../../src/app/api/models/User").default;
const UserRole = require("../../src/app/api/models/UserRole").default;
const ProfileImage = require("../../src/app/api/models/ProfileImage").default;

const PASSWORD = "Apsi@123";
const login = async (email, password = PASSWORD) => (await request.post("/api/v1/account/login").send({ email, password })).body.resultObject?.token;
const as = (token, method, url) => request[method](url).set("Authorization", `Bearer ${token}`);
const id = () => new mongoose.Types.ObjectId();
const named = (buf, name) => Object.assign(buf, { path: name });

const S = { tn: id() };
const D = { chennai: id(), madurai: id() };
const R = { districtAdmin: id() };
const PNG = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489", "hex");
const tokens = {};
let districtUserId;

const VALID = { firstName: "Kavya", lastName: "Raman", gender: "Female", dateOfBirth: "1990-05-17", phoneNumber: "9876543210", contactNumber: "04424681357" };

async function staffUser(key, roleId, place, access) {
  const user = await User.create({ email: `${key}@example.com`, firstName: key, lastName: "Test", phoneNumber: "9000000000", password: PASSWORD, tenantId: "T001", isActive: true });
  const userRole = await UserRole.create({ userId: user._id, roleId, access, isActive: true, ...place });
  await User.updateOne({ _id: user._id }, { $set: { userRoleId: userRole._id } });
  tokens[key] = await login(`${key}@example.com`);
  return user;
}

beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();
  await State.create({ _id: S.tn, tenantId: "T001", stateName: "Tamil Nadu", stateCode: "TN", isActive: true });
  await District.create([
    { _id: D.chennai, tenantId: "T001", districtName: "Chennai", stateId: S.tn, isActive: true },
    { _id: D.madurai, tenantId: "T001", districtName: "Madurai", stateId: S.tn, isActive: true },
  ]);
  await Role.create({ _id: R.districtAdmin, role: "DISTRICT_ADMIN", roleName: "DISTRICT ADMIN", tenantId: "T001" });
  districtUserId = (await staffUser("districtadmin", R.districtAdmin, { districtIds: [D.madurai, D.chennai] }, ["view", "common_access"]))._id;
  await staffUser("nocommon", R.districtAdmin, { districtIds: [D.chennai] }, ["view"]);
  await staffUser("pwchange", R.districtAdmin, { districtIds: [D.chennai] }, ["view", "common_access"]);
  tokens.superAdmin = await login("superAdmin@gmail.com");
  tokens.staff = await login("stateAdminFour@gmail.com"); // a role the old portal did not have
});
afterAll(async () => {
  await testSetup.teardown();
});

describe("who may use the profile", () => {
  const calls = [
    ["get", "/api/account/profile"], ["patch", "/api/account/profile"], ["get", "/api/account/profile/picture"],
    ["put", "/api/account/profile/picture"], ["post", "/api/account/change-password"],
  ];

  test("signed out: 401", async () => {
    for (const [method, url] of calls) expect((await request[method](url).send({})).status).toBe(401);
  });

  test("not a staff role, or no common access: 403", async () => {
    for (const token of [tokens.staff, tokens.nocommon]) {
      for (const [method, url] of calls) expect((await as(token, method, url).send({})).status).toBe(403);
    }
  });
});

describe("reading the profile", () => {
  test("shows the person's own details, role, state (from their district) and districts", async () => {
    const res = await as(tokens.districtadmin, "get", "/api/account/profile");
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({
      firstName: "districtadmin", lastName: "Test", email: "districtadmin@example.com", roleName: "DISTRICT ADMIN", gender: "", dateOfBirth: null,
      phoneNumber: "9000000000", contactNumber: "", stateName: "Tamil Nadu",
      districts: [{ id: String(D.chennai), name: "Chennai" }, { id: String(D.madurai), name: "Madurai" }], pictureVersion: null,
    });
  });

  test("the super admin sees their own profile", async () => {
    const res = await as(tokens.superAdmin, "get", "/api/account/profile");
    expect(res.status).toBe(200);
    expect(res.body.data.email.toLowerCase()).toBe("superadmin@gmail.com");
  });
});

describe("editing the profile", () => {
  test("saves the editable details and returns the profile", async () => {
    const res = await as(tokens.districtadmin, "patch", "/api/account/profile").send({ ...VALID, firstName: "  Kavya ", email: "other@example.com" });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ ...VALID, email: "districtadmin@example.com" });
    const saved = await User.findById(districtUserId).lean();
    expect(saved).toMatchObject({ firstName: "Kavya", gender: "Female", contactNumber: "04424681357", email: "districtadmin@example.com" });
    expect(saved.dateOfBirth.toISOString()).toBe("1990-05-17T00:00:00.000Z");
  });

  test("the contact number may be left empty", async () => {
    const res = await as(tokens.districtadmin, "patch", "/api/account/profile").send({ ...VALID, contactNumber: "" });
    expect(res.status).toBe(200);
    expect(res.body.data.contactNumber).toBe("");
  });

  test("checks every field: 400", async () => {
    const recent = new Date();
    recent.setUTCFullYear(recent.getUTCFullYear() - 17);
    const bad = [
      { firstName: "" }, { firstName: "A".repeat(51) }, { lastName: " " }, { gender: "Other" }, { firstName: ["x"] },
      { dateOfBirth: "17/05/1990" }, { dateOfBirth: "1990-02-30" }, { dateOfBirth: recent.toISOString().slice(0, 10) }, { dateOfBirth: "1850-01-01" },
      { phoneNumber: "12345" }, { phoneNumber: "98765abcde" }, { contactNumber: "1234567" }, { contactNumber: "1234567890123" },
    ];
    for (const change of bad) {
      const res = await as(tokens.districtadmin, "patch", "/api/account/profile").send({ ...VALID, ...change });
      expect(res.status).toBe(400);
    }
    expect((await User.findById(districtUserId).lean()).firstName).toBe("Kavya");
  });
});

describe("the profile picture", () => {
  test("none yet: 404", async () => {
    expect((await as(tokens.districtadmin, "get", "/api/account/profile/picture")).status).toBe(404);
  });

  test("a real picture is saved and served with its own type", async () => {
    const put = await as(tokens.districtadmin, "put", "/api/account/profile/picture").attach("file", named(Buffer.from(PNG), "me.png"));
    expect(put.status).toBe(200);
    expect(put.body.data.pictureVersion).toMatch(/^\d+$/);
    const get = await as(tokens.districtadmin, "get", "/api/account/profile/picture");
    expect(get.status).toBe(200);
    expect(get.headers.get("content-type")).toBe("image/png");
    expect(get.headers.get("x-content-type-options")).toBe("nosniff");
    expect((await as(tokens.districtadmin, "get", "/api/account/profile")).body.data.pictureVersion).toBe(put.body.data.pictureVersion);
  });

  test("replacing it keeps one picture per person; another person's picture is never served", async () => {
    await as(tokens.districtadmin, "put", "/api/account/profile/picture").attach("file", named(Buffer.from(PNG), "again.png"));
    expect(await ProfileImage.countDocuments({ userId: districtUserId })).toBe(1);
    expect((await as(tokens.pwchange, "get", "/api/account/profile/picture")).status).toBe(404);
  });

  test("a file that is not a picture (whatever its name) or too large is refused", async () => {
    const html = named(Buffer.from("<html><script>alert(1)</script></html>"), "x.png");
    expect((await as(tokens.districtadmin, "put", "/api/account/profile/picture").attach("file", html)).status).toBe(415);
    const big = named(Buffer.concat([PNG, Buffer.alloc(2 * 1024 * 1024)]), "big.png");
    expect((await as(tokens.districtadmin, "put", "/api/account/profile/picture").attach("file", big)).status).toBe(413);
    expect((await as(tokens.districtadmin, "put", "/api/account/profile/picture").send({})).status).toBe(400);
  });
});

describe("changing the password", () => {
  const change = (token, body) => as(token, "post", "/api/account/change-password").send(body);

  test("checks the input and the current password: 400", async () => {
    const bad = [
      {},
      { currentPassword: PASSWORD, newPassword: "weak", confirmPassword: "weak" },
      { currentPassword: PASSWORD, newPassword: "Strong@456", confirmPassword: "Strong@457" },
      { currentPassword: PASSWORD, newPassword: PASSWORD, confirmPassword: PASSWORD },
      { currentPassword: "Wrong@123", newPassword: "Strong@456", confirmPassword: "Strong@456" },
    ];
    for (const body of bad) expect((await change(tokens.pwchange, body)).status).toBe(400);
    expect(await login("pwchange@example.com")).toBeTruthy();
  });

  test("changes it and ends the earlier sessions", async () => {
    const before = await login("pwchange@example.com");
    // Sessions are revoked by the second they were issued in, so the change must come in a later second.
    await new Promise((r) => setTimeout(r, 1100));
    const res = await change(before, { currentPassword: PASSWORD, newPassword: "Strong@456", confirmPassword: "Strong@456" });
    expect(res.status).toBe(200);
    expect((await as(before, "get", "/api/account/profile")).status).toBe(401);
    expect(await login("pwchange@example.com")).toBeFalsy();
    expect(await login("pwchange@example.com", "Strong@456")).toBeTruthy();
  });
});
