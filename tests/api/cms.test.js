// Website editor API: who may use it, page CRUD, layout validation, revisions and uploads.
const { request } = require("./helpers/request");
const testSetup = require("./setup");
const SitePage = require("../../src/app/api/models/SitePage").default;
const { UPLOADS_DIR } = require("../../src/lib/storage");
const fs = require("node:fs");
const path = require("node:path");

const login = (email) => request.post("/api/v1/account/login").send({ email, password: "Apsi@123" });
let admin; // session hint of the super admin
let stateAdmin;
const as = (hint, method, url) => request[method](url).set("Authorization", `Bearer ${hint}`);

const widget = (id, widgetType, settings = {}) => ({ id, elType: "widget", widgetType, settings, elements: [] });
const section = (id, elements = [], settings = {}) => ({ id, elType: "container", settings: { content_width: "boxed", ...settings }, elements });

beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();
  admin = (await login("superAdmin@gmail.com")).body.resultObject.token;
  stateAdmin = (await login("stateAdminFour@gmail.com")).body.resultObject.token;
  await SitePage.create({ wpId: 1804, type: "page", slug: "home-new-2", title: "Home", status: "published", html: "", group: "page", elementor: [section("aaa111")] });
});
afterAll(async () => {
  fs.rmSync(path.join(UPLOADS_DIR, "cms-test"), { recursive: true, force: true });
  await testSetup.teardown();
});

describe("access", () => {
  it("refuses signed-out callers", async () => {
    expect((await request.get("/api/cms/pages")).status).toBe(401);
    expect((await request.put("/api/cms/pages/abc").send({})).status).toBe(401);
    expect((await request.post("/api/cms/media")).status).toBe(401);
  });
  it("refuses an administrator who is not a super admin", async () => {
    expect((await as(stateAdmin, "get", "/api/cms/pages")).status).toBe(403);
    expect((await as(stateAdmin, "get", "/api/cms/session")).status).toBe(403);
  });
  it("lets a super admin in", async () => {
    expect((await as(admin, "get", "/api/cms/session")).status).toBe(200);
  });
});

