// Users list (old portal's staff): who may see whom (tenant / state / districts), search and district filter, creating
// state and district users with the old portal's role rules, and the Excel / PDF exports. All data is fake.
const mongoose = require("mongoose");
const { request } = require("./helpers/request");
const testSetup = require("./setup");
const District = require("../../src/app/api/models/District").default;
const State = require("../../src/app/api/models/State").default;
const Role = require("../../src/app/api/models/Role").default;
const User = require("../../src/app/api/models/User").default;
const UserRole = require("../../src/app/api/models/UserRole").default;

const PASSWORD = "Apsi@123";
const login = async (email, password = PASSWORD) => (await request.post("/api/v1/account/login").send({ email, password })).body.resultObject.token;
const as = (token, method, url) => request[method](url).set("Authorization", `Bearer ${token}`);
const id = () => new mongoose.Types.ObjectId();
const emails = (res) => res.body.data.items.map((u) => u.email).sort();

const S = { tn: id(), ka: id(), foreign: id() };
const D = { chennai: id(), madurai: id(), closed: id(), bengaluru: id(), foreign: id() };
const R = { stateAdmin: id(), stateMember: id(), districtAdmin: id(), districtMember: id(), member: id(), foreignState: id() };
const ALL = ["create", "view", "edit", "delete", "common_access", "approve"];
const tokens = {};

async function staffUser(key, roleId, place, access, extra = {}) {
  const user = await User.create({ email: `${key}@example.com`, firstName: key, lastName: "Test", phoneNumber: "9000000000", password: PASSWORD, tenantId: "T001", isActive: true, ...extra });
  const userRole = await UserRole.create({ userId: user._id, roleId, access, isActive: true, ...place });
  await User.updateOne({ _id: user._id }, { $set: { userRoleId: userRole._id } });
  return user;
}

const newUser = (over = {}) => ({
  kind: "district", firstName: "Kavya", lastName: "Raman", email: `new${Math.random().toString(36).slice(2, 8)}@example.com`,
  phoneNumber: "9876543210", password: "Strong@123", roleId: String(R.districtMember), districtIds: [String(D.chennai)], access: [], ...over,
});

beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();

  await State.create([
    { _id: S.tn, tenantId: "T001", stateName: "Tamil Nadu", isActive: true },
    { _id: S.ka, tenantId: "T001", stateName: "Karnataka", isActive: true },
    { _id: S.foreign, tenantId: "T999", stateName: "Elsewhere", isActive: true },
  ]);
  await District.create([
    { _id: D.chennai, tenantId: "T001", districtName: "Chennai", stateId: S.tn, isActive: true },
    { _id: D.madurai, tenantId: "T001", districtName: "Madurai", stateId: S.tn, isActive: true },
    { _id: D.closed, tenantId: "T001", districtName: "Closed", stateId: S.tn, isActive: false },
    { _id: D.bengaluru, tenantId: "T001", districtName: "Bengaluru", stateId: S.ka, isActive: true },
    { _id: D.foreign, tenantId: "T999", districtName: "Far", stateId: S.foreign, isActive: true },
  ]);
  await Role.create([
    { _id: R.stateAdmin, role: "STATE_ADMIN", roleName: "STATE ADMIN", tenantId: "T001" },
    { _id: R.stateMember, role: "STATE_MEMBER", roleName: "STATE MEMBER", tenantId: "T001" },
    { _id: R.districtAdmin, role: "DISTRICT_ADMIN", roleName: "DISTRICT ADMIN", tenantId: "T001" },
    { _id: R.districtMember, role: "DISTRICT_MEMBER", roleName: "DISTRICT MEMBER", tenantId: "T001" },
    { _id: R.member, role: "MEMBER", roleName: "Member", tenantId: "T001" },
    { _id: R.foreignState, role: "STATE_ADMIN", roleName: "STATE ADMIN", tenantId: "T999" },
  ]);

  await staffUser("tnadmin", R.stateAdmin, { stateId: S.tn, districtIds: [D.chennai, D.madurai] }, ALL);
  await staffUser("tnviewer", R.stateMember, { stateId: S.tn }, ["view", "common_access"]);
  await staffUser("chennaiadmin", R.districtAdmin, { districtIds: [D.chennai] }, ALL);
  await staffUser("chennaihelper", R.districtMember, { districtIds: [D.chennai] }, ["view", "common_access", "create"]);
  await staffUser("maduraiadmin", R.districtAdmin, { districtId: D.madurai }, ALL); // an older record with one districtId
  await staffUser("kaadmin", R.districtAdmin, { districtIds: [D.bengaluru] }, ALL);
  await staffUser("member", R.member, { districtIds: [D.chennai] }, ["view", "common_access"]);
  await staffUser("farstaff", R.foreignState, { stateId: S.foreign }, ALL, { tenantId: "T999" });

  for (const key of ["tnadmin", "tnviewer", "chennaiadmin", "chennaihelper"]) tokens[key] = await login(`${key}@example.com`);
  tokens.superAdmin = await login("superAdmin@gmail.com");
  tokens.staff = await login("stateAdminFour@gmail.com"); // a role the old portal did not have
});
afterAll(async () => {
  await testSetup.teardown();
});

