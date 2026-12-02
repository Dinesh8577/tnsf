# TNSF website

One Next.js 16 application (App Router, Turbopack, TypeScript) for the Tamil Nadu Science Forum with **three areas and
nothing else**:

- **Site**: the public website, a copy of the live site (pages, shop, cart and checkout, customer accounts).
- **Admin** (`/admin`): sign-in and the **website editor**: create and edit pages and sections, the media library, and
  the banner, menu, footer and notice. Nothing else lives in the admin.
- **API** (`/api`): only what the site and the editor need.

There is no separate server: `next dev` / `next start` run everything.

> **Not part of this project any more:** the old portal (`tnsf_webapp`, the members, subscriptions, users, states,
> districts, products and Thulir screens) and its API (`tnsf_webapi`). They were removed on purpose and are to be dealt
> with separately later. The original projects are still in `D:\Projects\TNSF\tnsf_webapi` and `tnsf_webapp`, and a full
> copy of this project from just before the removal is in `D:\Projects\TNSF\tnsf_next_before_portal_removal.tgz`.

## Architecture

```
src/
├── proxy.ts                  # runs before every request: CSRF cookie + same-origin / double-submit check on /api writes
├── app/
│   ├── (site)/               # SITE (Server Components call services directly)
│   │   ├── _components/      #   header, footer, shop, elementor renderer, ClientHttp ...
│   │   ├── _hooks/  _lib/    #   cart, thumbnails, price formatting, site URL
│   │   ├── uploads/          #   serves /uploads/... media files
│   │   └── robots.txt/  sitemap.ts  globals.css  <pages>
│   ├── admin/                # ADMIN: sign-in, the dashboard and the website editor
│   │   ├── (auth)/           #   sign-in, forgot password, set password
│   │   ├── website/          #   page files (each renders a component from _components)
│   │   ├── _components/      #   auth/, dashboard/ (charts, record lists), districts/ (district list, add district), portal/ (placeholder pages), profile/ (profile, change password), users/ (users list, add user), website/ (pages, page editor, media, banner / menu / footer settings)
│   │   └── _hooks/  _lib/    #   useAdminList, api(), TanStack Query client
│   └── api/                  # API
│       ├── account/          #   login, logout, forgot / reset password (admin sign-in); profile, profile picture, change password
│       ├── cms/              #   the website editor: pages, revisions, media, settings, lookups, session
│       ├── dashboard/        #   the admin dashboard: charts, records behind a bar, member activation
│       ├── users/            #   the old portal's staff users: list, options, create, Excel / PDF export
│       ├── districts/        #   the old portal's districts: list, options (state list: Tamil Nadu), create
│       ├── shop/             #   checkout, payment check, customer accounts and orders
│       ├── payments/         #   Razorpay webhook (shop payments)
│       ├── contact/          #   the contact form
│       ├── models/  repositories/  services/  middleware/  templates/  utils/
├── lib/  utils/  types/      # shared by more than one area (csrf, session config, mongoose, storage, site settings ...)
scripts/                      # seed, create-admin, import and theme scripts
tests/                        # api/ (Jest, in-process), e2e/ (real HTTP), unit tests (node --test)
migration/                    # read-only export of the old WordPress site + inventory
CLAUDE.md  .claude/           # rules and agents for AI-assisted work (architecture and coding standards)
```

Request flow: browser, then `proxy.ts` (CSRF), then a route handler, then a service, then a repository or model.
Website pages skip the HTTP hop and call the same services directly.

### Sessions and security

- Login sets an **HttpOnly, SameSite=Strict (Secure in production)** cookie holding a signed JWT (`jose`, issuer and
  audience checked). The `token` in the login response is an unsigned display hint and authenticates nothing.
- Every protected route calls `authenticate(request, permission)`: signature, then the user, role and tenant are re-read
  from the database on **each request**, so a demotion or deactivation applies at once. Resetting a password revokes
  older sessions (`passwordChangedAt`).
- Only a **super administrator** may use the editor (`/api/cms/*`), checked against the database on every call.
- `Authorization: Bearer` is ignored unless `ALLOW_BEARER_AUTH=true` (for a non-browser client).
- State-changing `/api` calls must be same-origin **and** carry `X-CSRF-Token` equal to the CSRF cookie (`proxy.ts`).
  The Razorpay webhook is exempt (it authenticates by signature).

### API conventions

`handleErrors(...)` wraps every handler, connects the database lazily and turns any thrown error into
`{ success: false, statusCode, errorMessage, error }`. New endpoints answer `{ success, message, data }`; the sign-in
routes keep their original `resultObject` shape. Routes are file-based and **case-sensitive**.

## Run

