import type { NextRequest } from "next/server";
import { CSRF_COOKIE } from "@/lib/authConfig";
import { handleErrors } from "../middleware/errorHandler";
import { requireSiteEditor } from "../middleware/siteEditor";

// Swagger UI from the CDN, pinned to one version: no dependency for a page only developers open.
const UI = "https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14";

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>TNSF API</title>
<link rel="stylesheet" href="${UI}/swagger-ui.css">
<style>
body{margin:0;background:#fff;font-family:sans-serif}
.platform{position:sticky;top:0;z-index:10;display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center;padding:12px 20px;background:#1b1b1b;color:#fff;font-size:14px}
.platform fieldset{display:flex;gap:16px;border:0;margin:0;padding:0}
.platform legend{float:left;margin-right:12px;font-weight:700}
.platform label{display:flex;gap:6px;align-items:center;cursor:pointer}
.platform input:focus-visible{outline:2px solid #ffb400;outline-offset:2px}
.platform p{margin:0;color:#ccc}
</style>
</head>
<body>
<form class="platform" aria-label="Try it out as">
  <fieldset>
    <legend>Try it out as</legend>
    <label><input type="radio" name="platform" value="app" checked> Mobile app</label>
    <label><input type="radio" name="platform" value="web"> Website</label>
  </fieldset>
  <p id="platform-hint"></p>
</form>
<div id="swagger"></div>
<script src="${UI}/swagger-ui-bundle.js"></script>
<script>
(function () {
  var HINTS = {
    app: "Sends X-TNSF-Client: mobile and the bearer token from Authorize; no cookies.",
    web: "Sends this browser's cookies and the CSRF header, like the website; no app header and no bearer token. Sign in with a login endpoint first."
  };
  var platform = "app";
  try { platform = localStorage.getItem("tnsf-docs-platform") === "web" ? "web" : "app"; } catch (e) {}
  var hint = document.getElementById("platform-hint");
  function show() {
    document.querySelector('input[value="' + platform + '"]').checked = true;
    hint.textContent = HINTS[platform];
  }
  document.querySelectorAll('input[name="platform"]').forEach(function (r) {
    r.addEventListener("change", function () {
      platform = r.value;
      try { localStorage.setItem("tnsf-docs-platform", platform); } catch (e) {}
      show();
    });
  });
  show();

  function csrfToken() {
    var m = document.cookie.match(/(?:^|; )${CSRF_COOKIE}=([^;]*)/);
    return m ? decodeURIComponent(m[1]) : "";
  }

  SwaggerUIBundle({
    url: "/api/openapi.json",
    dom_id: "#swagger",
    persistAuthorization: false,
    requestInterceptor: function (req) {
      // The spec itself is for signed-in admins: always fetched with this browser's admin cookie.
      if (req.url.indexOf("/api/openapi.json") !== -1) { req.credentials = "same-origin"; return req; }
      if (platform === "app") {
        // Like the app: marked, token only, never cookies.
        req.headers["X-TNSF-Client"] = "mobile";
        req.credentials = "omit";
      } else {
        // Like the website: cookies plus the CSRF header, never the app header or a bearer token.
        delete req.headers["X-TNSF-Client"];
        delete req.headers.Authorization;
        req.headers["X-CSRF-Token"] = csrfToken();
        req.credentials = "same-origin";
      }
      return req;
    }
  });
})();
</script>
</body>
</html>`;

const SIGN_IN_PAGE = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>TNSF API</title>
<style>body{margin:0;background:#fff;font-family:sans-serif;color:#222}main{max-width:520px;margin:12vh auto;padding:0 16px}a{color:#0b5cad}</style></head>
<body><main><h1>TNSF API reference</h1><p>The API reference is for the website's administrators. <a href="/admin/">Sign in to the admin</a>, then open <a href="/docs">/docs</a> again.</p></main></body>
</html>`;

const html = (body: string, status = 200) => new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });

/**
 * GET /docs (rewritten to /api/docs) — signed-in admin (site editor) only: Swagger UI for the whole API (reads
 * /api/openapi.json), tried as the app or the website. Anyone else gets a page asking them to sign in to the admin.
 */
export const GET = handleErrors(async (request: NextRequest) => {
  try {
    await requireSiteEditor(request);
  } catch {
    return html(SIGN_IN_PAGE, 401);
  }
  return html(PAGE);
});