describe("who may use the users list", () => {
  const urls = ["/api/users", "/api/users/options", "/api/users/export?format=xlsx"];

  test("signed out: 401", async () => {
    for (const url of urls) expect((await request.get(url)).status).toBe(401);
    expect((await request.post("/api/users").send(newUser())).status).toBe(401);
  });

  test("a role that is not one of the staff roles: 403", async () => {
    for (const url of urls) expect((await as(tokens.staff, "get", url)).status).toBe(403);
    expect((await as(tokens.staff, "post", "/api/users").send(newUser())).status).toBe(403);
  });

  test("staff without create access cannot add users: 403", async () => {
    const res = await as(tokens.tnviewer, "post", "/api/users").send(newUser());
    expect(res.status).toBe(403);
  });
});

describe("listing users", () => {
  test("super admin sees every staff user of the tenant, never members or other tenants", async () => {
    const res = await as(tokens.superAdmin, "get", "/api/users?pageSize=50");
    expect(res.status).toBe(200);
    const list = emails(res);
    expect(list).toEqual(expect.arrayContaining(["superAdmin@gmail.com", "tnadmin@example.com", "kaadmin@example.com", "maduraiadmin@example.com"]));
    expect(list).not.toContain("member@example.com");
    expect(list).not.toContain("farstaff@example.com");
    const tn = res.body.data.items.find((u) => u.email === "tnadmin@example.com");
    expect(tn).toMatchObject({ name: "tnadmin Test", roleName: "STATE ADMIN", stateName: "Tamil Nadu", isActive: true });
    expect(tn.districts.map((d) => d.name)).toEqual(["Chennai", "Madurai"]);
    // A district user's state comes from their district.
    expect(res.body.data.items.find((u) => u.email === "kaadmin@example.com").stateName).toBe("Karnataka");
  });

  test("state staff see their state's users only", async () => {
    const list = emails(await as(tokens.tnviewer, "get", "/api/users?pageSize=50"));
    expect(list).toEqual(["chennaiadmin@example.com", "chennaihelper@example.com", "maduraiadmin@example.com", "tnadmin@example.com", "tnviewer@example.com"]);
  });

  test("district staff see their districts' users only", async () => {
    const list = emails(await as(tokens.chennaiadmin, "get", "/api/users?pageSize=50"));
    expect(list).toEqual(["chennaiadmin@example.com", "chennaihelper@example.com", "tnadmin@example.com"]);
  });

  test("district filter: within the viewer's districts, 404 outside them", async () => {
    const res = await as(tokens.superAdmin, "get", `/api/users?pageSize=50&districtId=${D.madurai}`);
    expect(emails(res)).toEqual(["maduraiadmin@example.com", "tnadmin@example.com"]);
    expect((await as(tokens.chennaiadmin, "get", `/api/users?districtId=${D.bengaluru}`)).status).toBe(404);
    expect((await as(tokens.superAdmin, "get", `/api/users?districtId=${D.foreign}`)).status).toBe(404);
    expect((await as(tokens.superAdmin, "get", "/api/users?districtId=nope")).status).toBe(400);
  });

  test("search by name, email and phone; search text is matched literally", async () => {
    expect(emails(await as(tokens.superAdmin, "get", "/api/users?name=chennai%20test"))).toEqual(["chennaiadmin@example.com", "chennaihelper@example.com"]);
    expect(emails(await as(tokens.superAdmin, "get", "/api/users?email=KAADMIN"))).toEqual(["kaadmin@example.com"]);
    expect((await as(tokens.superAdmin, "get", "/api/users?name=.*")).body.data.total).toBe(0);
    expect((await as(tokens.superAdmin, "get", "/api/users?phoneNumber=%5E9")).body.data.total).toBe(0);
  });

  test("paging and sorting: allowed page sizes only, ordered by the chosen column", async () => {
    const res = await as(tokens.superAdmin, "get", "/api/users?pageSize=5&page=2&sortBy=email&sortOrder=desc");
    expect(res.body.data).toMatchObject({ page: 2, pageSize: 5 });
    const all = emails(await as(tokens.superAdmin, "get", "/api/users?pageSize=50"));
    expect(res.body.data.items.map((u) => u.email)).toEqual([...all].reverse().slice(5, 10));
    expect((await as(tokens.superAdmin, "get", "/api/users?pageSize=100000")).body.data.pageSize).toBe(10);
  });
});