```
npm install
# create .env with the settings below; use a NON-production MongoDB while developing
npm run seed                # first run only: the tenant, the super administrator role and the default super administrator
npm run create:admin -- <email> <password> [first] [last]   # add (or reset the password of) a super administrator
npm run import:site         # one-off: load the migrated website content
npm run dev                 # http://localhost:3000   (site /, editor /admin/, API /api/...)
```

**Settings** live only in `.env` (never committed; there is no `.env.example`):

| Setting | What it is |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `LOGIN_TOKEN_SECRET`, `JWT_LIFETIME` | signs sign-in tokens (a long random string); staff session length, e.g. `1d` |
| `RESET_PASSWORD_TOKEN_SIGNATURE`, `RESET_PASSWORD_TOKEN_EXPIRATION` | signs staff password-reset links; their lifetime, e.g. `30m` |
| `BLOCK_LIST_COUNT` | failed sign-ins before a staff account is locked for a minute |
| `UPLOADS_DIR`, `MEDIA_BASE_URL` | optional: media folder (default `./storage/uploads`); storage-account address once media moves there |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEB_HOOK` | Razorpay keys and webhook secret |
| `EMAIL_USER`, `EMAIL_PASS` | Gmail account and app password for outgoing mail (without them mail is skipped and logged) |
| `SMTP_FROM_EMAIL`, `SMTP_FROM_NAME` | optional: the From address and name |
| `CONTACT_NOTIFY_EMAIL`, `ORDER_NOTIFY_EMAIL` | optional: where contact messages and "New order" e-mails go |
| `NEXT_PUBLIC_SITE_URL` | the site's address, used in e-mailed links and the mobile API's absolute URLs |
| `MOBILE_APP_TOKEN` | the mobile app's own token (a long random string, built into the app): every app call before sign-in sends it; unset refuses all app calls |
| `TRUSTED_HOSTS` | optional: extra addresses the site is opened through, e.g. `*.devtunnels.ms` for a VS Code tunnel |

Change the default administrator password after the first sign-in (`SUPER_ADMIN_USER_DATA` in `utils/const.ts`).
Production: `npm run build`, then `npm start`. Mail needs `EMAIL_USER` / `EMAIL_PASS` (a Gmail app password); without
them mail is skipped and logged.

## Tests

| Command | What |
|---|---|
| `npm test` | unit tests: CSRF rules, HTML sanitiser, storage (no server, no database) |
| `npm run test:api` | API tests, in-process against the real route handlers, in-memory MongoDB |
| `npm run build && npm run test:e2e` | real HTTP against `next start`: cookies, CSRF, webhook, pages, uploads |
| `npm run typecheck` | `tsc --noEmit` |

`tests/api/helpers/request.js` is a supertest-style client that calls route handlers directly; it maps the login hint
back to its session cookie so tests can keep the `Authorization: Bearer <token>` style.

## Website editor (admin)

- Open **`/admin/`**, sign in as a super administrator and you land in the editor. **Home page** edits the landing
  page, **All pages** lists every page (create, copy, publish / unpublish, delete), **Menu, footer & notice** and
  **Media library** complete it.
- **Home page** (`/admin/website/home`): the banner slides (picture, label, quote; stored in the site settings) and,
  for each section, its title. The Best Selling and Best Books carousels also take a background colour, moving
  (auto-scroll) or still cards, the number of products, cards side by side on a computer / tablet / phone, the card
  picture height and the card width (`settings.tnsf.slider`). The layout itself is fixed: the server keeps only these
  changes for the home page (`applyHomeEdits` in `utils/cmsSchema.ts`), and the home page does not open in the
  section editor. **Menu, footer & notice** (`/admin/website/settings`) holds everything else shown on every page.
- **Main menu and footer links** are drag-and-drop trees: drag to reorder, drop onto an item to make it a sub-item (up to
  three levels), click an item to change its text and link, add a sub-item or remove it.
- **Simple pages** (the default for new pages) are a form: **Title**, **Subtitle** (optional, shown above the content)
  and **Content** in a visual editor (headings, bold, italic, underline, lists, alignment, links, pictures from the media
  library placed full width, left, centre or right, horizontal lines). Section pages without shop sliders, the banner
  slider or the contact form show **Convert to a simple page** (`POST /api/cms/pages/:id/simplify`): text, pictures,
  links, lists, maps and PDFs are kept in reading order, columns and styling are not, and the sections version stays in
  History. The home page and pages with those blocks keep the section editor.
  Product short descriptions and descriptions use the same visual editor.
- A page with **sections** is a list of them. Add one from ready-made layouts (heading and text, image and text, three columns,
  banner, call to action, product slider, contact form) or start empty, then add widgets inside it (heading, text,
  image, button, icon lists, map, PDF, product slider / grid / category tabs, contact form ...). Each item has its own
  settings and a look panel (colours, spacing, alignment, hide on phone). Move, copy and delete items, undo with Ctrl+Z,
  save with Ctrl+S.
- The editor works on the same element tree the migrated Elementor pages use, so imported pages open in it unchanged;
  items the editor does not know are kept untouched. Pages made in the editor get base styles instead of a captured
  Elementor stylesheet (`.tnsf-built`).
- **Drafts and previews:** drafts are hidden from visitors; the Preview tab (and `/page-address/?preview=1`) shows them
  to a signed-in editor. Every save keeps the previous version (last 10): **History, Restore**.
- **Menu, footer & notice** (`/admin/website/settings`): the scrolling
  notice, the links beside the cart, the main menu (three levels), the footer links, address, social icons and the
  copyright name. Stored in one `site_settings` document; until something is saved the original site content is shown,
  and **Restore original** goes back to it.
- **Announcements** (`/admin/website/announcements`, new: the WordPress site had none): a pop-up showing the picture with
  the text, only the picture (which opens the link) or only the text ("The pop-up shows"; image-only needs a picture), with
  a title, a message and an optional button, switched on or off and optionally limited to a date window. The
  site shows every one that is on and inside its dates (newest first, at most 10) in one pop-up on a visitor's first page
  of a visit and every time the home page loads; with several, a "1 / 2" count (bottom left) and a Next button
  (Close on the last one) step through them.
  Image with text puts the picture on the left and the text and button on the right (stacked on phones); an image-only
  picture opens its link when clicked. ×, Escape or a click outside closes it. Stored in `site_announcements`; API
  `/api/cms/announcements` (GET, POST) and `/api/cms/announcements/:id` (GET, PUT, DELETE), super admin with edit access.
- **Products** (`/admin/website/products`): create, edit, hide ("Show on the website" off) and delete shop products:
  name, categories (at least one), price and regular price in rupees (a higher regular price shows it on sale), address,
  SKU, pictures from the media library, short description and description (cleaned HTML), in stock. New products are
  simple products with ids from 10,000,001 up, so reviews, the cart and orders work as for imported ones; a product with
  options imported from WooCommerce keeps its per-option prices. Search by name or SKU, filter by category or status.
  **Subscriptions:** a product in the Subscriptions category (recognised by its id, `6b0fc958a9558e3e15221e6e`;
  `isSubscription` in the categories API; the category itself cannot be edited or deleted, in the editor or the API)
  has no single price: the form asks for a 1-year price and
  a 10-year price, each with its own regular price (API fields `oneYearPrice`, `oneYearRegularPrice`, `tenYearPrice`,
  `tenYearRegularPrice`, in rupees). They are stored on the product itself (paise) with `price` 0, no options, and
  returned in the editor's product list and the shop's product list (`isSubscription` and the four prices, paise).
  Taken out of Subscriptions, a product loses them and uses its single price. The shop and checkout do not sell
  these period prices yet (a price-0 product cannot be bought online).
  Product names are unique within a category (the same name may be used in another category); the address is made
  from the name, with -2, -3… added when taken.
  API `/api/cms/products` (GET, POST) and `/api/cms/products/:id` (GET, PUT, DELETE).
- **Product categories** (`/admin/website/categories`): create, rename, nest under a parent, re-address (products and
  sub-categories follow) and delete empty categories. Product counts on the shop's category list are kept up to date
  when products change. API `/api/cms/categories` (GET, POST) and `/api/cms/categories/:id` (PUT, DELETE).
- **Reviews** (`/admin/website/reviews`): reviews sent from a product page's Reviews tab (star rating, review, and name
  and e-mail unless the visitor is signed in as a customer) wait here until approved; only approved reviews are shown,
  and the reviewer's e-mail never is. Approve, hide again, or delete. Stored in `site_reviews`; the site sends them to
  `POST /api/shop/reviews` (rate-limited, duplicates refused) and the editor uses `GET /api/cms/reviews` and
  `PATCH` / `DELETE /api/cms/reviews/:id`.
- **Safety:** everything is validated on the server (types, ids, depth, size, lengths), shown to visitors only after
  being cleaned again, links to `javascript:` addresses become `#`, and uploads must really be JPG / PNG / GIF / WebP /
  PDF (SVG is refused), up to 8 MB.
