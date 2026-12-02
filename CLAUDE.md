# CLAUDE.md: TNSF website

One Next.js 16 app (App Router, TypeScript strict, React 19, MongoDB/Mongoose) with **three areas and nothing else**:
the public **site**, the **admin** (sign-in and the website editor) and the **API** they need. The structure copies the
`propertepost` project: **route → middleware → service → model**, with no separate server. Read `README.md` for
background; this file is the rulebook. **Follow it strictly for every feature.**

## Standing requirements (every feature must respect these)

1. **The public site matches the live site exactly**: layout, theme, fonts, icons, buttons and links. Never restyle or
   "improve" a public page; compare with the live site before and after. Anything editors may change lives in MongoDB
   and is edited in the admin, never hard-coded.
   Changes the user asked for on purpose are listed in README "Deliberate differences from the live site"; keep them,
   and add any new one there.
2. **The admin is the website editor and the dashboard, nothing else**: sign-in, and controls to add, edit, publish and delete pages and
   sections, the media library, the banner, menu, footer and notice, the pop-up announcements, the shop's products and product categories, and product-review approval; the signed-in person's own Profile (details, picture, change password);
   plus the dashboard (charts over the old portal's subscriptions, Thulir members and memberships, see README "Admin dashboard")
   and the old portal's side-menu entries (Admin: districts, users; Subscriptions: subscriptions, memberships, Thulir),
   which are placeholder pages until each is rebuilt on request (Users List and District List are rebuilt: README "Users list", "District list"). Everything is under `/admin`.
3. **The old portal is out of scope.** `tnsf_webapi` and `tnsf_webapp` (members, subscriptions, users and roles, states
   and districts, products, Thulir, a shop-orders screen) were removed on purpose and are to be dealt with
   separately later. Do not rebuild, restore or reference them unless the user asks. The dashboard is the exception: it was rebuilt
   on request (`/admin/website/dashboard`, `/api/dashboard`) and reads the old portal's collections. A full copy from just before the
   removal is `D:\Projects\TNSF\tnsf_next_before_portal_removal.tgz`; the originals are the sibling folders `tnsf_webapi`
   and `tnsf_webapp`.
4. **One API, under `/api`**, for the site, the editor and the React Native mobile app (customers and admins; guide in
   `docs/mobile-api.md`). No second server, no logic in the browser or the app that belongs in a service. App requests
   use a bearer token, never cookies (`isAppRequest` in `lib/csrf.ts`); keep endpoints usable both ways.
5. **Only valid files stay.** Nothing unused is kept: no orphan file, export, constant, asset, script or dependency. Removing
   a feature removes its tests, constants, fixtures and packages in the same change.

## Commands

| Task | Command |
|------|---------|
| Dev server | `npm run dev` (site `/`, editor `/admin/`, API `/api/...`) |
| Type check | `npm run typecheck` |
| Unit tests | `npm test` |
| API tests (Jest, in-process, in-memory Mongo) | `npm run test:api` (one file: `npx jest --config jest.config.cjs tests/api/<file>`) |
| End-to-end (real HTTP) | `npm run test:e2e` |
| Production build | `npm run build` |
| First-run data / extra editor | `npm run seed` / `npm run create:admin -- <email> <password> [first] [last]` |

A change is **done** only when `typecheck`, `npm test`, `npm run test:api` and `npm run build` all pass.

## Where code goes

Each area keeps all of its code inside its own folder, so an area can be read, changed or deleted on its own. Only
genuinely shared code lives outside them.

```
src/
├── proxy.ts                       Next.js entry file: CSRF + same-origin check for /api writes
├── app/
│   ├── (site)/                    SITE: public pages, Server Components that call services directly
│   │   ├── _components/           layout (header, footer), shop, elementor renderer, ClientHttp, ...
│   │   ├── _hooks/  _lib/         useCart, thumbnails, price formatting, site URL: used by the site only
│   │   ├── uploads/               serves /uploads/... (media files)
│   │   ├── robots.txt/  sitemap.ts  globals.css
│   │   └── <pages>/               cart, checkout, shop, product, my-account, [...slug] (editor-made pages)
│   ├── admin/                     ADMIN: sign-in and the website editor, all under /admin
│   │   ├── (auth)/                sign-in, forgot password, set password
│   │   ├── website/               page files only: each renders a component from _components
│   │   ├── _components/           auth/, dashboard/ (charts, record lists), districts/ (district list, add district), portal/ (placeholder pages), profile/ (profile, change password), users/ (users list, add user), website/ (page editor, pages, media, banner / menu / footer settings), AdminProviders
│   │   └── _hooks/  _lib/         useAdminList, useDebouncedValue; apiClient (api()), queryClient
│   └── api/                       API: route.ts files are THIN handlers only
│       ├── account/  cms/  dashboard/  users/  districts/  shop/  payments/  contact/  mobile/   the only route groups: sign-in and profile,
│       │                                     editor, dashboard, staff users, districts, shop, webhook, contact form, mobile app (v1: staff token sign-in, me)
│       ├── docs/  openapi.json/   API reference for signed-in site editors: Swagger UI (/docs) and the spec (utils/openApi.ts)
│       ├── middleware/            auth.ts (authenticate, authorizeRoles), errorHandler.ts (handleErrors, ApiError)
│       ├── services/              ALL business rules, scoping, validation, orchestration
│       ├── models/                Mongoose schemas
│       ├── repositories/          staff sign-in queries (users and roles); do not add files here. Customers are users too
│       │                          (`isCustomer`, CUSTOMER role): staff queries must exclude them
│       ├── templates/             e-mail templates (Handlebars)
│       └── utils/                 const, helpers, jwt, cleaners
├── lib/  utils/  types/           SHARED by more than one area (csrf, session config, mongoose, storage, site settings, ...)
scripts/  tests/api (Jest)  tests/e2e  tests/*.test.mjs (node --test)
```

Rules for the three areas:
- A file used by **one** area lives in that area (`_components`, `_hooks`, `_lib` are private folders: Next never routes
  them). It moves to `src/lib`, `src/utils` or `src/types` only when a second area really needs it.
- **No top-level `src/components` or `src/hooks`.** Admin code never goes outside `src/app/admin`; site code never outside
  `src/app/(site)`.
- Areas do not import each other's private folders. The site and the admin call the API (the site may call services
  directly); neither imports from the other.

