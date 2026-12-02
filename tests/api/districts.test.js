// District List (old portal): who sees which districts, search / sort / paging, and adding a district, which always
// goes to Tamil Nadu (the state is read from the database by its code). All data is fake.
const mongoose = require("mongoose");
const { request } = require("./helpers/request");
const testSetup = require("./setup");
const District = require("../../src/app/api/models/District").default;
const State = require("../../src/app/api/models/State").default;
const Role = require("../../src/app/api/models/Role").default;
const User = require("../../src/app/api/models/User").default;
const UserRole = require("../../src/app/api/models/UserRole").default;

const PASSWORD = "Apsi@123";
const login = async (email) => (await request.post("/api/v1/account/login").send({ email, password: PASSWORD })).body.resultObject.token;
const as = (token, method, url) => request[method](url).set("Authorization", `Bearer ${token}`);
const id = () => new mongoose.Types.ObjectId();
const names = (res) => res.body.data.items.map((d) => d.districtName);

const S = { tn: id(), ka: id(), foreign: id() };
const D = { chennai: id(), chengalpattu: id(), madurai: id(), closed: id(), bengaluru: id(), foreign: id() };
const R = { stateAdmin: id(), stateMember: id(), districtAdmin: id() };
const ALL = ["create", "view", "edit", "delete", "common_access", "approve"];
const tokens = {};

async function staffUser(key, roleId, place, access) {
  const user = await User.create({ email: `${key}@example.com`, firstName: key, lastName: "Test", phoneNumber: "9000000000", password: PASSWORD, tenantId: "T001", isActive: true });
  const userRole = await UserRole.create({ userId: user._id, roleId, access, isActive: true, ...place });
  await User.updateOne({ _id: user._id }, { $set: { userRoleId: userRole._id } });
  tokens[key] = await login(`${key}@example.com`);
}

beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();

  await State.create([
    { _id: S.tn, tenantId: "T001", stateName: "Tamil Nadu", stateCode: "TN", isActive: true },
    { _id: S.ka, tenantId: "T001", stateName: "Karnataka", stateCode: "KA", isActive: true },
    { _id: S.foreign, tenantId: "T999", stateName: "Elsewhere", stateCode: "TN", isActive: true },
  ]);
  const at = (day) => new Date(`2026-01-${String(day).padStart(2, "0")}T00:00:00Z`);
  await District.create([
    { _id: D.chennai, tenantId: "T001", districtCode: "CHN", districtName: "Chennai", stateId: S.tn, isActive: true, createdAt: at(1) },
    { _id: D.chengalpattu, tenantId: "T001", districtCode: "CGL", districtName: "Chengalpattu", stateId: S.tn, isActive: true, createdAt: at(2) },
    { _id: D.madurai, tenantId: "T001", districtCode: "MDU", districtName: "Madurai", stateId: S.tn, isActive: true, createdAt: at(3) },
    { _id: D.closed, tenantId: "T001", districtCode: "OLD", districtName: "Closed", stateId: S.tn, isActive: false, createdAt: at(4) },
    { _id: D.bengaluru, tenantId: "T001", districtCode: "BLR", districtName: "Bengaluru", stateId: S.ka, isActive: true, createdAt: at(5) },
    { _id: D.foreign, tenantId: "T999", districtCode: "FAR", districtName: "Far", stateId: S.foreign, isActive: true, createdAt: at(6) },
  ]);
  await Role.create([
    { _id: R.stateAdmin, role: "STATE_ADMIN", roleName: "STATE ADMIN", tenantId: "T001" },
    { _id: R.stateMember, role: "STATE_MEMBER", roleName: "STATE MEMBER", tenantId: "T001" },
    { _id: R.districtAdmin, role: "DISTRICT_ADMIN", roleName: "DISTRICT ADMIN", tenantId: "T001" },
  ]);

  await staffUser("tnadmin", R.stateAdmin, { stateId: S.tn }, ALL);
  await staffUser("tnviewer", R.stateMember, { stateId: S.tn }, ["view", "common_access"]);
  await staffUser("kaadmin", R.stateAdmin, { stateId: S.ka }, ALL);
  await staffUser("maduraiadmin", R.districtAdmin, { districtIds: [D.madurai] }, ALL);
  await staffUser("nostate", R.stateAdmin, {}, ALL);
  tokens.superAdmin = await login("superAdmin@gmail.com");
  tokens.staff = await login("stateAdminFour@gmail.com"); // a role the old portal did not have
});
afterAll(async () => {
  await testSetup.teardown();
});