describe("pages", () => {
  let id;
  it("creates a blank draft page", async () => {
    const res = await as(admin, "post", "/api/cms/pages").send({ title: "Our Programs" });
    expect(res.status).toBe(201);
    id = res.body.data.id;
    expect(res.body.data.slug).toBe("our-programs");
    expect(res.body.data.status).toBe("draft");
    expect(res.body.data.wpId).toBeGreaterThan(10000000);
  });

  it("rejects an empty title, a clashing address and an address the site itself uses", async () => {
    expect((await as(admin, "post", "/api/cms/pages").send({ title: "" })).status).toBe(400);
    expect((await as(admin, "post", "/api/cms/pages").send({ title: "Again", slug: "our-programs" })).status).toBe(409);
    expect((await as(admin, "post", "/api/cms/pages").send({ title: "Cart", slug: "cart" })).status).toBe(409);
    expect((await as(admin, "post", "/api/cms/pages").send({ title: "Admin", slug: "admin" })).status).toBe(409);
  });

  it("saves a layout and keeps the earlier version", async () => {
    const layout = [section("sec001", [widget("hd0001", "heading", { title: "Hello", header_size: "h2" }), widget("tx0001", "text-editor", { editor: "<p>Hi</p>" })])];
    const res = await as(admin, "put", `/api/cms/pages/${id}`).send({ title: "Our Programs", status: "published", elementor: layout });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe("published");
    expect(res.body.data.elementor[0].elements).toHaveLength(2);
    const again = await as(admin, "put", `/api/cms/pages/${id}`).send({ elementor: [section("sec002")] });
    expect(again.status).toBe(200);
    const revs = await as(admin, "get", `/api/cms/pages/${id}/revisions`);
    expect(revs.body.data.revisions.length).toBeGreaterThanOrEqual(1);
    // put the first layout back
    const restored = await as(admin, "post", `/api/cms/pages/${id}/revisions`).send({ index: 0 });
    expect(restored.status).toBe(200);
    expect(restored.body.data.elementor[0].id).toBe("sec001");
  });

  it("is shown to visitors once published", async () => {
    const page = await SitePage.findOne({ slug: "our-programs" }).lean();
    expect(page.status).toBe("published");
  });

  it("refuses malformed or unsafe layouts", async () => {
    const put = (elementor) => as(admin, "put", `/api/cms/pages/${id}`).send({ elementor });
    expect((await put("nope")).status).toBe(400);
    expect((await put([section("dup1"), section("dup1")])).status).toBe(400); // duplicate ids
    expect((await put([{ id: "!!", elType: "container", settings: {}, elements: [] }])).status).toBe(400); // bad id
    expect((await put([{ id: "abc123", elType: "script", settings: {}, elements: [] }])).status).toBe(400); // unknown type
    expect((await put([widget("w9", "Bad Widget!")])).status).toBe(400); // bad widget name
    expect((await put([{ ...widget("w8", "heading"), elements: [widget("w7", "heading")] }])).status).toBe(400); // widget with children
    let deep = widget("leaf01", "heading");
    for (let i = 0; i < 10; i++) deep = section(`d${i}aa`, [deep]);
    expect((await put([deep])).status).toBe(400); // too deep
    expect((await put([section("big001", [], { blob: "x".repeat(50000) })])).status).toBe(400); // setting too large
  });

  it("drops prototype-pollution keys from settings", async () => {
    const res = await as(admin, "put", `/api/cms/pages/${id}`).send({ elementor: [JSON.parse('{"id":"pp0001","elType":"container","settings":{"__proto__":{"polluted":true},"ok":1},"elements":[]}')] });
    expect(res.status).toBe(200);
    expect({}.polluted).toBeUndefined();
    expect(res.body.data.elementor[0].settings.ok).toBe(1);
  });

  it("copies an existing page with fresh element ids", async () => {
    const copy = await as(admin, "post", "/api/cms/pages").send({ title: "Programs copy", from: id });
    expect(copy.status).toBe(201);
    const a = JSON.stringify(copy.body.data.elementor.map((e) => e.id));
    const orig = await as(admin, "get", `/api/cms/pages/${id}`);
    expect(a).not.toBe(JSON.stringify(orig.body.data.elementor.map((e) => e.id)));
  });

  it("sanitises page html and keeps the home page safe", async () => {
    const res = await as(admin, "put", `/api/cms/pages/${id}`).send({ html: '<p onclick="x()">hi</p><script>alert(1)</script>' });
    expect(res.body.data.html).not.toMatch(/script|onclick/i);
    const home = await as(admin, "get", "/api/cms/pages/wp-1804");
    expect(home.body.data.isHome).toBe(true);
    expect((await as(admin, "delete", `/api/cms/pages/${home.body.data.id}`)).status).toBe(409);
    expect((await as(admin, "put", `/api/cms/pages/${home.body.data.id}`).send({ status: "draft" })).status).toBe(409);
    expect((await as(admin, "put", `/api/cms/pages/${home.body.data.id}`).send({ slug: "something-else" })).status).toBe(409);
  });

  it("deletes a page", async () => {
    expect((await as(admin, "delete", `/api/cms/pages/${id}`)).status).toBe(200);
    expect((await as(admin, "get", `/api/cms/pages/${id}`)).status).toBe(404);
  });
});