Dependency direction is one way: `route → middleware → service → model` (and `utils`). Never import a route from a
service, a component from the API, or the site from the admin (or the reverse).

## Building a feature: the order

1. **Restate** the request as a short checklist of behaviours (including permissions, empty and error states). Ask only
   if the answer would change the design; otherwise choose the conventional default and say so.
2. **Model** (if new data): `src/app/api/models/<Name>.ts`, default-export the Mongoose model, indexes declared, no
   business logic.
3. **Service**: `src/app/api/services/<name>Service.ts`. A class of static methods. It calls `dbConnect()`, validates and
   cleans input, enforces who may do it, throws `ApiError(message, status)`, and returns plain objects (`.lean()`, `id`
   instead of `_id`).
4. **Route**: one file per action, nothing but wiring (see the template below).
5. **UI**: public pages as Server Components calling the service; editor screens as client components under
   `src/app/admin/_components/website/...` with a page file in `src/app/admin/website/...` that only renders the component.
6. **Tests** in `tests/api/<name>.test.js` (see Testing).
7. **Docs**: add the endpoint to `src/app/api/utils/openApi.ts` (Swagger at `/docs`); update `README.md` (what it does, the endpoints, any new env or script).
8. **Verify** with the four commands above, and for UI work look at it in a browser.

### Route template (new code)

