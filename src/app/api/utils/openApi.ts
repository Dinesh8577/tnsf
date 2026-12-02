/**
 * OpenAPI 3.0 description of the whole `/api`: the mobile app routes, the shop and checkout, the website editor (admin)
 * and the admin sign-in. Served at `/api/openapi.json` and shown at `/docs` (Swagger UI).
 * Keep it in step with the routes: `tests/api/apiDocs.test.js` fails when a route or method is missing here.
 */
import { CUSTOMER_COOKIE, SESSION_COOKIE } from "@/lib/authConfig";

type Schema = Record<string, unknown>;

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const str = (description?: string, extra: Schema = {}) => ({ type: "string", ...(description ? { description } : {}), ...extra });
const int = (description?: string, extra: Schema = {}) => ({ type: "integer", ...(description ? { description } : {}), ...extra });
const bool = (description?: string) => ({ type: "boolean", ...(description ? { description } : {}) });
const arr = (items: Schema) => ({ type: "array", items });
const obj = (properties: Record<string, Schema>, required: string[] = []) => ({ type: "object", properties, ...(required.length ? { required } : {}) });
const nullable = (s: Schema) => ({ ...s, nullable: true });

/** The `{ success, message, data }` envelope every endpoint answers with. */
const ok = (data: Schema, description = "Done") => ({
  description,
  content: { "application/json": { schema: obj({ success: { type: "boolean", example: true }, message: str(), data }, ["success", "data"]) } },
});
/** The older `{ success, statusCode, message, resultObject }` envelope of the admin sign-in routes. */
const legacyOk = (result: Schema, description = "Done") => ({
  description,
  content: { "application/json": { schema: obj({ success: { type: "boolean", example: true }, statusCode: int(), message: str(), resultObject: result }, ["success", "resultObject"]) } },
});
const err = (description: string) => ({ description, content: { "application/json": { schema: ref("Error") } } });
const body = (schema: Schema, contentType = "application/json") => ({ required: true, content: { [contentType]: { schema } } });
const query = (name: string, schema: Schema, description: string) => ({ in: "query", name, schema, description });
const path = (name: string, description: string) => ({ in: "path", name, required: true, schema: { type: "string" }, description });

const CLIENT = { $ref: "#/components/parameters/Client" };
// Customer endpoints take the app's bearer token or the website's cookie.
const CUSTOMER = [{ bearer: [] }, { customerCookie: [] }];
const STAFF = [{ bearer: [] }];
const ADMIN_COOKIE = [{ staffCookie: [] }];
const E400 = err("Fix the input: show `errorMessage`.");
const E401 = err("Sign in again: the token is missing, expired or revoked.");
const E403 = err("Not allowed for this user.");
const E404 = err("Not found.");
const E409 = err("Conflicts with what is saved: show `errorMessage`.");
const E429 = err("Too many attempts: wait a few minutes.");

/** One operation the app can call: the app header is added to it. */
const op = (tag: string, summary: string, rest: Schema & { parameters?: Schema[] } = {}) => ({
  tags: [tag],
  summary,
  ...rest,
  parameters: [CLIENT, ...(rest.parameters ?? [])],
});
/** One operation only the website (cookies + CSRF header) or an outside service calls: no app header. */
const webOp = (tag: string, summary: string, rest: Schema = {}) => ({ tags: [tag], summary, ...rest });