describe("form options", () => {
  test("super admin may create every staff role and pick any active state and district", async () => {
    const { data } = (await as(tokens.superAdmin, "get", "/api/users/options")).body;
    expect(data.roles.state.map((r) => r.role).sort()).toEqual(["STATE_ADMIN", "STATE_MEMBER"]);
    expect(data.roles.district.map((r) => r.role).sort()).toEqual(["DISTRICT_ADMIN", "DISTRICT_MEMBER"]);
    expect(data.states.map((s) => s.name)).toEqual(["Karnataka", "Tamil Nadu"]);
    expect(data.districts.map((d) => d.name)).toEqual(["Bengaluru", "Chennai", "Madurai"]);
    expect(data.lockedStateId).toBeNull();
  });

  test("state staff are locked to their state; district staff get district roles only", async () => {
    const state = (await as(tokens.tnadmin, "get", "/api/users/options")).body.data;
    expect(state.lockedStateId).toBe(String(S.tn));
    expect(state.districts.map((d) => d.name)).toEqual(["Chennai", "Madurai"]);
    const district = (await as(tokens.chennaiadmin, "get", "/api/users/options")).body.data;
    expect(district.roles.state).toEqual([]);
    expect(district.states).toEqual([]);
    expect(district.districts.map((d) => d.name)).toEqual(["Chennai"]);
    const helper = (await as(tokens.chennaihelper, "get", "/api/users/options")).body.data;
    expect(helper.roles.district.map((r) => r.role)).toEqual(["DISTRICT_MEMBER"]);
    expect(helper.grantable).toEqual(["create"]);
  });
});