- **Sign-in** (`/admin/`), **forgot password** (`/admin/forgotPassword/`) and **set a new password**
  (`/admin/passwordSetup/?token=...`) are native pages. The reset e-mail links to `/admin/passwordSetup/`.

## Admin dashboard

The dashboard of the old member portal (`wepapp` / `webapi`), rebuilt in this app at **`/admin/website/dashboard`**
(first item of the admin menu). It reads the old portal's collections (`subscription`, `subscriber`, `product`,
`category`, `district`, `state`, `thulirforms`, `membership`) and is for super admins only; everything is limited to
the admin's tenant (subscriptions through the tenant's districts).

- Five column charts, each with its own district filter: **Subscription Status** (OnHold / Approved / New, live
  subscriptions with status Active), **Expiring Subscriptions** (this month and the next five, Indian time),
  **Thulir Members** and **TNSF Membership** (New = last 24 hours for Thulir, today for members; Active; InActive) and
  **Subscription Analytics** (subscriptions per product, top 20).
- Click a bar to list the records behind it: a paged table (10 / 20 / 50) whose rows open to show every detail, and
  **Download Excel (CSV)** for all of them (at most 5000; cells that start like a formula are neutralised).
- In a Thulir or member row, the pencil changes the status. Activating someone with no payment on record (pending, or
  no payment details) needs the payment reference received (10–30 letters, digits, `-`, `_`, `/`), which marks the
  payment completed.
