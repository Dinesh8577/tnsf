# TNSF API for the mobile app

The React Native app uses the same API as the website: `https://<site>/api/...`. The app has no server of its own.
Customers and staff (admins) both sign in with a **bearer token**.

**Interactive reference:** sign in to the admin (`https://<site>/admin/`), then open `https://<site>/docs` (Swagger UI) to read every endpoint (app, shop and admin) and try it; the
OpenAPI 3 file at `/api/openapi.json` can generate a typed client (for example with `openapi-typescript`).

## Rules for every request

| | |
|---|---|
| Header on **every** request | `X-TNSF-Client: mobile` |
| Token on **every** request | `Authorization: Bearer <token>`: the **app token** while nobody is signed in, the sign-in token after |
| Body | JSON (`Content-Type: application/json`), except media uploads (multipart) |
| Cookies | Not used. Do not send or keep cookies; the app is identified by the token only. |
| Answer | `{ "success": true, "message": "...", "data": { ... } }` |
| Error | `{ "success": false, "statusCode": 400, "errorMessage": "Calm message to show the user" }` |
| Money | Integer **paise** (`6000` = ₹60.00) |
| Pictures and links | Absolute URLs, ready to load |

The app token is the server's `MOBILE_APP_TOKEN` setting, built into the app (keep it out of the source repository; use
the build's secret configuration). Catalogue, home, sign-in, register, lost password, reviews, contact and checkout all
work with it; account, cart, wishlist, orders and admin calls need the sign-in token. A call with no token, a wrong one
or an expired sign-in token gets `401`. Changing `MOBILE_APP_TOKEN` locks out app builds that carry the old one.

Status codes: `400` fix the input (show `errorMessage`), `401` sign in again (token missing, expired or revoked),
`403` not allowed for this user, `404` not found, `409` conflict (already exists), `429` too many attempts (wait).

Keep the token in secure storage (`react-native-keychain` or `expo-secure-store`), never in AsyncStorage. To sign out,
delete it. A customer token lasts 14 days; a staff token as long as the site's staff session (`JWT_LIFETIME`, 1 day by
default). When a signed-in call answers `401`, delete the sign-in token, go back to the app token and show the sign-in screen.

## Sign in

| Method and path | Body | Answer `data` |
|---|---|---|
| `POST /api/shop/account/login` | `{ username, password }` (username or e-mail) | `{ token, tokenType, expiresIn, customer }` |
| `POST /api/shop/account/register` | `{ email, username?, password, membership? }` (8+ characters) | same, status 201. `membership` (the membership form, see below) also makes the new customer a TNSF member; if it is wrong, no account is made |
| `POST /api/mobile/v1/auth/staff/login` | `{ email, password }` | `{ token, tokenType, expiresIn, user: { role, access, ... }, canEditSite }` |
| `GET /api/mobile/v1/me` | | `{ type: "customer", customer }` or `{ type: "staff", user, canEditSite }` |

Customers sign in with the same endpoints as the website: with the `X-TNSF-Client: mobile` header they answer the token
(and set no cookie); without it they set the website's cookie instead.

Customers and staff are both **users**: a customer is a user with the `CUSTOMER` role. The two sign-ins stay apart: the
customer sign-in refuses a staff member's e-mail and the staff sign-in refuses a customer's (both `401`), so show a
"Customer" / "Staff" choice on the sign-in screen. One e-mail address is one user, so registering with an address
already used by a customer or a staff member answers `409`. `customer.id` is the customer's user id.

Use `GET /me` at app start to decide which screens to show. Show the admin screens only when `canEditSite` is true;
the server checks the permission again on every admin call, so hiding a screen is only for convenience.

## Catalogue and home (no sign-in needed; the same endpoints as the website)

| Method and path | Answer `data` |
|---|---|
| `GET /api/shop/home` | `{ heroSlides: [{ image, label, quote }], notice, announcements: [{ layout, title, message, image, linkLabel, linkHref }], announcement: <the first> \| null }` |
| `GET /api/shop/categories` | `[{ slug, name, parent, count }]` |
| `GET /api/shop/products?q=&category=&sort=&page=&perPage=&minPrice=&maxPrice=` | `{ items: [product summary], total, page, perPage, pages, priceRange }` |
| `GET /api/shop/products/:slug` | product summary + `{ sku, images, descriptionHtml, attributes, variations, reviews, rating }` |