```ts
import { NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { requireSiteEditor } from "../../middleware/siteEditor";
import { ThingService } from "../../services/thingService";
import { parseRequestBody, successResponse } from "../../utils/helpers";

/** PATCH /api/cms/things/:id — one sentence on what it does and who may call it. */
export const PATCH = handleErrors(async (request: NextRequest, ctx: { params: Promise<{ id: string }> }) => {
  const editor = await requireSiteEditor(request);                  // who may call it first
  const { id } = await ctx.params;
  const body = (await parseRequestBody(request)) ?? {};
  return successResponse(await ThingService.update(editor, id, body), "Thing updated");
});
```

- Every handler is wrapped in `handleErrors`; every protected one starts with its permission check:
  `requireSiteEditor` for the editor, or `authenticate(request, CONSTANT.<X>_ACCESS)` (+ `authorizeRoles`) otherwise.
- Endpoints answer `{ success, message, data }` (`successResponse`); errors are `{ success:false, statusCode, errorMessage,
  error }` automatically. The sign-in routes keep their original `resultObject` shape.
- Methods: `GET` reads, `POST` creates, `PUT`/`PATCH` updates, `DELETE` removes. Reads never change data.
- The Razorpay webhook is the only CSRF-exempt route and verifies a signature.

## Security rules (non-negotiable)

- Permissions are checked **server-side on every request** from the database (`authenticate`); never trust the token,
  a client flag or a hidden button. Hiding a button is cosmetics, not security.
- Validate **type, length and allowed values** of every input on the server. Cap list sizes and page sizes. Never build a
  `RegExp` or Mongo query from raw user text: escape it, or compare plain strings. Never spread `req.body` into a model.
- Rich text and HTML are cleaned (`utils/cleanContent.ts`) on write and again on render. Links allow only `/`, `http(s)`,
  `mailto:`, `tel:`, `#`. Uploads are checked by file signature and size.
- Secrets only in `.env` / environment. **Never read, print or commit `.env`.** All settings live only in `.env`; there is
  no `.env.example`. A new setting is documented in the README settings table, and added to `.env` only when the user
  asks (append the one line, never read the rest). No keys, passwords or personal data
  in code, tests, logs, screenshots or URLs. Test accounts use obviously fake data.
- Client calls to `/api` go through the installed fetch (`ClientHttp` / `lib/clientHttp.ts`) so the CSRF header is
  added. Do not add `Authorization` tokens in browser storage: bearer tokens are for the mobile app only.
- The CSRF exemption is only for app requests (`X-TNSF-Client: mobile` or a bearer token), which are authenticated by the
  token alone: the app token (`MOBILE_APP_TOKEN`) before sign-in, a sign-in token after (`middleware/appAccess.ts`, run by
  `handleErrors`, so every route gets it). Never let such a request fall back to cookies, and never add CORS headers that would let a web page send
  those headers.
- Error messages shown to people are calm and say how to recover; they never leak stack traces, queries or internals.

## Frontend standards

- **Public site:** reproduce the live site exactly (theme CSS from `public/theme`, WooCommerce/Elementor markup). Use
  Server Components and call services directly; use `"use client"` only where state or events are needed. Page content
  that editors change comes from MongoDB, never hard-coded.
- **Admin screens:** antd 5.29 (React 19 patch loaded by `AdminProviders`). Wrap a section in a shell (`AdminShell`),
  which uses `AdminProviders` (CSRF-aware fetch, query cache, antd theme). Use the current antd 5.29 props, not deprecated
  ones: `destroyOnHidden` (not `destroyOnClose`), `styles={{ label: {} }}` (not `labelStyle`), `popupRender` (not
  `dropdownRender`), and a `rowKey` that does not use the row index (give rows a `key`). The browser console must be free
  of antd warnings.