- API (super admin; view access to read, edit access to change a status): `GET /api/dashboard/districts`,
  `GET /api/dashboard/charts/:chart?district=`, `GET /api/dashboard/charts/:chart/records?bar=&district=&page=&pageSize=`
  (`&format=csv` to download), `PATCH /api/dashboard/thulir-members/:id` and `PATCH /api/dashboard/memberships/:id`
  (`{ isActive, paymentReferenceId? }`). Tests: `tests/api/dashboard.test.js`.
- Differences from the old dashboard: super admins see every district of their tenant (the old one showed super admins
  "under development"); a TNSF Membership bar lists the members here instead of opening the old membership page; the
  export is one CSV file that Excel opens instead of separate Excel and PDF files; charts are drawn without Highcharts.

### Admin frame and old-portal menu

The admin frame (`AdminShell`) copies the old portal's layout: a grey side menu headed **TNSF Admin Portal**, a white
header with the page title, "Welcome, <name>" and the profile picture (a link to Profile), and the page on a white
panel. The menu runs **Home page**, **Dashboard**, **Website** (All pages, Menu, footer & notice, Announcements,
Products, Product categories, Reviews, Media library, and View website, which opens the site in a new tab),
**Admin** (District List `/admin/website/districts`, Users List `/admin/website/users`), **Subscriptions**
(Subscription List `/admin/website/subscriptions`, Membership List `/admin/website/memberships`, Thulir Members List
`/admin/website/thulir`), **Profile** (`/admin/website/profile`) and **Sign out**. Users List, District List and Membership List are rebuilt (below); the other
Admin and Subscriptions pages are placeholders (`_components/portal/PlaceholderPage.tsx`) until each screen is
rebuilt. Menu entries live in the `NAV` list at the top of `AdminShell.tsx`.

### Membership list