describe("who may use the district list", () => {
  const urls = ["/api/districts", "/api/districts/options"];

  test("signed out: 401", async () => {
    for (const url of urls) expect((await request.get(url)).status).toBe(401);
    expect((await request.post("/api/districts").send({ districtCode: "TRY", districtName: "Try" })).status).toBe(401);
  });

  test("a role that is not one of the staff roles: 403", async () => {
    for (const url of urls) expect((await as(tokens.staff, "get", url)).status).toBe(403);
    expect((await as(tokens.staff, "post", "/api/districts").send({ districtCode: "TRY", districtName: "Try" })).status).toBe(403);
  });

  test("staff without create access cannot add districts: 403, and the options say so", async () => {
    expect((await as(tokens.tnviewer, "post", "/api/districts").send({ districtCode: "TRY", districtName: "Try" })).status).toBe(403);
    const options = await as(tokens.tnviewer, "get", "/api/districts/options");
    expect(options.status).toBe(200);
    expect(options.body.data.canCreate).toBe(false);
  });
});

describe("the state list", () => {
  test("holds only Tamil Nadu of the caller's tenant", async () => {
    const res = await as(tokens.superAdmin, "get", "/api/districts/options");
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ canCreate: true, states: [{ id: String(S.tn), name: "Tamil Nadu", code: "TN" }] });
  });
});

describe("listing districts", () => {
  test("super admin sees every district of the tenant, active and inactive, by name", async () => {
    const res = await as(tokens.superAdmin, "get", "/api/districts?pageSize=50");
    expect(res.status).toBe(200);
    expect(names(res)).toEqual(["Bengaluru", "Chengalpattu", "Chennai", "Closed", "Madurai"]);
    expect(res.body.data.total).toBe(5);
    const chennai = res.body.data.items.find((d) => d.districtCode === "CHN");
    expect(chennai).toMatchObject({ id: String(D.chennai), stateName: "Tamil Nadu", stateCode: "TN", isActive: true, createdAt: "2026-01-01T00:00:00.000Z" });
    expect(res.body.data.items.find((d) => d.districtCode === "OLD").isActive).toBe(false);
  });

  test("state staff see their state; district staff the state of their district", async () => {
    expect(names(await as(tokens.kaadmin, "get", "/api/districts"))).toEqual(["Bengaluru"]);
    const tn = await as(tokens.maduraiadmin, "get", "/api/districts?pageSize=50");
    expect(names(tn)).toEqual(["Chengalpattu", "Chennai", "Closed", "Madurai"]);
  });

  test("staff with no state see nothing, not the districts without a state", async () => {
    await District.create({ tenantId: "T001", districtCode: "NOS", districtName: "Stateless", isActive: true });
    const res = await as(tokens.nostate, "get", "/api/districts?pageSize=50");
    expect(res.status).toBe(200);
    expect(res.body.data.total).toBe(0);
    await District.deleteOne({ districtCode: "NOS" });
  });

  test("search matches the start of the code or name, ignoring case", async () => {
    expect(names(await as(tokens.superAdmin, "get", "/api/districts?search=che"))).toEqual(["Chengalpattu", "Chennai"]);
    expect(names(await as(tokens.superAdmin, "get", "/api/districts?search=mdu"))).toEqual(["Madurai"]);
    expect(names(await as(tokens.superAdmin, "get", "/api/districts?search=nnai"))).toEqual([]);
  });

  test("search text is matched literally, never as a pattern", async () => {
    const res = await as(tokens.superAdmin, "get", `/api/districts?search=${encodeURIComponent(".*")}`);
    expect(res.status).toBe(200);
    expect(res.body.data.total).toBe(0);
  });

  test("pages of 5 by default, with the allowed sizes only, and sorting by code", async () => {
    const first = await as(tokens.superAdmin, "get", "/api/districts?pageSize=2&sortBy=districtCode&sortOrder=desc");
    expect(first.body.data).toMatchObject({ page: 1, pageSize: 5, total: 5 });
    const page = await as(tokens.superAdmin, "get", "/api/districts?pageSize=10&sortBy=districtCode&sortOrder=desc");
    expect(page.body.data.items.map((d) => d.districtCode)).toEqual(["OLD", "MDU", "CHN", "CGL", "BLR"]);
    const second = await as(tokens.superAdmin, "get", "/api/districts?pageSize=5&page=2");
    expect(second.body.data.items).toEqual([]);
  });
});