`sort`: `menu_order` (default), `date`, `price`, `price-desc`. `perPage` up to 50 (default 12). `minPrice` / `maxPrice`
in rupees. A product summary is `{ slug, name, type, hasOptions, price, regularPrice, onSale, discountPercent, inStock, image, categories, url }`.
When `onSale` is true, show `regularPrice` struck through before `price` and a `<discountPercent>%` badge (no minus sign), as the website does.
Show `announcements` (newest first, at most 10) in one pop-up on the home screen, with a "1 / 2" count and a Next button
(Close on the last one) when there are several (the website does the same on the first page of a visit). Each one's `layout` says
what to show: `image-text` (picture, then title, message and button), `image` (only the picture, which opens `linkHref`
when tapped; use `title` as its accessibility label) or `text` (title, message and button, no picture).

Products with options (`hasOptions: true`): the buyer picks one option per `attributes` entry; the matching
`variations` entry gives the price and stock. Its `attributes` map uses the attribute `name` and option `slug`.

## Customer (send the customer token)

| Method and path | Body | Notes |
|---|---|---|
| `GET /api/shop/account/me` | | `{ customer: { id, email, login, displayName, firstName, lastName, phone, billing } }` (shipping addresses: `GET /addresses`) |
| `PUT /api/shop/account/me` | `{ firstName, lastName, displayName, phone, email, currentPassword?, newPassword? }` | A password change answers a **new token**: replace the stored one. |
| `GET /api/shop/account/cart` | | `{ signedIn, items: [{ key, slug, variationId, variationLabel, name, image, price, qty, lineTotal, inStock }], count, subtotal }` |
| `POST /api/shop/account/cart` | `{ slug, variationId?, qty? }` adds; `{ items: [...] }` merges a device cart | answers the cart |
| `PUT /api/shop/account/cart` | `{ slug, variationId?, qty }` | sets the quantity (0 removes) |
| `DELETE /api/shop/account/cart/:slug?variationId=` | | removes one option, or the whole product |
| `DELETE /api/shop/account/cart` | | empties it (call after a paid order) |
| `GET /api/shop/account/wishlist` | | `{ signedIn, items: [product summary] }`: the same list the customer sees on the website |
| `POST /api/shop/account/wishlist` | `{ slug }` or `{ slugs: [...] }` (up to 100) | saves; answers the list |
| `DELETE /api/shop/account/wishlist/:slug` | | removes; answers the list |
| `POST /api/shop/account/logout` | | optional: the app signs out by deleting the token |
| `GET /api/shop/account/orders` | | `{ orders: [{ number, status, date, total, items: [{ name, quantity, total, options }], paymentMethod, shipping, shippingAddressId }] }`, newest first. `shipping` is where it shipped, as it was then; `shippingAddressId` the saved address (null for guest and older orders) |
| `GET /api/shop/account/addresses` | | **every address**: `{ billing, shipping: [{ id, firstName, lastName, company, address1, address2, city, state, postcode, country, isDefault }] }`, shipping default first |
| `PUT /api/shop/account/address/billing` | `{ firstName, lastName, company, address1, address2, city, state, postcode, phone, email }` | the one billing address; answers `{ customer, billing, shipping }`. `.../shipping` answers 400 |
| `POST /api/shop/account/addresses` | `{ type?, firstName, lastName, company, address1, address2, city, state, postcode, phone?, email?, isDefault? }` | `type`: `shipping` (default) adds a shipping address (up to 20; 409 beyond; the first is the default); `billing` replaces the billing address; `both` does both, e.g. for the very first address. `billing`/`both` need `phone`; `email` defaults to the account e-mail. Answers `{ billing, shipping }` |
| `PUT /api/shop/account/addresses/:id` | same as POST, without `type` | changes it (`isDefault: true` makes it the default); answers `{ billing, shipping }` |
| `DELETE /api/shop/account/addresses/:id` | | hides it (past orders keep their copy); if it was the default, the newest one left takes over; answers `{ billing, shipping }` |
| `POST /api/shop/account/lost-password` | `{ user_login }` | e-mails a reset link (opens the website) |
| `GET /api/shop/membership/options` | | no sign-in needed: `{ districts: [name], occupations, interests, participations }` (each choice `{ value, label }`) for the membership form |
| `GET /api/shop/account/membership` | | `{ membership }` (null when none): `{ id, uniqueId, mobileNumber, name, district, city, age, guardianName, occupation, workLocation, residentialAddress, state, pinCode, interestedArea, participation, isActive, paymentStatus, canEdit }`. Fill the form from it |
| `PUT /api/shop/account/membership` | `{ mobileNumber, name, district, city, age, guardianName?, occupation, workLocation, residentialAddress, state, pinCode, interestedArea?, participation?, willingToJoin: true, acceptTerms: true }` | 201 the first time, 200 when corrected; 409 once `canEdit` is false or when the mobile number is another member's |
| `POST /api/shop/reviews` | `{ product: slug, rating: 1-5, comment }` (+ `author`, `email` when not signed in) | waits for an admin's approval |
| `POST /api/contact` | `{ name, email, phone?, subject?, message }` | no sign-in needed |