- **State: no Redux, no sagas.** *Server data* is TanStack Query: reads are `useQuery` (paged lists use
  `useAdminList(resource, path, filters)`), writes are `useMutation` that **invalidate** the affected key. Query keys start
  with the area (`"admin"`, `"cms"`). Calls go through `api()` from `@/app/admin/_lib/apiClient` (it throws `ApiFailure`
  carrying the server's message). State used by one component stays in `useState`. Mutation callbacks use a block body
  (`onError: (e) => { message.error(e.message); }`): returning antd's toast makes the mutation wait for it to close. Never
  fetch in `useEffect` + `useState`; debounce search input with `useDebouncedValue`; handle `isPending`, `error` (with a
  retry) and empty states from the query.
- **A form in a drawer or modal** is its own component that calls `Form.useForm()` itself (mounted fresh for every opening),
  and its submit button outside the form uses `htmlType="submit" form="<form id>"`. A form object shared with the parent keeps
  earlier typing and ignores freshly loaded data. Edit forms start only from freshly fetched data, never a cached copy.
- **Every form/action** has: visible labels, validation messages that say how to fix it, a disabled/loading button while
  saving, confirmation for destructive or irreversible actions (name what will happen), and a success message.
- Layout works from 375px to desktop with no page-level horizontal scroll; tables scroll inside their own container.
- Accessible by default: real buttons and links, `aria-label` on icon-only buttons, visible focus, no colour-only meaning.
- Admin buttons use verb-first labels ("Publish", "Save changes"), not "OK" / "Submit".

## Coding standards

- TypeScript `strict`. No `any` in new code; where an existing shape forces it, keep the existing
  `/* eslint-disable @typescript-eslint/no-explicit-any */` file header and keep `any` out of exported signatures.
- Import with the `@/` alias for anything outside the current folder; relative imports only within a folder. Keep
  imports at the top, no unused imports or variables, no dead code, no commented-out code, no `console.log` (use the
  existing logger in the API).
- Names: files `PascalCase.tsx` for components and models, `camelCase.ts` for services/utils (`thingService.ts`); routes
  are `route.ts` in a folder named for the action (kebab-case for new groups). Constants `UPPER_SNAKE_CASE`. Booleans read
  as `isX` / `canX`.
- Small functions with one job; business rules in services, never in routes or components. Reuse helpers in `utils/` and
  `lib/` before writing a new one.
- Comments explain **why** (a rule, a constraint, a trap), not what. Public functions get a one-line doc comment.
- Do not add a dependency without a clear need; prefer what is installed (antd, jose, joi, mongoose, @tanstack/react-query).
- Dates are stored as `Date` (UTC) and shown in `en-IN` format. Money is stored in minor units (paise).

## Testing

- Every new or changed endpoint gets Jest tests in `tests/api/<feature>.test.js` that call the real handlers through
  `tests/api/helpers/request.js`. Cover: signed-out (401), wrong role/permission (403), happy path, validation errors
  (400), not found (404), and any security rule you relied on (escaping, size caps).
- Tests must **assert something real**. A test that returns early when data is missing is a bug: create its own data
  (the seeded data is only the tenant, the roles and the staff users in `tests/api/data.js`).
- Pure helpers get `node --test` unit tests in `tests/*.test.mjs`.
- Run the whole suite before finishing, not just the new file.

## Files and hygiene

- Do not leave scratch files, screenshots, logs or experiments in the repository. Temporary work goes outside the
  project. Generated files (`.next`, `tsconfig.tsbuildinfo`, `next-env.d.ts`) are never edited or committed.
- Before finishing, check that nothing you added is unused (no orphan file, export, constant, asset, dependency or script).
- Moving or renaming a file means updating every import, the README structure section, and re-running all checks.
- Never delete data or files you did not create without checking what they are first and saying so.

## Windows / tooling notes

- Shell is Git Bash or PowerShell on Windows. Use the Write tool for files containing quotes, backslashes or regexes
  rather than shell heredocs with interpolation.
- `next start` indexes `public/` at start: restart it after `npm run build:theme`.
- If a `next dev` is running, `.next/dev/types/*` can be half-written and break `tsc`: delete only those generated
  files and retry. A running dev server can also lock folders on Windows.
- Use a fresh port for each throwaway demo server; never kill node processes by name.

## Agents and commands

- `.claude/agents/feature-developer.md`: implements a feature end to end under these rules.
- `.claude/agents/architecture-reviewer.md`: read-only review of a change against these rules.
- `.claude/commands/feature.md`: `/feature <what you want>` runs the strict feature workflow.