const schemas: Record<string, Schema> = {
  Error: obj(
    {
      success: { type: "boolean", example: false },
      statusCode: int(undefined, { example: 400 }),
      errorMessage: str("Calm message to show the user.", { example: "Please provide a valid email address." }),
    },
    ["success", "statusCode", "errorMessage"]
  ),
  SavedAddress: obj({ id: str(), firstName: str(), lastName: str(), company: str(), address1: str(), address2: str(), city: str(), state: str(), postcode: str(), country: str(), isDefault: bool() }),
  Address: obj({
    firstName: str(), lastName: str(), company: str(), address1: str(), address2: str(), city: str(), state: str(), postcode: str(),
    country: str(), phone: str("Billing only."), email: str("Billing only."),
  }),
  AddressBook: obj(
    { billing: ref("Address"), shipping: { ...arr(ref("SavedAddress")), description: "Saved shipping addresses, the default first (at most 20)." } },
    ["billing", "shipping"]
  ),
  Customer: obj(
    { id: str("The customer's user id (customers are users with the CUSTOMER role)."), email: str(), login: str("User name."), displayName: str(), firstName: str(), lastName: str(), phone: str(), billing: ref("Address") },
    ["id", "email", "login", "displayName"]
  ),
  CustomerSession: obj(
    { token: str("Send as `Authorization: Bearer <token>`."), tokenType: str(undefined, { example: "Bearer" }), expiresIn: int("Seconds until the token expires (14 days)."), customer: ref("Customer") },
    ["token", "tokenType", "expiresIn", "customer"]
  ),
  StaffUser: obj({ id: str(), email: str(), firstName: str(), lastName: str(), role: str(), access: arr(str()) }, ["id", "email", "role", "access"]),
  StaffSession: obj(
    {
      token: str("Send as `Authorization: Bearer <token>`."), tokenType: str(undefined, { example: "Bearer" }),
      expiresIn: int("Seconds until the token expires (the site's staff session, 1 day by default)."), user: ref("StaffUser"),
      canEditSite: bool("Show the admin screens only when true; the server checks again on every call."),
    },
    ["token", "tokenType", "expiresIn", "user", "canEditSite"]
  ),
  ProductSummary: obj(
    {
      slug: str(), name: str(), type: str(undefined, { enum: ["simple", "variable"] }),
      hasOptions: bool("The buyer picks one option per attribute (see the product's `variations`)."),
      price: int("Lowest price a buyer can pay, in paise (6000 = ₹60.00). 0 for a subscription: see the period prices."),
      isSubscription: bool("In the Subscriptions category: sold for 1 year or 10 years at the prices below."),
      oneYearPrice: nullable(int("Paise; null unless `isSubscription`.")), oneYearRegularPrice: nullable(int("Paise.")),
      tenYearPrice: nullable(int("Paise; null unless `isSubscription`.")), tenYearRegularPrice: nullable(int("Paise.")), regularPrice: int("Paise. Above `price` when the product is on sale."), onSale: bool("Show the regular price struck through and the discount badge."), discountPercent: int("Whole percent off, 0 when not on sale."), inStock: bool(),
      image: str("Absolute URL, or empty."), categories: arr(str("Category slug.")), url: str("Product page on the website."),
    },
    ["slug", "name", "type", "hasOptions", "price", "regularPrice", "onSale", "discountPercent", "inStock", "image", "categories", "url", "isSubscription"]
  ),
  Review: obj({ id: str(), rating: int(undefined, { minimum: 1, maximum: 5 }), text: str(), authorName: str(), date: str(undefined, { format: "date-time" }) }, ["id", "rating", "text", "authorName", "date"]),
  Product: {
    allOf: [
      ref("ProductSummary"),
      obj({
        sku: str(),
        images: arr(obj({ src: str("Absolute URL."), alt: str() })),
        descriptionHtml: str("Cleaned HTML."),
        attributes: arr(obj({ name: str(), options: arr(obj({ name: str(), slug: str(), isDefault: bool() })) })),
        variations: arr(obj({
          id: int(),
          attributes: { type: "object", additionalProperties: { type: "string" }, description: "Attribute `name` → option `slug`." },
          price: int("Paise."), inStock: bool(),
        })),
        reviews: arr(ref("Review")),
        rating: { type: "number", description: "Average of the approved reviews, 0 when none." },
      }),
    ],
  },
  ProductInput: obj(
    {
      name: str(undefined, { maxLength: 200 }), slug: str("Empty: made from the name."), sku: str(undefined, { maxLength: 60 }),
      price: { type: "number", minimum: 0, description: "Rupees. Required unless the product is in Subscriptions (ignored there)." },
      regularPrice: { type: "number", minimum: 0, description: "Rupees, not below `price`. Empty: same as `price`." },
      oneYearPrice: { type: "number", minimum: 0, description: "Subscriptions only, required there: rupees for 1 year." },
      oneYearRegularPrice: { type: "number", minimum: 0, description: "Subscriptions only: rupees, not below `oneYearPrice`. Empty: the same." },
      tenYearPrice: { type: "number", minimum: 0, description: "Subscriptions only, required there: rupees for 10 years." },
      tenYearRegularPrice: { type: "number", minimum: 0, description: "Subscriptions only: rupees, not below `tenYearPrice`. Empty: the same." },
      categories: { ...arr(str("Category address.")), minItems: 1 }, images: { ...arr(str("Media-library path or https address.")), maxItems: 12 },
      shortDescriptionHtml: str(), descriptionHtml: str(), inStock: bool(), isActive: bool(),
    },
    ["name", "categories"]
  ),
  AdminProduct: obj({
    id: str(), slug: str(), name: str(), type: str(undefined, { enum: ["simple", "variable"] }), sku: str(),
    price: { type: "number", description: "Rupees (0 for a subscription)." }, regularPrice: { type: "number", description: "Rupees." },
    inStock: bool(), isActive: bool(), image: str(), categories: arr(str()), options: int("Number of options."),
    isSubscription: bool("Priced per period: 1 year and 10 years."),
    oneYearPrice: nullable({ type: "number", description: "Rupees; null unless `isSubscription`." }), oneYearRegularPrice: nullable({ type: "number" }),
    tenYearPrice: nullable({ type: "number", description: "Rupees; null unless `isSubscription`." }), tenYearRegularPrice: nullable({ type: "number" }),
    updatedAt: str(undefined, { format: "date-time" }),
    images: { ...arr(str()), description: "Only on GET /api/cms/products/{id} and after a save." }, shortDescriptionHtml: str(), descriptionHtml: str(),
  }),
  MembershipInput: obj(
    {
      mobileNumber: str("10 digits, or a landline as `044 XXXXXXXX`. One membership per number."),
      name: str("Letters only.", { maxLength: 120 }),
      district: str("One of `districts` from GET /api/shop/membership/options."),
      city: str("Letters only.", { maxLength: 120 }),
      age: int(undefined, { minimum: 1, maximum: 100 }),
      guardianName: str("Optional. Letters only."),
      occupation: str("A `value` from `occupations`."),
      workLocation: str(undefined, { maxLength: 200 }),
      residentialAddress: str(undefined, { maxLength: 500 }),
      state: str("Letters only."),
      pinCode: str("6 digits."),
      interestedArea: str("Optional: a `value` from `interests`."),
      participation: str("Optional: a `value` from `participations`."),
      willingToJoin: { type: "boolean", enum: [true], description: "Must be true." },
      acceptTerms: { type: "boolean", enum: [true], description: "Must be true: the member accepts the terms and conditions." },
    },
    ["mobileNumber", "name", "district", "city", "age", "occupation", "workLocation", "residentialAddress", "state", "pinCode", "willingToJoin", "acceptTerms"]
  ),
  Membership: obj({
    id: str(), uniqueId: str("Membership number: the district code and a running number."),
    mobileNumber: str(), name: str(), district: str(), city: str(), age: int(), guardianName: str(), occupation: str(), workLocation: str(),
    residentialAddress: str(), state: str(), pinCode: str(), interestedArea: str(), participation: str(),
    isActive: bool("Set by TNSF staff."), paymentStatus: str("`Pending` until paid."), canEdit: bool("False once active: the details are then fixed."),
    createdAt: str(undefined, { format: "date-time" }),
  }),
  Wishlist: obj({ signedIn: bool(), items: arr(ref("ProductSummary")) }, ["signedIn", "items"]),
  Cart: obj(
    {
      signedIn: bool(),
      items: arr(obj({
        key: str("`slug`, or `slug#variationId` for a product with options."), slug: str(), variationId: nullable(int()), variationLabel: str("e.g. \"Class: 6 to 8\"; empty without options."),
        name: str(), image: str("Absolute URL, or empty."), url: str("Product page on the website."), price: int("Paise, from the database."), qty: int(undefined, { minimum: 1, maximum: 99 }),
        lineTotal: int("Paise."), inStock: bool(),
      })),
      count: int("Items in the cart (sum of quantities)."),
      subtotal: int("Paise, in-stock lines only. Checkout prices the order again."),
    },
    ["signedIn", "items", "count", "subtotal"]
  ),
  Category: obj({ slug: str(), name: str(), parent: nullable(str("Parent category slug.")), count: int("Products in it.") }, ["slug", "name", "parent", "count"]),
  Announcement: obj({ id: str(), layout: str("What the pop-up shows: the picture with the text, only the picture (it opens `linkHref`), or only the text.", { enum: ["image-text", "image", "text"] }), title: str("Shown except for image-only, where screen readers read it."), message: str(), image: str("Absolute URL, or empty."), linkLabel: str(), linkHref: str() }, ["id", "layout", "title"]),
  Home: obj(
    {
      heroSlides: arr(obj({ image: str("Absolute URL."), label: str(), quote: str() })),
      notice: str("Scrolling notice text, empty when switched off."),
      announcement: nullable({ ...ref("Announcement"), description: "The first of `announcements` (null when none), for app versions that show a single one." }),
      announcements: { ...arr(ref("Announcement")), description: "Every announcement showing now, newest first (at most 10). Show them in one pop-up with an \"n / total\" count and Next (Close on the last one)." },
    },
    ["heroSlides", "notice", "announcement", "announcements"]
  ),
  CartItem: obj({ slug: str(), variationId: int("Required for a product with options."), qty: int(undefined, { minimum: 1 }) }, ["slug", "qty"]),
  Order: obj({
    number: str(), status: str(undefined, { enum: ["pending", "processing", "on-hold", "completed", "cancelled", "refunded", "failed"] }), date: str(undefined, { format: "date-time" }), total: int("Paise."),
    items: arr(obj({ name: str(), quantity: int(), total: int("Paise."), options: { ...obj({}), description: "Chosen options, such as Class or Test Mode." } })),
    paymentMethod: str(),
    shipping: { ...ref("Address"), description: "Where the order shipped, as it was then (editing a saved address never changes it)." },
    shippingAddressId: nullable(str("The saved address it shipped to; null for guest and older orders.")),
  }),
};

const products = {
  get: op("Shop", "Products, paged and filtered like the shop page", {
    description: "Public. Only products on sale are listed.",
    parameters: [
      query("q", { type: "string", maxLength: 80 }, "Search text."),
      query("category", { type: "string" }, "Category slug."),
      query("sort", { type: "string", enum: ["menu_order", "popularity", "rating", "date", "price", "price-desc"], default: "menu_order" }, "Order."),
      query("page", { type: "integer", minimum: 1, default: 1 }, "Page number."),
      query("perPage", { type: "integer", minimum: 1, maximum: 50, default: 12 }, "Products per page."),
      query("minPrice", { type: "integer", minimum: 0 }, "Lowest price, in rupees."),
      query("maxPrice", { type: "integer", minimum: 0 }, "Highest price, in rupees."),
    ],
    responses: {
      200: ok(obj({ items: arr(ref("ProductSummary")), total: int(), page: int(), perPage: int(), pages: int(), priceRange: obj({ min: int(), max: int() }) })),
      400: E400,
    },
  }),
};