describe("media upload", () => {
  const png = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");
  const upload = (buf, name) => as(admin, "post", "/api/cms/media").attach("file", Object.assign(buf, { path: undefined }));
  it("rejects a file that is not what its name says", async () => {
    const fake = path.join(UPLOADS_DIR, "cms-test", "fake.png");
    fs.mkdirSync(path.dirname(fake), { recursive: true });
    fs.writeFileSync(fake, "<html><script>alert(1)</script></html>");
    const res = await as(admin, "post", "/api/cms/media").attach("file", fake);
    expect(res.status).toBe(415);
  });
  it("rejects an SVG (scripts can hide in it) and unknown types", async () => {
    const svg = path.join(UPLOADS_DIR, "cms-test", "x.svg");
    fs.writeFileSync(svg, "<svg xmlns='http://www.w3.org/2000/svg'><script>1</script></svg>");
    expect((await as(admin, "post", "/api/cms/media").attach("file", svg)).status).toBe(415);
  });
  it("accepts a real PNG and lists it", async () => {
    const file = path.join(UPLOADS_DIR, "cms-test", "pic.png");
    fs.writeFileSync(file, png);
    const res = await as(admin, "post", "/api/cms/media").attach("file", file);
    expect(res.status).toBe(201);
    expect(res.body.data.url).toMatch(/^\/uploads\/\d{4}\/\d{2}\/pic/);
    const saved = path.join(UPLOADS_DIR, decodeURIComponent(res.body.data.url.replace(/^\/uploads\//, "")));
    expect(fs.existsSync(saved)).toBe(true);
    fs.rmSync(saved);
    void upload;
  });
});

describe("wp- shortcut", () => {
  it("lets the editor save the home page through its wp-1804 address", async () => {
    const res = await as(admin, "put", "/api/cms/pages/wp-1804").send({ seo: { title: "Home – TNSF", description: "Science for all" } });
    expect(res.status).toBe(200);
    expect(res.body.data.seo.title).toBe("Home – TNSF");
  });
});

describe("simple pages (title, subtitle, content)", () => {
  it("saves a subtitle and keeps the editor's alignment and picture position, but no other styling or scripts", async () => {
    const id = (await as(admin, "post", "/api/cms/pages").send({ title: "Simple One" })).body.data.id;
    const html = '<p style="text-align: center; color: red">Hi<script>alert(1)</script></p><img src="/uploads/a.jpg" style="float: left; margin: 0 16px 12px 0; width: 50%; max-width: 100%; position: fixed">';
    const res = await as(admin, "put", `/api/cms/pages/${id}`).send({ subtitle: "  A short line  ", html });
    expect(res.status).toBe(200);
    expect(res.body.data.subtitle).toBe("A short line");
    expect(res.body.data.html).toContain('style="text-align:center"');
    expect(res.body.data.html).toContain("float:left");
    expect(res.body.data.html).toContain("width:50%");
    expect(res.body.data.html).not.toMatch(/color|script|position/);
  });

  it("converts a section page to a simple page, keeping the text, pictures and links, and the sections in History", async () => {
    const layout = [section("s1", [
      widget("w1", "heading", { title: "About us", header_size: "h1" }),
      widget("w2", "text-editor", { editor: "<p>We teach <strong>science</strong>.</p>" }),
      widget("w3", "image", { image: { url: "/uploads/x.jpg", alt: "Team" } }),
      widget("w4", "button", { text: "Join", link: { url: "/join/" } }),
      widget("w5", "spacer", { space: { size: 40 } }),
    ])];
    const page = await SitePage.create({ wpId: 20000001, type: "page", slug: "to-simplify", title: "To simplify", status: "published", html: "", group: "page", elementor: layout });
    const got = (await as(admin, "get", `/api/cms/pages/${page._id}`)).body.data;
    expect(got.layoutBlockers).toEqual([]);
    const res = await as(admin, "post", `/api/cms/pages/${page._id}/simplify`);
    expect(res.status).toBe(200);
    expect(res.body.data.elementor).toEqual([]);
    expect(res.body.data.html).toContain("<h2>About us</h2>");
    expect(res.body.data.html).toContain("<strong>science</strong>");
    expect(res.body.data.html).toContain('src="/uploads/x.jpg"');
    expect(res.body.data.html).toContain('href="/join/"');
    const revs = (await as(admin, "get", `/api/cms/pages/${page._id}/revisions`)).body.data.revisions;
    expect(revs[0].sections).toBe(1);
    expect((await as(admin, "post", `/api/cms/pages/${page._id}/simplify`)).status).toBe(409); // already simple
  });

  it("keeps pages with shop sliders, the contact form or the home page as sections", async () => {
    const page = await SitePage.create({ wpId: 20000002, type: "page", slug: "with-form", title: "Contact", status: "published", html: "", group: "page", elementor: [section("s2", [widget("w6", "contact-form")])] });
    expect((await as(admin, "get", `/api/cms/pages/${page._id}`)).body.data.layoutBlockers).toEqual(["the contact form"]);
    expect((await as(admin, "post", `/api/cms/pages/${page._id}/simplify`)).status).toBe(409);
    expect((await as(admin, "post", "/api/cms/pages/wp-1804/simplify")).status).toBe(409);
  });

  it("needs a site editor and an existing page", async () => {
    expect((await request.post("/api/cms/pages/wp-1804/simplify")).status).toBe(401);
    expect((await as(stateAdmin, "post", "/api/cms/pages/wp-1804/simplify")).status).toBe(403);
    expect((await as(admin, "post", "/api/cms/pages/64b000000000000000000000/simplify")).status).toBe(404);
  });
});

describe("home page: only titles, carousel backgrounds and carousel settings change", () => {
  beforeAll(async () => {
    await SitePage.updateOne({ wpId: 1804 }, { $set: { template: "default", elementor: [
      section("hsec1", [widget("hhead1", "heading", { title: "Best Selling" }), widget("hcar1", "vi-product-c2-id", { product_categories: ["thulir"] })]),
      section("hsec2", [widget("htext1", "text-editor", { editor: "<p>Fixed text</p>" })]),
    ] } });
  });
  const layout = async () => (await SitePage.findOne({ wpId: 1804 }).lean()).elementor;

  it("saves a new title and carousel settings, and ignores every other change", async () => {
    const sent = [
      section("hsec1", [widget("hhead1", "heading", { title: "<b>Top</b> Sellers", color: "red" }), widget("hcar1", "vi-product-c2-id", { product_categories: [], tnsf: { slider: { count: 12, perView: { d: 4, t: 3, m: 2 }, mode: "static", cardHeight: 220, cardWidth: 240, autoplay: false } } })], { tnsf: { bg: "#f5f7fa", padTop: 99 } }),
      section("hsec2", [widget("htext1", "text-editor", { editor: "<p>Changed</p>" })], { tnsf: { bg: "#000000" } }),
      section("hnew9", [widget("hnew10", "heading", { title: "Injected" })]),
    ];
    const res = await as(admin, "put", "/api/cms/pages/wp-1804").send({ elementor: sent, template: "groser-template.php", html: "<p>x</p>" });
    expect(res.status).toBe(200);
    const els = await layout();
    expect(els).toHaveLength(2);
    expect(els[0].elements[0].settings).toEqual({ title: "Top Sellers" });
    expect(els[0].elements[1].settings).toEqual({ product_categories: ["thulir"], tnsf: { slider: { count: 12, perView: { d: 4, t: 3, m: 2 }, mode: "static", cardHeight: 220, cardWidth: 240 } } });
    expect(els[0].settings.tnsf).toEqual({ bg: "#f5f7fa" }); // a carousel section's background; nothing else
    expect(els[1].settings.tnsf).toBeUndefined(); // not a carousel section
    expect(els[1].elements[0].settings.editor).toBe("<p>Fixed text</p>");
    expect((await SitePage.findOne({ wpId: 1804 }).lean()).template).toBe("default");
  });

  it("refuses an empty title or a card count out of range", async () => {
    const send = (title, count) => as(admin, "put", "/api/cms/pages/wp-1804").send({ elementor: [section("hsec1", [widget("hhead1", "heading", { title }), widget("hcar1", "vi-product-c2-id", { tnsf: { slider: { count } } })])] });
    expect((await send("  ", 8)).status).toBe(400);
    expect((await send("Best", 30)).status).toBe(400);
    expect((await send("Best", 1)).status).toBe(400);
    const bad = (slider, tnsf = {}) => as(admin, "put", "/api/cms/pages/wp-1804").send({ elementor: [section("hsec1", [widget("hcar1", "vi-product-c2-id", { tnsf: { slider } })], tnsf)] });
    expect((await bad({ perView: { d: 9 } })).status).toBe(400);
    expect((await bad({ mode: "spin" })).status).toBe(400);
    expect((await bad({ cardHeight: 5000 })).status).toBe(400);
    expect((await bad({}, { tnsf: { bg: "red; background:url(x)" } })).status).toBe(400);
    expect((await layout())[0].elements[0].settings.title).toBe("Top Sellers");
  });
});
