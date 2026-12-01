// Website editor: pop-up announcements (who may manage them, validation, the date window the site uses).
const { request } = require("./helpers/request");
const testSetup = require("./setup");
const SiteAnnouncement = require("../../src/app/api/models/SiteAnnouncement").default;
const { AnnouncementService } = require("../../src/app/api/services/announcementService");

const login = (email) => request.post("/api/v1/account/login").send({ email, password: "Apsi@123" });
let admin;
let staff;
const as = (hint, method, url) => request[method](url).set("Authorization", `Bearer ${hint}`);
const URL = "/api/cms/announcements";
const HOUR = 3600_000;

beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();
  admin = (await login("superAdmin@gmail.com")).body.resultObject.token;
  staff = (await login("stateAdminFour@gmail.com")).body.resultObject.token;
});
afterAll(async () => {
  await testSetup.teardown();
});
beforeEach(async () => {
  await SiteAnnouncement.deleteMany({});
});

describe("access", () => {
  it("refuses signed-out callers", async () => {
    expect((await request.get(URL)).status).toBe(401);
    expect((await request.post(URL).send({ title: "x" })).status).toBe(401);
  });
  it("refuses staff who may not edit the website", async () => {
    expect((await as(staff, "get", URL)).status).toBe(403);
    expect((await as(staff, "post", URL).send({ title: "x" })).status).toBe(403);
    expect(await SiteAnnouncement.countDocuments()).toBe(0);
  });
});

describe("create, edit and delete", () => {
  it("creates, lists, edits and deletes an announcement", async () => {
    const created = await as(admin, "post", URL).send({ title: "  Thulir test  ", message: "Line one\nLine two", image: "/uploads/2026/11/poster.jpg", linkLabel: "Register", linkHref: "/product/thulir-talent-test-2026/" });
    expect(created.status).toBe(201);
    expect(created.body.data).toMatchObject({ title: "Thulir test", message: "Line one\nLine two", isActive: true, startsAt: null, endsAt: null });
    const id = created.body.data.id;

    const list = await as(admin, "get", URL);
    expect(list.body.data.items.map((a) => a.id)).toEqual([id]);

    const edited = await as(admin, "put", `${URL}/${id}`).send({ title: "Thulir test 2026", isActive: false });
    expect(edited.status).toBe(200);
    expect(edited.body.data).toMatchObject({ title: "Thulir test 2026", isActive: false, linkHref: "" });

    expect((await as(admin, "delete", `${URL}/${id}`)).status).toBe(200);
    expect((await as(admin, "get", `${URL}/${id}`)).status).toBe(404);
    expect((await as(admin, "delete", `${URL}/${id}`)).status).toBe(404);
    expect((await as(admin, "put", `${URL}/not-an-id`).send({ title: "x" })).status).toBe(404);
  });

  it("validates the input and refuses unsafe links and pictures", async () => {
    const post = (body) => as(admin, "post", URL).send(body);
    expect((await post({ title: "   " })).body.errorMessage).toBe("Give the announcement a title.");
    expect((await post({ title: "x", linkHref: "javascript:alert(1)" })).status).toBe(400);
    expect((await post({ title: "x", linkLabel: "Go" })).status).toBe(400);
    expect((await post({ title: "x", image: "data:image/png;base64,AAAA" })).status).toBe(400);
    expect((await post({ title: "x", image: "//evil.example/x.png" })).status).toBe(400);
    expect((await post({ title: "x", startsAt: "not a date" })).status).toBe(400);
    const now = Date.now();
    expect((await post({ title: "x", startsAt: new Date(now).toISOString(), endsAt: new Date(now - HOUR).toISOString() })).body.errorMessage).toBe("“Show until” must be after “Show from”.");
    expect(await SiteAnnouncement.countDocuments()).toBe(0);
  });

  it("caps the lengths it stores", async () => {
    const res = await as(admin, "post", URL).send({ title: "t".repeat(500), message: "m".repeat(5000), isActive: true });
    expect(res.status).toBe(201);
    expect(res.body.data.title).toHaveLength(120);
    expect(res.body.data.message).toHaveLength(1000);
  });
});