**Addresses**: one billing address, and several shipping addresses (one is the default). Every address call answers
both, so after a change redraw the screen from its answer. Another customer's address id answers `404`. Shipping
addresses have no phone or e-mail; the country is always India (`IN`).

**Wishlist** is kept on the customer's account, so the website and the app show the same list. Before sign-in keep it on
the device, then send it once with `POST /api/shop/account/wishlist { slugs }` (the website does the same).
**Cart** works the same way: on the account once signed in (same cart on the website and in the app), on the device
before that (send it once with `POST /api/shop/account/cart { items }` after sign-in). Prices always come from the
server. Checkout still takes the items in its body; empty the cart with `DELETE /api/shop/account/cart` once paid.

**Checkout with Razorpay** (`react-native-razorpay`):
1. `POST /api/shop/checkout` with `{ items: [{ slug, variationId?, qty }], billing: { firstName, lastName, address1, city, state, postcode, phone, email }, note? }`
   and where to ship: `shippingAddressId` (one of the customer's saved addresses; preselect the `isDefault` one), or
   `shipping: { firstName, lastName, address1, city, state, postcode }` for a new address, or neither to ship to the billing
   address. A signed-in customer's new address is saved to their addresses (once), and the order links to it.
   Prices are always taken from the server. Answer: `{ orderNumber, razorpayOrderId, amount, currency, key }`.
2. Open Razorpay with `key`, `amount`, `currency` and `order_id: razorpayOrderId`.
3. On success, `POST /api/shop/checkout/verify` with `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }`.
   Answer: `{ orderNumber, status, total }`. If the app closes before this call, Razorpay's webhook still marks the
   order as paid.

## Admin (send the staff token; needs `canEditSite`)

The website editor's endpoints work unchanged with the staff token. The ones that suit a phone:

| Area | Endpoints |
|---|---|
| Reviews | `GET /api/cms/reviews?status=pending\|approved&page=`, `PATCH /api/cms/reviews/:id` `{ status: "approved" \| "pending" }`, `DELETE /api/cms/reviews/:id` |
| Announcements | `GET` / `POST /api/cms/announcements`, `GET` / `PUT` / `DELETE /api/cms/announcements/:id` |
| Banner, menu, footer, notice | `GET` / `PUT /api/cms/settings` |
| Pages | `GET /api/cms/pages?q=&status=&page=`, `GET` / `PUT` / `DELETE /api/cms/pages/:id` |
| Media | `GET /api/cms/media?q=`, `POST /api/cms/media` (multipart field `file`: JPG, PNG, GIF, WebP or PDF, up to 8 MB) |
| Products | `GET /api/cms/products?q=&category=&status=active\|hidden&page=`, `POST /api/cms/products`, `GET` / `PUT` / `DELETE /api/cms/products/:id`. Body: `{ name, categories: [slug], price, regularPrice?, slug?, sku?, images: [url], shortDescriptionHtml?, descriptionHtml?, inStock?, isActive? }`; **prices in rupees** here (stored and answered elsewhere in paise); at least one category |
| Product categories | `GET` / `POST /api/cms/categories` `{ name, slug?, parentSlug?, image? }`, `PUT` / `DELETE /api/cms/categories/:id` (only an empty category can be deleted: `409` while it has products or sub-categories) |

The full page layout editor is best left to the website on a large screen.
