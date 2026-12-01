/** Names and lifetimes shared by the API, the proxy and the browser code. Nothing secret lives here. */

/** HttpOnly cookie holding the signed session token. JavaScript can never read it. Names are deliberately meaningless. */
export const SESSION_COOKIE = "_t7a2c91e5d0";
/** Readable cookie holding the CSRF token; the browser echoes it back in CSRF_HEADER (double-submit). */
export const CSRF_COOKIE = "_k3f8b46a21";
export const CSRF_HEADER = "x-csrf-token";

export const SESSION_MAX_AGE_SEC = 7 * 24 * 60 * 60;

/** HttpOnly cookie of a website customer's session (separate from the staff session so neither can stand in for the other). */
export const CUSTOMER_COOKIE = "_c5e18d3a90";