`/admin/website/memberships` (super admin, like the dashboard): every TNSF membership of the tenant, from the old
portal and from the website's membership form, newest first. Membership number, name, mobile, district, city, source
(Website, with the account's e-mail, or Old portal), payment, status and joined date; a row opens to show everything
the member filled in and the same Active / Inactive control as the dashboard. Search by name, mobile or membership
number; filter by district, status and source; 10 / 20 / 50 per page. API `GET /api/dashboard/memberships`
(`DashboardService.membershipList`).

### Users list

The old portal's users list and its create flow (`/admin/website/users`), served by `UserService`
(`services/userService.ts`) for every staff role of the old portal, checked from the database on each call
(`middleware/staffAccess.ts`, `requireStaff`).

- **Who sees whom:** super admin, every staff user and member of the tenant and every website customer, with a
  **Type** column and filter (Staff, Customer, Member; a customer who sent the membership form is a Member and shows
  their membership number); state admin / state member, the staff of their state (state users, and district users
  whose districts are in it); district admin / district member, the staff of their districts. Customers and members
  belong to no state or district, so only the super admin sees them.
- **List:** Name, Email, Role, Phone Number, Status, State, District (first district, "+N more" on hover); search by
  name (every word), email and phone; district filter (only the caller's districts); sort by name, email, role or phone;
  5 / 10 / 20 / 50 per page.
- **Exports:** Excel (`.xlsx`, `exceljs`) and PDF (A4 landscape, `pdfkit`) built in the service with the list's filters
  and order, at most 5000 rows, columns as the old portal: First Name, Last Name, Email, Role, Phone Number, Status,
  State, District.
- **Add New User** (State / District, shown with create access): First Name, Last Name, Email Address, Phone Number,
  Role, Permissions (View always), Password, Assigned State (state users; fixed to their own for state staff) and
  Assigned Districts (with Select All). Choosing State Admin ticks every permission and district, as before.
- **Role rules (old portal):** super admin and state admin may create state admin, state member, district admin and
  district member; state member: state member and district roles; district admin: district roles; district member:
  district member only. District staff cannot create state users; state staff stay in their state; districts must be
  active, in the tenant, within the creator's districts and (for state users) in the chosen state; e-mail addresses are
  unique.
- **API:** `GET /api/users`, `POST /api/users`, `GET /api/users/options`, `GET /api/users/export?format=xlsx|pdf`.
  Tests: `tests/api/users.test.js`.
- **Differences from the old portal:** a creator cannot give a permission they do not have themselves; the export is
  built on the server (one request) instead of in the browser; the search is one filter bar above the table instead of
  a search box per column; no address record is made for a new staff user. Edit, view and deactivate are not rebuilt yet.
- The admin frame still admits super admins only, so today only super admins reach this screen; the API already
  answers state and district staff (for example the mobile app).

### Profile

The old portal's Profile page (`/admin/website/profile`), served by `ProfileService` (`services/profileService.ts`)
for any staff role with common access (`requireStaff`), always on the signed-in person's own record. It reads the
existing `user`, `userRole` and `profileImage` data of the old portal.

- **Shows:** the picture (or the first letter of the name), name and role; Personal Information: First Name, Last
  Name, User Role and Email (read-only), Gender, Date of Birth, Phone Number, Contact Number, User State and Assigned
  Districts (read-only). "Edit profile" reloads the details and unlocks the fields; "Save changes" / "Cancel".
- **Rules:** first and last name required (at most 50); gender Male, Female or Transgender; date of birth required, at
  least 18 years ago (the user model's rule); phone number 10 digits; contact number 8 to 12 digits or empty.
- **Picture:** JPG, PNG, GIF or WebP up to 2 MB, checked by its content, kept in `profileImage` (one per person) and
  served only to its owner with the type found in the file. The header avatar shows it too.
- **Change Password:** current password, new password (the strong-password rule) and confirmation. Afterwards every
  session of the account ends (`passwordChangedAt`), this one too, and the page signs the person out to sign in again.
  At most 10 attempts per 15 minutes; a wrong current password answers 400.
- **API:** `GET`/`PATCH /api/account/profile`, `GET`/`PUT /api/account/profile/picture`, `POST /api/account/change-password`.
  Tests: `tests/api/profile.test.js`.
- **Differences from the old portal:** Change Password opens in a dialog instead of its own page and signs the person
  out afterwards; Transgender can be chosen (the old API allowed it, its form did not); the contact number is optional
  and takes 8 to 12 digits as the old API did; the avatar without a picture is drawn here instead of fetched from
  ui-avatars.com, so the name is not sent to an outside service.

### District list

The old portal's District List and Add New District (`/admin/website/districts`, `/admin/website/districts/add`), served
by `DistrictService` (`services/districtService.ts`) for every staff role, checked from the database on each call
(`requireStaff`).

- **Who sees which districts:** super admin, every district of the tenant; state staff, their state's; district staff,
  the state of their (first) district, as in the old portal. Active and inactive districts are both listed.
- **List:** District Code, District Name, State Name, Status, Created Date; "Search Here" box matching the start of the
  code or name (any case); sort by code or name; 5 / 10 / 25 / 50 per page (5 by default); "N Total".
- **State is fixed to Tamil Nadu:** the state list (`GET /api/districts/options`) holds one state, Tamil Nadu, read
  from the `state` collection by its code `TN` in the caller's tenant. The form shows it locked, and the server always
  saves new districts to it, whatever state is sent. If Tamil Nadu is missing or inactive, the form says so and the API
  answers 404.
- **Add New District** (shown with create access): District Code (3 or 4 capital letters, typed letters are made
  capital), District Name (letters and spaces, at most 50, saved in title case), State Code (locked). The code must be
  unused in the tenant (even by a closed district); the name must not belong to another active district (any case).
  State and district staff may add only to their own state, so only Tamil Nadu staff and the super admin can add.
- **API:** `GET /api/districts`, `POST /api/districts`, `GET /api/districts/options`. Tests: `tests/api/districts.test.js`.
- **Differences from the old portal:** search, sorting and paging run on the server; the state cannot be chosen (always
  Tamil Nadu). Edit, delete and restore (the old row checkbox) are not rebuilt yet.

## Shop checkout and payments

- Cart (`/cart/`) and checkout (`/checkout/`) use WooCommerce's own markup so the Groser theme styles them as on the old
  site. The cart lives in the browser; **prices are never taken from it**: `POST /api/shop/checkout` re-prices every
  line from the database (`ShopOrderService`), saves a pending order (numbers start above 10,000,000 so they never clash
  with WordPress order ids) and opens a Razorpay order.
- After payment the browser calls `POST /api/shop/checkout/verify`, which checks Razorpay's signature before marking the
  order `processing`. The Razorpay webhook (`/api/payments/webhooks-razorpay`) does the same as a safety net.
- Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEB_HOOK` in `.env`. Without them checkout answers "Online
  payment is not configured yet" and saves nothing.
- Orders are stored in `site_orders`. There is no admin screen for orders now; they can be read from the database until
  one is added.

## Customer accounts

- `/my-account/` (login / register, then dashboard, `/orders/`, `/downloads/`, `/edit-address/` with
  `/edit-address/billing/`, `/edit-address/shipping/` (new) and `/edit-address/shipping/<id>/`, `/edit-account/`, `/lost-password/`) uses WooCommerce's markup, with the live menu
  (Dashboard, Orders, Downloads, Addresses, Account details, Membership, Wishlist, Log out; Membership is ours, see
  below). The API is
  `/api/shop/account/{login,register,logout,me,orders,cart,wishlist,lost-password,reset-password}` and
  `PUT /api/shop/account/address/billing`, `/api/shop/account/addresses` (`GET`, `POST`) and `/api/shop/account/addresses/:id` (`PUT`, `DELETE`). Every one serves the website (cookie) and the mobile app (bearer
  token) alike; the catalogue is `/api/shop/{products,products/:slug,categories,home}` for both.
- **TNSF membership** (`/membership/`, the page on its own and the link to put in the menu; the same screen is My
  account → Membership, `/my-account/membership/`): the old portal's membership form
  (`wepapp` `membershipForm.tsx`) in six steps with Next / Previous, bilingual labels, and at the end "Willing to join
  as a TNSF member" and "I accept the terms and conditions" (both required). Signed out, the page shows Login and
  Register with **Join TNSF as a member** already ticked: registering then sends the membership too (one request; if
  the membership details are wrong or the mobile number is taken, no account is made). `/membership/` signed out
  sends the visitor to `/my-account/?next=membership` (Login, and Register with the option ticked); after logging in
  or registering they are taken back to `/membership/`. The ordinary register form (`/my-account/`) has the same
  option, unticked. A member who has already sent the form sees it filled in and may correct it until TNSF activates
  the membership; after that it is shown read-only. Saved in the old portal's `membership` collection (so the admin
  dashboard counts it) with the customer's `userId` (one membership per customer, one per mobile number), tenant
  `T001`, a membership number made from the district code and a running number (as the old portal did), `status: NEW`,
  `isActive: false` and `paymentStatus: Pending`. The ₹30 fee is **not** collected yet. API: `GET
  /api/shop/membership/options` (districts and choices, public), `GET` / `PUT /api/shop/account/membership`, and
  `membership` in `POST /api/shop/account/register`.
- Saved addresses: checkout starts from the saved billing address. Downloads always shows WooCommerce's empty state (no
  product is downloadable). the hearts on product cards (`woosw-btn`) save products
  to a wishlist (`_hooks/useWishlist.ts`): kept in the browser for visitors, like WPC Smart Wishlist, and on the account once
  signed in (`/api/shop/account/wishlist`, shared with the app; the browser list is added on sign-in and cleared on
  sign-out). The cart works the same way (`_hooks/useCart.ts`, `/api/shop/account/cart`: add, set quantity, remove,
  empty; prices from the database); the header heart
  shows the count and `/wishlist/` lists them in YITH's table. That route replaces the imported page, which only holds
  the `[yith_wcwl_wishlist]` shortcode.
- **Customers are users.** They live in the `user` collection next to staff, with `isCustomer: true` and the **`CUSTOMER`
  role** (a `userRole` with no access rights, so every staff permission check refuses them). The customer fields (WordPress
  id, user name, display name, billing address, cart, wishlist, password hash, reset key) are on the user (shipping
  addresses are in `userAddress`, below);
  staff-only rules (strong `password`, required first name, fixed e-mail) do not apply to them. Shop sign-in and every
  customer request require an active user with the `CUSTOMER` role; staff sign-in, forgot-password and set-password ignore
  customers. One e-mail address is one user (compared ignoring case), so a customer cannot register with a staff address.
- **Shipping addresses** are kept in `userAddress`, **several per customer**, one of them the default (`isDefault`); the
  billing address stays a single address on the user. My account → Addresses lists them with Edit, Delete and Make
  default (`/my-account/edit-address/shipping/` adds one, `/my-account/edit-address/shipping/<id>/` edits one), and
  checkout offers "Ship to": a saved address (the default preselected), the billing address or a new one. A deleted
  address is only hidden (`isDeleted`). API: `GET`/`POST /api/shop/account/addresses`, `PUT`/`DELETE
  /api/shop/account/addresses/:id` (only the customer's own; up to 20). Every address call, and `PUT
  /api/shop/account/address/billing`, answers both kinds: `{ billing, shipping: [...] }`. My account → Orders (and
  `GET /api/shop/account/orders`) also answers each order's `shipping` copy and `shippingAddressId`.
- Orders point at their shipping address by **`shippingAddressId`** and keep a copy of it in `shipping`, so editing or
  deleting an address never changes an old order. For a signed-in customer every order is linked: a typed address or
  the billing address is saved to their addresses once (the same place is not saved twice). Guest orders have none.
- Orders point at their customer by **`userId`** (the user's `_id`); guest orders and orders of accounts deleted on the old
  site have none and keep the buyer's e-mail. My account → Orders lists orders with the customer's `userId` or e-mail.
- Customers have their **own** HttpOnly cookie and token audience, so a staff session is never a customer session and the
  other way round.
- The migrated customers sign in with their **existing WordPress password**: `src/app/api/utils/wpPassword.ts` checks the
  old phpass (`$P$`) and WordPress 6.8 (`$wp$2y$`) hashes. On the first successful sign-in the password is re-hashed with
  bcrypt and the old hash is deleted.
- **"Lost your password?"** e-mails a single-use link (`customer-reset-password.html`, valid 24 hours) to
  `/my-account/lost-password/?key=…&id=…`. Only a SHA-256 of the key is stored; the reply is the same whether or not an
  account matched; staff accounts never get one; requests are rate-limited. Setting the new password signs out the
  account's other sessions. It is also how imported customers without a password set one. The link's address comes from
  `NEXT_PUBLIC_SITE_URL`, and mail needs `EMAIL_USER` / `EMAIL_PASS` (without them the send is skipped and logged).
- **Order e-mails**: when an order becomes paid (browser callback or Razorpay webhook, whichever is first; the status
  change is atomic, so they are sent once) the customer gets "Your TNSF order has been received!" and the shop gets
  "[TNSF]: New order #…" (`order-received.html`), sent to `ORDER_NOTIFY_EMAIL`, else `CONTACT_NOTIFY_EMAIL`, else `EMAIL_USER`.

## Website content and migration from WordPress

Inputs stay outside git (`/storage/` and `/migration/private/` are ignored). Defaults assume the dump and the old site
folder sit next to this project (`../tnsfco_demo (4).sql`, `../wp-admin/wp-content/uploads`); override with `WP_DUMP` and
`WP_UPLOADS_DIR`.

| Step | Command | Result |
|---|---|---|
| Re-export | `npm run crawl` | re-exports the public WordPress content into `migration/crawl/` |
| Media | `npm run migrate:media [-- --dry-run]` | copies images and PDFs into `storage/uploads` (served at `/uploads/...`) |
| Content | `npm run import:site` | pages, posts, products, categories; media links become `/uploads/...` |
| Theme | `npm run build:theme` | rebuilds `public/theme/` (the Groser theme's CSS, icon fonts, League Spartan, the live Customizer CSS) |
| Page styles | `npm run fetch:elementor-css` | captures each Elementor page's CSS from the live site (then `npm run build:theme`) |
| Shop updates | `npm run sync:products [-- --dry-run] [-- --hide-missing]` | brings products up to date with the live shop (public Store API, read-only): adds new products with their pictures, refreshes prices, sale prices, stock and option prices, adds new categories and missing category links. Never touches pages, editor content, customers or orders. Run it whenever products or offers change on the live site |
| Simple pages | `npm run pages:simplify [-- --dry-run]` | converts every section page that can be one into a simple page (title, subtitle, content), as the editor's **Convert to a simple page** does. The home page and pages with the banner slider, product sliders / category lists or the contact form keep their sections. Writes a backup of the pages it converts to `storage/backups/pages-before-simplify-<time>.json` first; each page's History also keeps its sections version |
| Catalogue and layouts | `npm run import:catalog` | product categories and each page's Elementor layout JSON (run after `import:site`) |
| Customers, orders, forms | `npm run import:wp [-- --dry-run]` | customers as users with the `CUSTOMER` role (`user`, `userRole`), `site_orders` linked by `userId`, `contact_messages`; prints a reconciliation report. Adds only what is missing, so re-running never overwrites a customer's new password, addresses, cart or wishlist. Carries over customers from the old `site_customers` collection (same `_id`, newer data wins) and re-links orders saved with `customerWpId`. Old-site staff accounts come in switched off; a customer with a staff member's e-mail is skipped |
| Banner slides | `npm run gen:hero` | regenerates the default home banner design data |
| Verify links | `npm run check:media` | every `/uploads/...` link stored in the database points at a real file |

All imports are idempotent (upserts by WordPress id). Media is local for now. To move it to a storage account: upload
`storage/uploads`, set `MEDIA_BASE_URL`, done: the `/uploads` route redirects there and no stored link changes.

## API reference (Swagger)

`/docs` (e.g. http://localhost:3000/docs) shows Swagger UI for **every** endpoint (signed-in admins only: sign in at `/admin/` first; others get a
sign-in page, and `/api/openapi.json` answers 401/403): the mobile app, shop and checkout, the
website editor (admin), the admin and customer sign-in, and the Razorpay webhook. It reads `/api/openapi.json` (OpenAPI 3,
written in `src/app/api/utils/openApi.ts`; `/docs` is a rewrite in `next.config.mjs` to `/api/docs`). "Try it out" works
like the app: it sends `X-TNSF-Client: mobile`, no cookies, and the token pasted in Authorize. Document every new route
there: `tests/api/apiDocs.test.js` fails when a route or method is missing or the spec names one that does not exist.

## Mobile app API

The React Native app (customers and admins) uses this API; the full guide for the app developer is
[`docs/mobile-api.md`](docs/mobile-api.md).

- App requests send `X-TNSF-Client: mobile` and, when signed in, `Authorization: Bearer <token>`. They are authenticated
  by the token only, never by cookies, so they skip the website's same-origin / CSRF check (a page on another site cannot
  send either header without a CORS preflight, which the API never grants). Browser requests are unchanged: cookies only.
- Every app call carries a bearer token: the app token (`MOBILE_APP_TOKEN`) before sign-in, the sign-in token after.
  `handleErrors` refuses an app call without one of them (`api/middleware/appAccess.ts`) before the route runs; website
  calls (cookies + CSRF header) and the API reference are not affected.
- Customers sign in through the website's `POST /api/shop/account/login` and `register`: an app request gets a bearer token
  in the answer and no cookie, a browser gets only the HttpOnly cookie.
- App-only routes under `/api/mobile/v1/`: `auth/staff/login` (answers a token instead of a cookie) and `me`. Everything
  else (catalogue, account, orders, addresses, cart, wishlist, checkout, reviews, contact, and the editor's `/api/cms/*`) is the
  same endpoint the website uses.
- Customer and staff tokens have different audiences, so neither works in place of the other. A password change revokes
  older tokens; `PUT /api/shop/account/me` answers the new token to the app.

## Deliberate differences from the live site

Requested on purpose; everything else copies the live site.

- Shipping addresses: a customer keeps several (the live WooCommerce site allows one). My account → Addresses shows the
  billing address and a list of shipping addresses with Edit, Delete and Make default, and checkout has a "Ship to" choice
  of the saved addresses, the billing address or a new one (guests keep WooCommerce's "Ship to a different address?").

- Home page: a small gap (40px, 24px on phones) between the hero banner and the Best Selling section.

- Home page product rows: Best Selling and Best Books both auto-play (one card or column every 3 seconds, paused while
  hovered or focused, still for reduced motion) and show previous / next arrows while the section is hovered or
  keyboard-focused (touch screens swipe). Best Books keeps its two rows and slides them together, so it loads twice the
  page's product count (16).

- Best Selling and Best Books cards are all the same size and shorter: a 200 px picture box with the cover fitted
  inside, the category on one line, the title on two (the full title shows on hover), and no empty stock-bar space under
  the price (`scripts/theme/app-styles.css`).
- New product reviews wait for an editor's approval before they are shown.
- Simple pages (edited with the page form) can show a subtitle under the title bar, and their content is one column
  (no Elementor sections). Pages converted with **Convert to a simple page** look plainer than the live page.
- Home page carousels: editors can make them still, and change their colour, product count, cards per screen size and
  card size. Left alone, they look as on the live site.
- Product cards mark a product already in the cart (basket) or the wishlist (heart): the button stays visible and filled
  in the theme colour. Both toggle: a second click removes the product from the cart or the wishlist. Quantities are
  changed on the product page or the cart page (products with options open the product page).
- The product page has the same wishlist heart beside "Add to cart" (toggle, filled when saved).
- My account has a Membership tab (`/my-account/membership/`), and the register form a "Join TNSF as a member" option
  that shows the membership form (see "TNSF membership").
- On the product page the Reviews tab shows the reviews on the left and the review form on the right (stacked on phones).
- The product-card hearts save a wishlist (the live hearts belong to a wishlist plugin whose page shows a different one).

## Still to do

- Compare each public page with the live site one last time and fix any difference.
- An orders screen in the admin, if wanted.
- Move `storage/uploads` to the storage account, then remove `storage/`.
- Hosting and domain switch.
- When the old WordPress site is switched off: remove `migration/` and the one-off import and crawl scripts.