export const OPENAPI = {
  openapi: "3.0.3",
  info: {
    title: "TNSF API",
    version: "1.0.0",
    description: [
      "One API for the website, the admin (website editor) and the React Native app.",
      "",
      "**Mobile app** (customers and admins): **every** call sends `X-TNSF-Client: mobile` and `Authorization: Bearer <token>`;",
      "cookies are never used. While nobody is signed in the token is the **app token** (the `MOBILE_APP_TOKEN` setting, built",
      "into the app); after signing in with `/api/shop/account/login` (customers) or `/api/mobile/v1/auth/staff/login` (staff)",
      "it is the sign-in token. A call with no token, a wrong one or an expired one gets 401. The app can call every endpoint",
      "that shows the `X-TNSF-Client` header, including the shop and admin ones. Guide: `docs/mobile-api.md`.",
      "",
      "**Website and admin portal** (browser): sessions are HttpOnly cookies, and every write also needs the `X-CSRF-Token`",
      "header copied from the CSRF cookie (the site's fetch adds it). Every customer, shop and admin endpoint works both ways.",
      "",
      "**Try it out**: pick *Mobile app* or *Website* in the bar at the top. *Mobile app* adds `X-TNSF-Client: mobile`, sends no",
      "cookies and uses the token pasted in **Authorize** (the app token, or a sign-in token). *Website* sends this browser's cookies and the CSRF header (sign in with a login endpoint first).",
      "",
      "Answers are `{ success, message, data }`; errors `{ success: false, statusCode, errorMessage }`: show `errorMessage`.",
      "Money is integer **paise** (6000 = ₹60.00).",
    ].join("\n"),
  },
  servers: [{ url: "/", description: "This site" }],
  // Every call may carry the bearer token (the app token before sign-in), so Swagger sends what is in Authorize everywhere.
  security: [{ bearer: [] }],
  tags: [
    { name: "Customer account", description: "Website and app: sign in, register, account details, orders, addresses, cart, wishlist, sign out and password reset." },
    { name: "Shop", description: "Website and app: products, categories, home content, reviews, checkout with Razorpay and the contact form." },
    { name: "Admin sign-in", description: "Staff sign-in: the admin portal (cookie) and the app (bearer token)." },
    { name: "Admin", description: "Website editor (website and app): pages, media, banner/menu/footer, announcements, products and categories, reviews. Staff who may edit the site." },
    { name: "Dashboard", description: "Admin portal: subscription, Thulir and membership charts from the old member portal's data, the records behind each bar, and member activation. Super admins only, limited to their tenant." },
    { name: "Users", description: "Admin portal: the old member portal's staff users. Super admin sees the tenant, state staff their state, district staff their districts; creating follows the old portal's role rules." },
    { name: "Districts", description: "Admin portal: the old member portal's districts. Super admin sees the tenant, state and district staff their state; new districts always go to Tamil Nadu (TN)." },
    { name: "Profile", description: "Admin portal and app: the signed-in staff member's own profile (details, picture) and password. Any staff role with common access." },
    { name: "Payments webhook", description: "Called by Razorpay only (signature checked)." },
  ],
  components: {
    securitySchemes: {
      bearer: { type: "http", scheme: "bearer", description: "Mobile app: the app token (MOBILE_APP_TOKEN) before sign-in, then the token from customer or staff sign-in." },
      staffCookie: { type: "apiKey", in: "cookie", name: SESSION_COOKIE, description: "Admin portal session, set by POST /api/account/login." },
      customerCookie: { type: "apiKey", in: "cookie", name: CUSTOMER_COOKIE, description: "Website customer session, set by POST /api/shop/account/login." },
    },
    parameters: {
      Client: { in: "header", name: "X-TNSF-Client", required: false, schema: { type: "string", enum: ["mobile"] }, description: "Mobile app only: send `mobile` with the bearer token. The website leaves it out and uses its cookie and CSRF header. (On this page the *Try it out as* switch sets it.)" },
    },
    schemas,
  },
  paths: {
    "/api/shop/account/login": {
      post: op("Customer account", "Sign in", {
        description: "Customers only: a staff member's e-mail answers 401 here (staff use the staff sign-in). E-mail or user name and password. **App** (`X-TNSF-Client: mobile`): answers a bearer token and sets no cookie. **Browser**: sets the HttpOnly session cookie and answers only `customer`. Limited to 10 tries per address and 5 per account every 15 minutes.",
        requestBody: body(obj({ username: str("User name or e-mail."), password: str() }, ["username", "password"])),
        responses: { 200: ok(ref("CustomerSession"), "Signed in (the browser gets only `customer`)"), 400: E400, 401: err("Wrong user name or password."), 429: E429 },
      }),
    },
    "/api/shop/account/register": {
      post: op("Customer account", "Create an account", {
        description: "Creates the account (a user with the CUSTOMER role) and signs it in: a bearer token for the app, the session cookie for the browser. One e-mail is one user, so an address already used by a customer or a staff member answers 409. 5 tries per address per hour. With `membership` (\"Join TNSF as a member\") the membership details are checked first and saved as the new customer's membership; if they are wrong (400) or the mobile number is taken (409), no account is made.",
        requestBody: body(obj({ email: str(undefined, { format: "email" }), username: str("3–60 letters, numbers, dots, dashes, underscores. Made from the e-mail when left out."), password: str(undefined, { minLength: 8, maxLength: 128 }), membership: nullable(ref("MembershipInput")) }, ["email", "password"])),
        responses: { 201: ok(ref("CustomerSession"), "Account created (the browser gets only `customer`)"), 400: E400, 409: err("The e-mail, user name or membership mobile number is already registered."), 429: E429 },
      }),
    },
    "/api/mobile/v1/auth/staff/login": {
      post: op("Admin sign-in", "Staff member signs in (app: bearer token)", {
        description: "Staff only: a customer's e-mail answers 401 here (customers use `/api/shop/account/login`). Same checks and lock-out as the admin portal.",
        requestBody: body(obj({ email: str(undefined, { format: "email" }), password: str() }, ["email", "password"])),
        responses: { 200: ok(ref("StaffSession"), "Signed in"), 400: E400, 401: err("Wrong e-mail or password, or the account is locked."), 429: E429 },
      }),
    },
    "/api/mobile/v1/me": {
      get: op("Admin sign-in", "Who the app token belongs to (customer or staff)", {
        description: "Call at app start to choose the screens. A token is either a customer's or a staff member's, never both.",
        security: CUSTOMER,
        responses: {
          200: ok({
            oneOf: [
              obj({ type: str(undefined, { enum: ["customer"] }), customer: ref("Customer") }, ["type", "customer"]),
              obj({ type: str(undefined, { enum: ["staff"] }), user: ref("StaffUser"), canEditSite: bool() }, ["type", "user", "canEditSite"]),
            ],
          }),
          401: E401,
        },
      }),
    },
    "/api/shop/home": {
      get: op("Shop", "Home content", { description: "The banner slides, the scrolling notice and the announcement showing now.", responses: { 200: ok(ref("Home")) } }),
    },
    "/api/shop/membership/options": {
      get: op("Shop", "Membership form choices", {
        description: "The tenant's active districts and the fixed choices (occupation, area of interest, TNSF events), each `{ value, label }` with a Tamil label. No sign-in: the register form shows it.",
        responses: { 200: ok(obj({ districts: arr(str()), occupations: arr(obj({ value: str(), label: str() })), interests: arr(obj({ value: str(), label: str() })), participations: arr(obj({ value: str(), label: str() })) })) },
      }),
    },
    "/api/shop/categories": {
      get: op("Shop", "Product categories", { responses: { 200: ok(arr(ref("Category"))) } }),
    },
    "/api/shop/products": products,
    "/api/shop/products/{slug}": {
      get: op("Shop", "One product", {
        description: "With its options, description and approved reviews. For a product with options, the buyer picks one option per `attributes` entry and the matching `variations` entry gives the price and stock.",
        parameters: [path("slug", "Product slug.")],
        responses: { 200: ok(ref("Product")), 404: E404 },
      }),
    },

    "/api/shop/account/me": {
      get: op("Customer account", "The customer's account", { security: CUSTOMER, responses: { 200: ok(obj({ customer: ref("Customer") })), 401: E401 } }),
      put: op("Customer account", "Update the account", {
        description: "A password change (`currentPassword` + `newPassword`) answers a **new token**: replace the stored one.",
        security: CUSTOMER,
        requestBody: body(obj({ firstName: str(), lastName: str(), displayName: str(), phone: str(), email: str(), currentPassword: str(), newPassword: str(undefined, { minLength: 8 }) })),
        responses: { 200: ok(obj({ customer: ref("Customer"), token: str("Only after a password change."), tokenType: str(), expiresIn: int() })), 400: E400, 401: E401, 409: err("The e-mail is used by another account.") },
      }),
    },
    "/api/shop/account/cart": {
      get: op("Customer account", "The cart", {
        description: "The same cart on the website and in the app, with current names, prices and stock. A visitor who is not signed in gets `{ signedIn: false, items: [], count: 0, subtotal: 0 }` (keep that cart on the device and send it with POST `{ items }` after sign-in).",
        security: [...CUSTOMER, {}],
        responses: { 200: ok(ref("Cart")) },
      }),
      post: op("Customer account", "Add to the cart", {
        description: "`{ slug, variationId?, qty? }` adds (the quantity goes up, at most 99). `{ items: [...] }` merges a device cart after sign-in: a line already there keeps the larger quantity, products no longer on sale are skipped. Up to 50 different lines.",
        security: CUSTOMER,
        requestBody: body({ oneOf: [obj({ slug: str("Product slug."), variationId: int("The chosen option (`variations[].id`); required for a product with options."), qty: int(undefined, { minimum: 1, maximum: 99, default: 1 }) }, ["slug"]), obj({ items: arr(obj({ slug: str("Product slug."), variationId: int("The chosen option (`variations[].id`); required for a product with options."), qty: int(undefined, { minimum: 1, maximum: 99, default: 1 }) }, ["slug"])) }, ["items"])] }),
        responses: { 200: ok(ref("Cart")), 400: E400, 401: E401, 404: err("No product on sale with that slug.") },
      }),
      put: op("Customer account", "Change a quantity", {
        description: "Sets the quantity of a line already in the cart; 0 removes it.",
        security: CUSTOMER,
        requestBody: body(obj({ slug: str(), variationId: int(), qty: int(undefined, { minimum: 0, maximum: 99 }) }, ["slug", "qty"])),
        responses: { 200: ok(ref("Cart")), 400: E400, 401: E401, 404: err("That product is not in the cart.") },
      }),
      delete: op("Customer account", "Empty the cart", {
        description: "After a paid order, or when the customer asks.",
        security: CUSTOMER,
        responses: { 200: ok(ref("Cart")), 401: E401 },
      }),
    },
    "/api/shop/account/cart/{slug}": {
      delete: op("Customer account", "Remove from the cart", {
        description: "With `variationId`, removes that option; without it, every line of the product.",
        security: CUSTOMER,
        parameters: [path("slug", "Product slug."), query("variationId", { type: "integer" }, "Only this option.")],
        responses: { 200: ok(ref("Cart")), 400: E400, 401: E401 },
      }),
    },
    "/api/shop/account/wishlist": {
      get: op("Customer account", "The wishlist", {
        description: "Products saved with the heart button, oldest first; the same list on the website and in the app. A visitor who is not signed in gets `{ signedIn: false, items: [] }` (keep that list on the device and send it with POST after sign-in).",
        security: [...CUSTOMER, {}],
        responses: { 200: ok(ref("Wishlist")) },
      }),
      post: op("Customer account", "Save products to the wishlist", {
        description: "One product (`slug`) or a device list after sign-in (`slugs`, up to 100; duplicates and products not on sale are skipped). The list holds up to 100 products.",
        security: CUSTOMER,
        requestBody: body(obj({ slug: str("Product slug."), slugs: arr(str()) })),
        responses: { 200: ok(ref("Wishlist")), 400: E400, 401: E401, 404: err("No product on sale with that slug.") },
      }),
    },
    "/api/shop/account/wishlist/{slug}": {
      delete: op("Customer account", "Remove a product from the wishlist", {
        security: CUSTOMER, parameters: [path("slug", "Product slug.")],
        responses: { 200: ok(ref("Wishlist")), 400: E400, 401: E401 },
      }),
    },
    "/api/shop/account/logout": {
      post: op("Customer account", "Sign out", {
        description: "Browser: clears the session cookie. App: delete the stored token (this call is optional and changes nothing on the server).",
        responses: { 200: ok(obj({})) },
      }),
    },
    "/api/shop/account/orders": {
      get: op("Customer account", "The customer's orders", { description: "Newest first, at most 100: the orders of this customer's user id, and orders placed with their e-mail address.", security: CUSTOMER, responses: { 200: ok(obj({ orders: arr(ref("Order")) })), 401: E401 } }),
    },
    "/api/shop/account/membership": {
      get: op("Customer account", "My TNSF membership", { security: CUSTOMER, responses: { 200: ok(obj({ membership: nullable(ref("Membership")) })), 401: E401 } }),
      put: op("Customer account", "Send or correct my membership details", {
        description: "Creates the customer's membership (201, numbered per district, payment `Pending`) or updates it (200). Refused (409) once TNSF has activated it, or when another membership uses the mobile number.",
        security: CUSTOMER,
        requestBody: body(ref("MembershipInput")),
        responses: { 200: ok(obj({ membership: ref("Membership") })), 201: ok(obj({ membership: ref("Membership") })), 400: E400, 401: E401, 409: E409 },
      }),
    },
    "/api/shop/account/address/{type}": {
      put: op("Customer account", "Save the billing address", {
        description: "Only `billing` (phone and e-mail required). Shipping addresses (several per customer) use `/api/shop/account/addresses`; `shipping` here answers 400. Answers the account and every address.",
        security: CUSTOMER,
        parameters: [{ in: "path", name: "type", required: true, schema: { type: "string", enum: ["billing"] } }],
        requestBody: body(ref("Address")),
        responses: { 200: ok(obj({ customer: ref("Customer"), billing: ref("Address"), shipping: arr(ref("SavedAddress")) })), 400: E400, 401: E401 },
      }),
    },
    "/api/shop/account/addresses": {
      get: op("Customer account", "Every address: billing and the saved shipping addresses", { description: "`billing` is the one billing address; `shipping` the saved shipping addresses, the default first. Every address endpoint answers this shape.", security: CUSTOMER, responses: { 200: ok(ref("AddressBook")), 401: E401 } }),
      post: op("Customer account", "Save an address: billing, shipping or both", {
        description: "`type`: `shipping` (default) adds a saved shipping address; `billing` replaces the billing address; `both` saves it as the billing address and as a new shipping address (useful for a customer's very first address). Billing and both need `phone`; `email` defaults to the account's. At most 20 shipping addresses (409 beyond); the first is the default, `isDefault: true` makes a later one the default. The country is always IN.",
        security: CUSTOMER,
        requestBody: body(obj({ type: { type: "string", enum: ["shipping", "billing", "both"], default: "shipping" }, firstName: str(), lastName: str(), company: str(), address1: str(), address2: str(), city: str(), state: str(), postcode: str(), phone: str("Billing and both: required."), email: str("Billing and both: defaults to the account e-mail."), isDefault: bool() }, ["firstName", "address1", "city", "state", "postcode"])),
        responses: { 201: ok(ref("AddressBook")), 400: E400, 401: E401, 409: E409 },
      }),
    },
    "/api/shop/account/addresses/{id}": {
      put: op("Customer account", "Change a saved shipping address", { description: "`isDefault: true` also makes it the default. Another customer's address answers 404.", security: CUSTOMER, parameters: [path("id", "Address id.")], requestBody: body(obj({ firstName: str(), lastName: str(), company: str(), address1: str(), address2: str(), city: str(), state: str(), postcode: str(), isDefault: bool() }, ["firstName", "address1", "city", "state", "postcode"])), responses: { 200: ok(ref("AddressBook")), 400: E400, 401: E401, 404: E404 } }),
      delete: op("Customer account", "Delete a saved shipping address", { description: "Hidden, not erased: past orders keep pointing at it and keep their own copy. If it was the default, the newest one left becomes the default.", security: CUSTOMER, parameters: [path("id", "Address id.")], responses: { 200: ok(ref("AddressBook")), 401: E401, 404: E404 } }),
    },
    "/api/shop/account/lost-password": {
      post: op("Customer account", "E-mail a password reset link", {
        description: "The answer is the same whether or not an account matched. The link opens the website.",
        requestBody: body(obj({ user_login: str("User name or e-mail.") }, ["user_login"])),
        responses: { 200: ok(obj({})), 429: E429 },
      }),
    },
    "/api/shop/reviews": {
      post: op("Shop", "Write a product review", {
        description: "Waits for an admin's approval. Send the customer token, or `author` and `email` when not signed in.",
        security: [...CUSTOMER, {}],
        requestBody: body(obj({ product: str("Product slug."), rating: int(undefined, { minimum: 1, maximum: 5 }), comment: str(), author: str(), email: str() }, ["product", "rating", "comment"])),
        responses: { 201: ok(obj({})), 400: E400, 404: E404, 429: E429 },
      }),
    },
    "/api/contact": {
      post: op("Shop", "Send the contact form", {
        requestBody: body(obj({ name: str(), email: str(), phone: str(), subject: str(), message: str() }, ["name", "email", "message"])),
        responses: { 201: ok(obj({ received: bool() }), "Sent"), 400: E400, 429: E429 },
      }),
    },

    "/api/shop/checkout": {
      post: op("Shop", "Start a payment", {
        description: "Prices always come from the server. Open Razorpay with `key`, `amount`, `currency` and `order_id: razorpayOrderId`. Ships to `shippingAddressId` (a signed-in customer's saved address), else to `shipping`, else to the billing address; for a signed-in customer the address is saved to their addresses (once) and the order links to it.",
        security: [...CUSTOMER, {}],
        requestBody: body(obj({ items: arr(ref("CartItem")), billing: ref("Address"), shippingAddressId: str("Signed-in customers: one of their saved addresses."), shipping: ref("Address"), note: str() }, ["items", "billing"])),
        responses: { 200: ok(obj({ orderNumber: str(), razorpayOrderId: str(), amount: int("Paise."), currency: str(undefined, { example: "INR" }), key: str("Razorpay key id.") })), 400: E400 },
      }),
    },
    "/api/shop/checkout/verify": {
      post: op("Shop", "Confirm a payment", {
        description: "Call after Razorpay reports success. If the app closes first, Razorpay's webhook still marks the order paid.",
        requestBody: body(obj({ razorpay_order_id: str(), razorpay_payment_id: str(), razorpay_signature: str() }, ["razorpay_order_id", "razorpay_payment_id", "razorpay_signature"])),
        responses: { 200: ok(obj({ orderNumber: str(), status: str(), total: int("Paise.") })), 400: E400 },
      }),
    },

    "/api/cms/reviews": {
      get: op("Admin", "Product reviews", {
        security: STAFF,
        parameters: [query("status", { type: "string", enum: ["pending", "approved"] }, "Only these."), query("page", { type: "integer", minimum: 1 }, "Page number.")],
        responses: { 200: ok(obj({})), 401: E401, 403: E403 },
      }),
    },
    "/api/cms/reviews/{id}": {
      patch: op("Admin", "Approve or unapprove a review", {
        security: STAFF, parameters: [path("id", "Review id.")],
        requestBody: body(obj({ status: str(undefined, { enum: ["approved", "pending"] }) }, ["status"])),
        responses: { 200: ok(obj({})), 400: E400, 401: E401, 403: E403, 404: E404 },
      }),
      delete: op("Admin", "Delete a review", { security: STAFF, parameters: [path("id", "Review id.")], responses: { 200: ok(obj({})), 401: E401, 403: E403, 404: E404 } }),
    },
    "/api/dashboard/districts": {
      get: op("Dashboard", "The tenant's active districts (the charts' filter)", { security: STAFF, responses: { 200: ok(arr(obj({ id: str(), name: str() }))), 401: E401, 403: E403 } }),
    },
    "/api/dashboard/charts/{chart}": {
      get: op("Dashboard", "One chart's bars", {
        security: STAFF,
        parameters: [path("chart", "subscription-status, expiring, thulir, membership or topics."), query("district", { type: "string" }, "A district id from /api/dashboard/districts; leave out (or `all`) for every district.")],
        responses: { 200: ok(obj({ chart: str(), title: str(), bars: arr(obj({ key: str("Pass as `bar` to the records."), label: str(), count: int() })) })), 400: E400, 401: E401, 403: E403, 404: E404 },
      }),
    },
    "/api/dashboard/charts/{chart}/records": {
      get: op("Dashboard", "The records behind one bar", {
        description: "Newest first, a page at a time. `format=csv` answers every row (at most 5000) as a CSV download instead.",
        security: STAFF,
        parameters: [
          path("chart", "As for the chart."), query("bar", { type: "string" }, "A bar's `key`."), query("district", { type: "string" }, "As for the chart."),
          query("page", { type: "integer", minimum: 1 }, "Page number."), query("pageSize", { type: "integer", enum: [10, 20, 50] }, "Rows per page (default 10)."),
          query("format", { type: "string", enum: ["csv"] }, "Download as CSV."),
        ],
        responses: { 200: ok(obj({ kind: str(undefined, { enum: ["subscription", "thulir", "membership"] }), title: str(), items: arr(obj({})), total: int(), page: int(), pageSize: int() })), 400: E400, 401: E401, 403: E403, 404: E404 },
      }),
    },
    "/api/dashboard/thulir-members/{id}": {
      patch: op("Dashboard", "Activate or deactivate a Thulir member", {
        description: "Activating someone with no payment on record needs `paymentReferenceId` (10–30 letters, digits, `-`, `_`, `/`), which marks the payment completed.",
        security: STAFF, parameters: [path("id", "Thulir member id.")],
        requestBody: body(obj({ isActive: bool(), paymentReferenceId: str() }, ["isActive"])),
        responses: { 200: ok(obj({})), 400: E400, 401: E401, 403: E403, 404: E404 },
      }),
    },
    "/api/dashboard/memberships": {
      get: op("Dashboard", "Membership List", {
        description: "Super admin with view access: the tenant's memberships (old portal and website), newest first. Website members carry `accountEmail`, the e-mail of the account that sent the form.",
        security: STAFF,
        parameters: [
          query("q", { type: "string" }, "Part of the name, mobile number or membership number."), query("district", { type: "string" }, "District id (from /api/dashboard/districts)."),
          query("status", { type: "string", enum: ["active", "inactive"] }, "Only these."), query("source", { type: "string", enum: ["website", "portal"] }, "Website members (linked to an account) or old-portal ones."),
          query("page", { type: "integer", minimum: 1 }, "Page number."), query("pageSize", { type: "integer", enum: [10, 20, 50] }, "Rows per page (default 10)."),
        ],
        responses: { 200: ok(obj({ items: arr(obj({ id: str(), uniqueId: str(), name: str(), mobileNumber: str(), district: str(), city: str(), age: nullable(int()), occupation: str(), state: str(), isActive: bool(), paymentStatus: str(), source: str(undefined, { enum: ["website", "portal"] }), accountEmail: str(), createdAt: nullable(str(undefined, { format: "date-time" })) })), total: int(), page: int(), pageSize: int() })), 400: E400, 401: E401, 403: E403, 404: E404 },
      }),
    },
    "/api/dashboard/memberships/{id}": {
      patch: op("Dashboard", "Activate or deactivate a TNSF member", {
        description: "As for a Thulir member.",
        security: STAFF, parameters: [path("id", "Member id.")],
        requestBody: body(obj({ isActive: bool(), paymentReferenceId: str() }, ["isActive"])),
        responses: { 200: ok(obj({})), 400: E400, 401: E401, 403: E403, 404: E404 },
      }),
    },
    "/api/users": {
      get: op("Users", "The staff users the caller looks after", {
        description: "View access. Super admin: every staff user and member of the tenant and every website customer (`type`: staff, customer, member; a customer who sent the membership form is a member, with `membershipNumber`); state staff: the staff of their state; district staff: the staff of their districts.",
        security: STAFF,
        parameters: [
          query("page", { type: "integer", minimum: 1 }, "Page number."), query("pageSize", { type: "integer", enum: [5, 10, 20, 50] }, "Rows per page (default 10)."),
          query("name", { type: "string" }, "Every word must be in the first or last name."), query("email", { type: "string" }, "Part of the email."),
          query("phoneNumber", { type: "string" }, "Part of the phone number."), query("districtId", { type: "string" }, "One of the caller's districts (from /api/users/options)."), query("type", { type: "string", enum: ["staff", "customer", "member"] }, "Super admin: only these."),
          query("sortBy", { type: "string", enum: ["name", "email", "roleName", "phoneNumber"] }, "Default name."), query("sortOrder", { type: "string", enum: ["asc", "desc"] }, "Default asc."),
        ],
        responses: { 200: ok(obj({ items: arr(obj({ id: str(), firstName: str(), lastName: str(), name: str(), email: str(), phoneNumber: str(), role: str(), roleName: str(), isActive: bool(), stateName: str(), districts: arr(obj({ id: str(), name: str() })), type: str(undefined, { enum: ["staff", "customer", "member"] }), membershipNumber: str() })), total: int(), page: int(), pageSize: int() })), 400: E400, 401: E401, 403: E403, 404: E404 },
      }),
      post: op("Users", "Create a state or district user", {
        description: "Create access. Super admin and state admin may create every staff role; state member: state member and district roles; district admin: district roles; district member: district members. State staff stay in their state, district staff in their districts, and nobody grants a permission they lack. View and common_access are always given.",
        security: STAFF,
        requestBody: body(obj({
          kind: str(undefined, { enum: ["state", "district"] }), firstName: str(undefined, { maxLength: 50 }), lastName: str(undefined, { maxLength: 50 }), email: str(), phoneNumber: str("10 digits."),
          password: str("6+ characters with upper, lower, digit and symbol."), roleId: str(), stateId: str("State users only."), districtIds: arr(str()),
          access: arr(str(undefined, { enum: ["create", "edit", "delete", "approve"] })),
        }, ["kind", "firstName", "lastName", "email", "phoneNumber", "password", "roleId", "districtIds"])),
        responses: { 201: ok(obj({})), 400: E400, 401: E401, 403: E403, 404: E404, 409: E409 },
      }),
    },
    "/api/users/options": {
      get: op("Users", "Roles, states, districts and permissions the caller may use", {
        security: STAFF,
        responses: { 200: ok(obj({ role: str(), canCreate: bool(), grantable: arr(str()), lockedStateId: nullable(str()), roles: obj({ state: arr(obj({})), district: arr(obj({})) }), states: arr(obj({ id: str(), name: str() })), districts: arr(obj({ id: str(), name: str(), stateId: nullable(str()) })) })), 401: E401, 403: E403 },
      }),
    },
    "/api/users/export": {
      get: op("Users", "The users list as an Excel or PDF file", {
        description: "Same filters and order as the list, at most 5000 rows. Columns: First Name, Last Name, Email, Role, Phone Number, Status, State, District.",
        security: STAFF,
        parameters: [query("format", { type: "string", enum: ["xlsx", "pdf"] }, "File type."), query("districtId", { type: "string" }, "As for the list (name, email, phoneNumber, sortBy, sortOrder too).")],
        responses: { 200: { description: "The file." }, 400: E400, 401: E401, 403: E403, 404: E404 },
      }),
    },
    "/api/districts": {
      get: op("Districts", "The districts the caller looks after", {
        description: "View access. Super admin: every district of the tenant; state staff: their state; district staff: the state of their district. Active and inactive.",
        security: STAFF,
        parameters: [
          query("page", { type: "integer", minimum: 1 }, "Page number."), query("pageSize", { type: "integer", enum: [5, 10, 25, 50] }, "Rows per page (default 5)."),
          query("search", { type: "string", maxLength: 50 }, "Start of the district code or name, any case."),
          query("sortBy", { type: "string", enum: ["districtCode", "districtName", "createdAt"] }, "Default districtName."), query("sortOrder", { type: "string", enum: ["asc", "desc"] }, "Default asc."),
        ],
        responses: { 200: ok(obj({ items: arr(obj({ id: str(), districtCode: str(), districtName: str(), stateId: nullable(str()), stateName: str(), stateCode: str(), isActive: bool(), createdAt: nullable(str(undefined, { format: "date-time" })) })), total: int(), page: int(), pageSize: int() })), 401: E401, 403: E403 },
      }),
      post: op("Districts", "Add a district to Tamil Nadu", {
        description: "Create access. The state is always Tamil Nadu (TN), whatever is sent; state and district staff may add only to their own state. The code must be unused in the tenant, the name unused by an active district.",
        security: STAFF,
        requestBody: body(obj({ districtCode: str("3 or 4 capital letters.", { pattern: "^[A-Z]{3,4}$" }), districtName: str("Letters and spaces; saved in title case.", { maxLength: 50 }) }, ["districtCode", "districtName"])),
        responses: { 201: ok(obj({})), 400: E400, 401: E401, 403: E403, 404: E404, 409: E409 },
      }),
    },
    "/api/districts/options": {
      get: op("Districts", "Whether the caller may add districts, and the state list (Tamil Nadu only)", {
        security: STAFF,
        responses: { 200: ok(obj({ canCreate: bool(), states: arr(obj({ id: str(), name: str(), code: str() })) })), 401: E401, 403: E403 },
      }),
    },
    "/api/cms/announcements": {
      get: op("Admin", "Announcements, newest first", { security: STAFF, parameters: [query("page", { type: "integer", minimum: 1 }, "Page number.")], responses: { 200: ok(obj({})), 401: E401, 403: E403 } }),
      post: op("Admin", "Create an announcement", {
        security: STAFF,
        requestBody: body(obj({ title: str(undefined, { maxLength: 120 }), layout: str("Default image-text. Image-only needs a picture. What the pop-up shows: the picture with the text, only the picture (it opens `linkHref`), or only the text.", { enum: ["image-text", "image", "text"] }), message: str(undefined, { maxLength: 1000 }), image: str(), linkLabel: str(), linkHref: str(), isActive: bool(), startsAt: nullable(str(undefined, { format: "date-time" })), endsAt: nullable(str(undefined, { format: "date-time" })) }, ["title"])),
        responses: { 201: ok(obj({})), 400: E400, 401: E401, 403: E403 },
      }),
    },
    "/api/cms/announcements/{id}": {
      get: op("Admin", "One announcement", { security: STAFF, parameters: [path("id", "Announcement id.")], responses: { 200: ok(obj({})), 401: E401, 403: E403, 404: E404 } }),
      put: op("Admin", "Update an announcement", { security: STAFF, parameters: [path("id", "Announcement id.")], requestBody: body(obj({})), responses: { 200: ok(obj({})), 400: E400, 401: E401, 403: E403, 404: E404 } }),
      delete: op("Admin", "Delete an announcement", { security: STAFF, parameters: [path("id", "Announcement id.")], responses: { 200: ok(obj({})), 401: E401, 403: E403, 404: E404 } }),
    },
    "/api/cms/categories": {
      get: op("Admin", "Product categories, by name, with product counts", {
        description: "`isSubscription` marks the Subscriptions category: its products are priced per period (see POST /api/cms/products).",
        security: STAFF,
        responses: { 200: ok(arr(obj({ id: str(), slug: str(), name: str(), parentSlug: nullable(str()), image: str(), count: int(), isSubscription: bool() }))), 401: E401, 403: E403 },
      }),
      post: op("Admin", "Create a product category", {
        security: STAFF,
        requestBody: body(obj({ name: str(undefined, { maxLength: 120 }), slug: str("Empty: made from the name."), parentSlug: str("Address of the parent; empty for top level."), image: str() }, ["name"])),
        responses: { 201: ok(obj({})), 400: E400, 401: E401, 403: E403 },
      }),
    },
    "/api/cms/categories/{id}": {
      put: op("Admin", "Update a product category", { description: "Changing the address moves its products and sub-categories along. The Subscriptions category (`isSubscription`) cannot be changed (403).", security: STAFF, parameters: [path("id", "Category id.")], requestBody: body(obj({})), responses: { 200: ok(obj({})), 400: E400, 401: E401, 403: E403, 404: E404 } }),
      delete: op("Admin", "Delete an empty product category", { description: "Refused (409) while it has products or sub-categories, and (403) for the Subscriptions category.", security: STAFF, parameters: [path("id", "Category id.")], responses: { 200: ok(obj({})), 401: E401, 403: E403, 404: E404 } }),
    },
    "/api/cms/products": {
      get: op("Admin", "Products, recently changed first", {
        security: STAFF,
        parameters: [query("q", { type: "string" }, "Name, SKU or address contains."), query("category", { type: "string" }, "Category address, or __none for products without one."), query("status", { type: "string", enum: ["active", "hidden"] }, "Only these."), query("page", { type: "integer", minimum: 1 }, "Page number.")],
        responses: { 200: ok(obj({})), 401: E401, 403: E403 },
      }),
      post: op("Admin", "Create a product", {
        description:
          "Prices are in rupees here (stored in paise). At least one existing category is required. A product's name must be unique within each of its categories (409); the address is made from the name, with -2, -3… added when taken. A product in the Subscriptions category (`isSubscription` in GET /api/cms/categories) is sold for 1 year or 10 years: send `oneYearPrice` and `tenYearPrice` (required) with their optional regular prices; they are stored on the product as they are and its `price` is 0.",
        security: STAFF,
        requestBody: body(ref("ProductInput")),
        responses: { 201: ok(ref("AdminProduct")), 400: E400, 401: E401, 403: E403, 409: E409 },
      }),
    },
    "/api/cms/products/{id}": {
      get: op("Admin", "One product", { security: STAFF, parameters: [path("id", "Product id.")], responses: { 200: ok(ref("AdminProduct")), 401: E401, 403: E403, 404: E404 } }),
      put: op("Admin", "Update a product", {
        description: "Same body as POST, same name rule. A product in Subscriptions takes `oneYearPrice` / `tenYearPrice` (and regular prices) with `price` 0; taken out of Subscriptions it loses them and uses `price`. Any other product with options keeps its per-option prices.",
        security: STAFF,
        parameters: [path("id", "Product id.")],
        requestBody: body(ref("ProductInput")),
        responses: { 200: ok(ref("AdminProduct")), 400: E400, 401: E401, 403: E403, 404: E404, 409: E409 },
      }),
      delete: op("Admin", "Delete a product", { security: STAFF, parameters: [path("id", "Product id.")], responses: { 200: ok(obj({})), 401: E401, 403: E403, 404: E404 } }),
    },
    "/api/cms/settings": {
      get: op("Admin", "Banner, menu, footer and notice", { security: STAFF, responses: { 200: ok(obj({})), 401: E401, 403: E403 } }),
      put: op("Admin", "Save banner, menu, footer and notice", { description: "Validated and cleaned on the server.", security: STAFF, requestBody: body(obj({})), responses: { 200: ok(obj({})), 400: E400, 401: E401, 403: E403 } }),
      delete: op("Admin", "Go back to the original site content", { security: STAFF, responses: { 200: ok(obj({})), 401: E401, 403: E403 } }),
    },
    "/api/cms/session": {
      get: op("Admin", "Whether the caller may edit the website", { security: STAFF, responses: { 200: ok(obj({ editor: obj({}) })), 401: E401, 403: E403 } }),
    },
    "/api/cms/lookups": {
      get: op("Admin", "Categories and pages for pickers", {
        security: STAFF,
        responses: { 200: ok(obj({ categories: arr(obj({ slug: str(), name: str() })), pages: arr(obj({ slug: str(), title: str(), status: str() })) })), 401: E401, 403: E403 },
      }),
    },
    "/api/cms/pages": {
      get: op("Admin", "Pages", {
        security: STAFF,
        parameters: [query("q", { type: "string" }, "Search text."), query("status", { type: "string" }, "Only this status."), query("type", { type: "string", enum: ["page", "post"] }, "Pages or posts."), query("page", { type: "integer", minimum: 1 }, "Page number.")],
        responses: { 200: ok(obj({})), 401: E401, 403: E403 },
      }),
      post: op("Admin", "Create a page", {
        description: "Blank, or a copy of an existing page via `from`.",
        security: STAFF,
        requestBody: body(obj({ title: str(), slug: str(), subtitle: str("Simple pages: a line above the content."), from: str("Id of the page to copy.") }, ["title"])),
        responses: { 201: ok(obj({})), 400: E400, 401: E401, 403: E403, 409: err("The address is taken.") },
      }),
    },
    "/api/cms/pages/{id}/revisions": {
      get: op("Admin", "Earlier saved versions of a page", { security: STAFF, parameters: [path("id", "Page id.")], responses: { 200: ok(obj({})), 401: E401, 403: E403, 404: E404 } }),
      post: op("Admin", "Put an earlier version back", {
        description: "The current version is kept as a new revision.",
        security: STAFF, parameters: [path("id", "Page id.")],
        requestBody: body(obj({ index: int("Position in the revisions list.") }, ["index"])),
        responses: { 200: ok(obj({})), 400: E400, 401: E401, 403: E403, 404: E404 },
      }),
    },
    "/api/cms/pages/{id}/simplify": {
      post: op("Admin", "Convert a section page to a simple page", {
        description: "Keeps the text, pictures, links, lists, maps and PDFs in reading order as `html` and removes the sections (kept in revisions). 409 for the home page, a page that is already simple, or one whose `layoutBlockers` (shop sliders, the banner slider, the contact form) is not empty.",
        security: STAFF, parameters: [path("id", "Page id.")],
        responses: { 200: ok(obj({})), 401: E401, 403: E403, 404: E404, 409: err("This page keeps its sections.") },
      }),
    },
    "/api/cms/pages/{id}": {
      get: op("Admin", "One page", { security: STAFF, parameters: [path("id", "Page id.")], responses: { 200: ok(obj({})), 401: E401, 403: E403, 404: E404 } }),
      put: op("Admin", "Update a page", {
        description: "Simple pages (no sections) send `title`, `subtitle` and `html`; section pages send `elementor`. HTML is cleaned: only the editor's text alignment and picture position survive as styles. The home page (wp-1804) only takes heading titles and the carousels' `tnsf.slider.count` (2–24) from `elementor`; everything else sent for it is ignored.",
        security: STAFF, parameters: [path("id", "Page id.")],
        requestBody: body(obj({ title: str(), subtitle: str(), html: str(), slug: str(), status: { type: "string", enum: ["published", "draft"] }, template: str(), seo: obj({ title: str(), description: str() }), elementor: arr(obj({})) })), responses: { 200: ok(obj({})), 400: E400, 401: E401, 403: E403, 404: E404 } }),
      delete: op("Admin", "Delete a page", { security: STAFF, parameters: [path("id", "Page id.")], responses: { 200: ok(obj({})), 401: E401, 403: E403, 404: E404 } }),
    },
    "/api/cms/media": {
      get: op("Admin", "Media library", { security: STAFF, parameters: [query("q", { type: "string" }, "Search text.")], responses: { 200: ok(obj({})), 401: E401, 403: E403 } }),
      post: op("Admin", "Upload a file", {
        description: "JPG, PNG, GIF, WebP or PDF, up to 8 MB.",
        security: STAFF,
        requestBody: body(obj({ file: str(undefined, { format: "binary" }) }, ["file"]), "multipart/form-data"),
        responses: { 201: ok(obj({})), 400: E400, 401: E401, 403: E403 },
      }),
    },

    "/api/shop/account/reset-password": {
      post: op("Customer account", "Set a new password from the e-mailed link", {
        requestBody: body(obj({ id: str("From the link."), key: str("From the link."), password_1: str(undefined, { minLength: 8 }), password_2: str("Repeat.") }, ["id", "key", "password_1", "password_2"])),
        responses: { 200: ok(nullable(obj({}))), 400: err("The link is invalid or expired, or the passwords differ."), 429: E429 },
      }),
    },

    "/api/account/login": {
      post: webOp("Admin sign-in", "Staff member signs in (admin portal: cookie)", {
        description: "Sets the HttpOnly session cookie. The `token` in the answer is only a display hint and authenticates nothing.",
        requestBody: body(obj({ email: str(undefined, { format: "email" }), password: str() }, ["email", "password"])),
        responses: { 200: legacyOk(obj({ token: str("Display hint."), tokenExpiry: int("Unix seconds.") }), "Signed in"), 400: E400, 401: err("Wrong e-mail or password, or the account is locked.") },
      }),
    },
    "/api/account/logout": {
      post: webOp("Admin sign-in", "Sign out of the admin portal", { security: ADMIN_COOKIE, responses: { 200: legacyOk(obj({})) } }),
    },
    "/api/account/profile": {
      get: op("Profile", "Your own profile", {
        security: STAFF,
        responses: { 200: ok(obj({ firstName: str(), lastName: str(), email: str(), roleName: str(), gender: str(), dateOfBirth: nullable(str(undefined, { format: "date" })), phoneNumber: str(), contactNumber: str(), stateName: str(), districts: arr(obj({ id: str(), name: str() })), pictureVersion: nullable(str("Changes on every new picture; null when none.")) })), 401: E401, 403: E403, 404: E404 },
      }),
      patch: op("Profile", "Save your own details", {
        description: "E-mail, role, state and districts are not changed here. The date of birth makes you at least 18.",
        security: STAFF,
        requestBody: body(obj({
          firstName: str(undefined, { maxLength: 50 }), lastName: str(undefined, { maxLength: 50 }), gender: str(undefined, { enum: ["Male", "Female", "Transgender"] }),
          dateOfBirth: str("YYYY-MM-DD.", { format: "date" }), phoneNumber: str("10 digits."), contactNumber: str("8 to 12 digits, or empty."),
        }, ["firstName", "lastName", "gender", "dateOfBirth", "phoneNumber"])),
        responses: { 200: ok(obj({})), 400: E400, 401: E401, 403: E403, 404: E404 },
      }),
    },
    "/api/account/profile/picture": {
      get: op("Profile", "Your own profile picture (the image itself)", { security: STAFF, responses: { 200: { description: "The image (JPG, PNG, GIF or WebP)." }, 401: E401, 403: E403, 404: E404 } }),
      put: op("Profile", "Set your profile picture", {
        description: "A JPG, PNG, GIF or WebP file of at most 2 MB, checked by its content. Replaces the earlier picture.",
        security: STAFF,
        requestBody: body(obj({ file: str(undefined, { format: "binary" }) }, ["file"]), "multipart/form-data"),
        responses: { 200: ok(obj({ pictureVersion: str() })), 400: E400, 401: E401, 403: E403, 413: err("The picture is larger than 2 MB."), 415: err("Not a JPG, PNG, GIF or WebP picture."), 429: err("Too many uploads.") },
      }),
    },
    "/api/account/change-password": {
      post: op("Profile", "Change your password", {
        description: "Checks the current password (a wrong one answers 400). Afterwards every session of the account ends, this one too: sign in again with the new password.",
        security: STAFF,
        requestBody: body(obj({ currentPassword: str(), newPassword: str("6+ characters with upper, lower, digit and symbol."), confirmPassword: str("The same new password again.") }, ["currentPassword", "newPassword", "confirmPassword"])),
        responses: { 200: ok(obj({})), 400: E400, 401: E401, 403: E403, 429: err("Too many attempts.") },
      }),
    },
    "/api/account/forgot-password": {
      post: webOp("Admin sign-in", "E-mail a password reset link to a staff member", {
        description: "Staff only: a customer's e-mail answers 400 (customers use `/api/shop/account/lost-password`). `email` must be a plain string.",
        requestBody: body(obj({ email: str(undefined, { format: "email" }) }, ["email"])),
        responses: { 200: legacyOk(obj({})), 400: E400, 422: err("`email` is missing or not a string.") },
      }),
    },
    "/api/account/verify-reset-token": {
      get: webOp("Admin sign-in", "Check a password reset link", {
        parameters: [{ in: "query", name: "token", required: true, schema: { type: "string" }, description: "From the e-mailed link." }],
        responses: { 200: legacyOk(obj({})), 400: err("The link is invalid or expired.") },
      }),
    },
    "/api/account/reset-password": {
      post: webOp("Admin sign-in", "Set a new staff password", {
        requestBody: body(obj({ token: str("From the e-mailed link."), newPassword: str() }, ["token", "newPassword"])),
        responses: { 200: legacyOk(obj({})), 400: E400 },
      }),
    },

    "/api/payments/webhooks-razorpay": {
      post: webOp("Payments webhook", "Razorpay payment events", {
        description: "Razorpay calls this; the `X-Razorpay-Signature` header is verified. The only CSRF-exempt browser-style route.",
        parameters: [{ in: "header", name: "X-Razorpay-Signature", required: true, schema: { type: "string" } }],
        requestBody: body(obj({})),
        responses: { 200: legacyOk(obj({})), 400: err("Bad signature or payload.") },
      }),
    },
  },
};