describe("creating users", () => {
  test("super admin adds a state user, who can then sign in", async () => {
    const body = newUser({ kind: "state", email: "Priya.State@Example.com", roleId: String(R.stateAdmin), stateId: String(S.tn), districtIds: [String(D.chennai), String(D.madurai)], access: ["create", "edit"] });
    const res = await as(tokens.superAdmin, "post", "/api/users").send(body);
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ email: "priya.state@example.com", roleName: "STATE ADMIN", stateName: "Tamil Nadu" });
    const saved = await UserRole.findOne({ userId: res.body.data.id }).lean();
    expect(saved.access).toEqual(["view", "common_access", "create", "edit"]);
    expect(String(saved.stateId)).toBe(String(S.tn));
    const user = await User.findById(res.body.data.id).lean();
    expect(user.password).not.toBe(body.password);
    expect(String(user.userRoleId)).toBe(String(saved._id));
    expect(await login("priya.state@example.com", body.password)).toBeTruthy();
  });

  test("district admin adds a district user in their district", async () => {
    const res = await as(tokens.chennaiadmin, "post", "/api/users").send(newUser({ email: "dist.new@example.com", roleId: String(R.districtAdmin) }));
    expect(res.status).toBe(201);
    expect(res.body.data.districts).toEqual([{ id: String(D.chennai), name: "Chennai" }]);
    expect(emails(await as(tokens.chennaiadmin, "get", "/api/users?email=dist.new"))).toEqual(["dist.new@example.com"]);
  });

  test("invalid input: 400 with a message that says how to fix it", async () => {
    const cases = [
      [{ kind: "other" }, "state or a district"],
      [{ firstName: "" }, "first name"],
      [{ email: "not-an-email" }, "valid email"],
      [{ phoneNumber: "12345" }, "10-digit"],
      [{ password: "weak" }, "password"],
      [{ roleId: "x" }, "role"],
      [{ districtIds: [] }, "district"],
      [{ access: ["root"] }, "permissions"],
      [{ roleId: String(R.stateAdmin) }, "district role"],
      [{ kind: "state", roleId: String(R.stateMember), stateId: String(S.tn), districtIds: [String(D.bengaluru)] }, "selected state"],
    ];
    for (const [over, text] of cases) {
      const res = await as(tokens.superAdmin, "post", "/api/users").send(newUser(over));
      expect(res.status).toBe(400);
      expect(res.body.errorMessage.toLowerCase()).toContain(text.toLowerCase());
    }
  });

  test("not found: another tenant's role, state or district, or an inactive district", async () => {
    expect((await as(tokens.superAdmin, "post", "/api/users").send(newUser({ roleId: String(R.foreignState), kind: "state", stateId: String(S.tn) }))).status).toBe(404);
    expect((await as(tokens.superAdmin, "post", "/api/users").send(newUser({ kind: "state", roleId: String(R.stateMember), stateId: String(S.foreign) }))).status).toBe(404);
    expect((await as(tokens.superAdmin, "post", "/api/users").send(newUser({ districtIds: [String(D.closed)] }))).status).toBe(404);
  });

  test("the old portal's role rules: 403 for roles, places and permissions the creator may not give", async () => {
    // District staff cannot create state users.
    expect((await as(tokens.chennaiadmin, "post", "/api/users").send(newUser({ kind: "state", roleId: String(R.stateMember), stateId: String(S.tn) }))).status).toBe(403);
    // A district member may only create district members.
    expect((await as(tokens.chennaihelper, "post", "/api/users").send(newUser({ roleId: String(R.districtAdmin) }))).status).toBe(403);
    // Districts outside the creator's own.
    expect((await as(tokens.chennaiadmin, "post", "/api/users").send(newUser({ districtIds: [String(D.bengaluru)] }))).status).toBe(403);
    // State staff stay in their state.
    expect((await as(tokens.tnadmin, "post", "/api/users").send(newUser({ kind: "state", roleId: String(R.stateMember), stateId: String(S.ka), districtIds: [String(D.bengaluru)] }))).status).toBe(403);
    // A permission the creator does not have.
    expect((await as(tokens.chennaihelper, "post", "/api/users").send(newUser({ access: ["delete"] }))).status).toBe(403);
  });

  test("an email address already in use (any case): 409", async () => {
    const res = await as(tokens.superAdmin, "post", "/api/users").send(newUser({ email: "TNADMIN@example.com" }));
    expect(res.status).toBe(409);
    expect(await User.countDocuments({ email: "tnadmin@example.com" })).toBe(1);
  });
});

describe("exports", () => {
  test("Excel and PDF files of the viewer's users", async () => {
    const xlsx = await as(tokens.chennaiadmin, "get", "/api/users/export?format=xlsx");
    expect(xlsx.status).toBe(200);
    expect(xlsx.headers.get("content-type")).toContain("spreadsheetml");
    expect(xlsx.headers.get("content-disposition")).toMatch(/attachment; filename="users_\d{4}-\d{2}-\d{2}\.xlsx"/);
    expect(xlsx.text.startsWith("PK")).toBe(true);

    const pdf = await as(tokens.superAdmin, "get", `/api/users/export?format=pdf&districtId=${D.chennai}`);
    expect(pdf.status).toBe(200);
    expect(pdf.headers.get("content-type")).toBe("application/pdf");
    expect(pdf.text.startsWith("%PDF")).toBe(true);
  });

  test("an unknown format: 400; a district outside the viewer's: 404", async () => {
    expect((await as(tokens.superAdmin, "get", "/api/users/export?format=csv")).status).toBe(400);
    expect((await as(tokens.chennaiadmin, "get", `/api/users/export?format=pdf&districtId=${D.bengaluru}`)).status).toBe(404);
  });
});