describe("adding a district", () => {
  test("goes to Tamil Nadu whatever state is sent, with the name in title case", async () => {
    const res = await as(tokens.tnadmin, "post", "/api/districts").send({ districtCode: "TVL", districtName: "  tiru  NELVELI ", stateId: String(S.ka) });
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ districtCode: "TVL", districtName: "Tiru Nelveli", stateId: String(S.tn), stateName: "Tamil Nadu", isActive: true });
    const saved = await District.findById(res.body.data.id).lean();
    expect(saved).toMatchObject({ tenantId: "T001", districtName: "Tiru Nelveli" });
    expect(String(saved.stateId)).toBe(String(S.tn));
    expect(saved.createdAt).toBeInstanceOf(Date);
  });

  test("super admin may add one too", async () => {
    const res = await as(tokens.superAdmin, "post", "/api/districts").send({ districtCode: "SLM", districtName: "Salem" });
    expect(res.status).toBe(201);
  });

  test("staff of another state cannot: 403", async () => {
    const res = await as(tokens.kaadmin, "post", "/api/districts").send({ districtCode: "MYS", districtName: "Mysuru" });
    expect(res.status).toBe(403);
    expect(await District.exists({ districtCode: "MYS" })).toBeNull();
  });

  test("checks the code and the name: 400", async () => {
    const bad = [
      {},
      { districtCode: "", districtName: "Erode" },
      { districtCode: "ER", districtName: "Erode" },
      { districtCode: "erd", districtName: "Erode" },
      { districtCode: "ERODE", districtName: "Erode" },
      { districtCode: "ERD", districtName: "" },
      { districtCode: "ERD", districtName: "Erode 2" },
      { districtCode: "ERD", districtName: "E".repeat(51) },
      { districtCode: ["ERD"], districtName: "Erode" },
    ];
    for (const body of bad) {
      const res = await as(tokens.tnadmin, "post", "/api/districts").send(body);
      expect(res.status).toBe(400);
    }
    expect(await District.exists({ districtName: "Erode" })).toBeNull();
  });

  test("a code already used in the tenant (even by a closed district) or an active name in any case: 409", async () => {
    expect((await as(tokens.tnadmin, "post", "/api/districts").send({ districtCode: "OLD", districtName: "Oldtown" })).status).toBe(409);
    expect((await as(tokens.tnadmin, "post", "/api/districts").send({ districtCode: "MDR", districtName: "MADURAI" })).status).toBe(409);
    // A closed district's name may be used again; another tenant's code does not count.
    expect((await as(tokens.tnadmin, "post", "/api/districts").send({ districtCode: "FAR", districtName: "Closed" })).status).toBe(201);
  });

  test("Tamil Nadu missing from the state list: 404", async () => {
    await State.updateOne({ _id: S.tn }, { $set: { isActive: false } });
    try {
      const res = await as(tokens.superAdmin, "post", "/api/districts").send({ districtCode: "KRR", districtName: "Karur" });
      expect(res.status).toBe(404);
      expect((await as(tokens.superAdmin, "get", "/api/districts/options")).body.data.states).toEqual([]);
    } finally {
      await State.updateOne({ _id: S.tn }, { $set: { isActive: true } });
    }
  });
});
