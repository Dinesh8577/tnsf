// Menu, footer and notice settings edited in the website editor.
const { request } = require("./helpers/request");
const testSetup = require("./setup");

const login = (email) => request.post("/api/v1/account/login").send({ email, password: "Apsi@123" });
let admin;
let stateAdmin;
const as = (hint, method, url) => request[method](url).set("Authorization", `Bearer ${hint}`);

beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();
  admin = (await login("superAdmin@gmail.com")).body.resultObject.token;
  stateAdmin = (await login("stateAdminFour@gmail.com")).body.resultObject.token;
});
afterAll(() => testSetup.teardown());

describe("site settings", () => {
  it("refuses signed-out and non-super-admin callers", async () => {
    expect((await request.get("/api/cms/settings")).status).toBe(401);
    expect((await request.put("/api/cms/settings").send({})).status).toBe(401);
    expect((await as(stateAdmin, "get", "/api/cms/settings")).status).toBe(403);
    expect((await as(stateAdmin, "put", "/api/cms/settings").send({ address: "x" })).status).toBe(403);
  });

  it("starts with the original site content", async () => {
    const res = await as(admin, "get", "/api/cms/settings");
    expect(res.status).toBe(200);
    expect(res.body.data.mainMenu[0].label).toBe("Home");
    expect(res.body.data.footerLinksTitle).toBe("Quick Links");
    expect(res.body.data.social).toHaveLength(3);
  });

  it("saves, cleans and returns the settings", async () => {
    const res = await as(admin, "put", "/api/cms/settings").send({
      address: "  New address  ",
      marquee: { enabled: false, text: "Hello" },
      mainMenu: [
        { label: "Home", href: "/" },
        { label: "Evil", href: "javascript:alert(1)", children: [{ label: "", href: "/x/" }, { label: "Ok", href: "/ok/", children: [{ label: "L3", href: "/l3/", children: [{ label: "Too deep", href: "/deep/" }] }] }] },
      ],
      social: [{ network: "facebook", href: "https://facebook.com/x" }, { network: "myspace", href: "https://x.test" }, { network: "youtube", href: "javascript:1" }],
      topLinks: [{ label: "Portal", href: "https://portal.tnsf.co.in/" }, { label: "", href: "/" }],
    });
    expect(res.status).toBe(200);
    const d = res.body.data;
    expect(d.address).toBe("New address");
    expect(d.marquee.enabled).toBe(false);
    expect(d.mainMenu[1].href).toBe("#"); // javascript: link neutralised
    expect(d.mainMenu[1].children).toHaveLength(1); // the nameless child dropped
    expect(d.mainMenu[1].children[0].children[0].label).toBe("L3");
    expect(d.mainMenu[1].children[0].children[0].children).toBeUndefined(); // depth capped at three
    expect(d.social).toEqual([{ network: "facebook", href: "https://facebook.com/x" }]);
    expect(d.topLinks).toHaveLength(1);

    const again = await as(admin, "get", "/api/cms/settings");
    expect(again.body.data.address).toBe("New address");
  });

  it("refuses an empty main menu and a non-object body", async () => {
    expect((await as(admin, "put", "/api/cms/settings").send({ mainMenu: [] })).status).toBe(400);
    expect((await as(admin, "put", "/api/cms/settings").send([1])).status).toBe(400);
  });

  it("restores the original content", async () => {
    const res = await as(admin, "delete", "/api/cms/settings");
    expect(res.status).toBe(200);
    expect((await as(admin, "get", "/api/cms/settings")).body.data.address).toContain("Avvai Shanmugam");
  });
});

describe("home banner slides", () => {
  it("keeps valid slides, drops unsafe pictures and falls back to the originals when none are valid", async () => {
    const ok = await as(admin, "put", "/api/cms/settings").send({ heroSlides: [{ image: "/uploads/a.jpg", label: "A", quote: "Q" }, { image: "javascript:1", label: "bad", quote: "" }] });
    expect(ok.status).toBe(200);
    expect(ok.body.data.heroSlides).toEqual([{ image: "/uploads/a.jpg", label: "A", quote: "Q" }]);
    const none = await as(admin, "put", "/api/cms/settings").send({ heroSlides: [{ image: "//evil.test/x.jpg", label: "x", quote: "y" }] });
    expect(none.body.data.heroSlides).toHaveLength(5);
    await as(admin, "delete", "/api/cms/settings");
  });
});