describe("what the pop-up shows (layout)", () => {
  const post = (body) => as(admin, "post", URL).send({ title: "Thulir", ...body });

  it("defaults to image with text, also for announcements saved before the choice existed", async () => {
    expect((await post({})).body.data.layout).toBe("image-text");
    await SiteAnnouncement.collection.insertOne({ title: "Old one", isActive: true, createdAt: new Date(), updatedAt: new Date() });
    expect((await AnnouncementService.live())[0].layout).toBe("image-text");
  });

  it("saves image only and text only, and an image-only one must have a picture", async () => {
    const imageOnly = await post({ layout: "image", image: "/uploads/2026/11/poster.jpg", linkHref: "/product/thulir/" });
    expect(imageOnly.status).toBe(201);
    expect(imageOnly.body.data).toMatchObject({ layout: "image", image: "/uploads/2026/11/poster.jpg" });
    const noPicture = await post({ layout: "image" });
    expect(noPicture.status).toBe(400);
    expect(noPicture.body.errorMessage).toMatch(/picture/);
    expect((await post({ layout: "text", message: "Exam on Sunday" })).body.data.layout).toBe("text");
    const id = imageOnly.body.data.id;
    expect((await as(admin, "put", `${URL}/${id}`).send({ title: "Thulir", layout: "text" })).body.data.layout).toBe("text");
  });

  it("refuses an unknown layout", async () => {
    const res = await post({ layout: "video" });
    expect(res.status).toBe(400);
    expect(res.body.errorMessage).toMatch(/image with text, image only or text only/);
  });

  it("hands the layout to the site and the mobile app", async () => {
    await post({ layout: "image", image: "/uploads/2026/11/poster.jpg" });
    expect((await AnnouncementService.live())[0].layout).toBe("image");
    const home = await request.get("/api/shop/home");
    expect(home.body.data.announcement).toMatchObject({ layout: "image", title: "Thulir" });
    expect(home.body.data.announcements).toEqual([expect.objectContaining({ layout: "image", title: "Thulir" })]);
  });
});

describe("what the site shows", () => {
  it("shows every announcement that is on and inside its dates, the most recently started first", async () => {
    const now = Date.now();
    await SiteAnnouncement.create([
      { title: "Off", isActive: false },
      { title: "Ended", endsAt: new Date(now - HOUR) },
      { title: "Later", startsAt: new Date(now + HOUR) },
      { title: "Older", startsAt: new Date(now - 5 * HOUR) },
      { title: "Newer", startsAt: new Date(now - HOUR), endsAt: new Date(now + HOUR) },
    ]);
    expect((await AnnouncementService.live()).map((a) => a.title)).toEqual(["Newer", "Older"]);
    await SiteAnnouncement.deleteOne({ title: "Newer" });
    expect((await AnnouncementService.live()).map((a) => a.title)).toEqual(["Older"]);
  });

  it("gives the app every live announcement, and the first one on its own for older app versions", async () => {
    const now = Date.now();
    await SiteAnnouncement.create([{ title: "First", startsAt: new Date(now - HOUR) }, { title: "Second", startsAt: new Date(now - 2 * HOUR) }]);
    const home = (await request.get("/api/shop/home")).body.data;
    expect(home.announcements.map((a) => a.title)).toEqual(["First", "Second"]);
    expect(home.announcement.title).toBe("First");
  });

  it("shows at most ten at once", async () => {
    await SiteAnnouncement.create(Array.from({ length: 12 }, (_, i) => ({ title: `A${i}`, startsAt: new Date(Date.now() - (i + 1) * HOUR) })));
    const live = await AnnouncementService.live();
    expect(live).toHaveLength(10);
    expect(live[0].title).toBe("A0");
  });

  it("shows nothing when every announcement is off or out of its dates", async () => {
    await SiteAnnouncement.create([{ title: "Off", isActive: false }, { title: "Ended", endsAt: new Date(Date.now() - HOUR) }]);
    expect(await AnnouncementService.live()).toEqual([]);
    expect((await request.get("/api/shop/home")).body.data).toMatchObject({ announcement: null, announcements: [] });
  });
});
