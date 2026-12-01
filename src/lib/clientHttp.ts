"use client";

import { CSRF_COOKIE, CSRF_HEADER } from "@/lib/authConfig";
import { SAFE_METHODS } from "@/lib/csrf";

/**
 * One wrapper around window.fetch for all calls to this site's own /api:
 *  - state-changing requests carry the CSRF token (read from its cookie) in a header, automatically, so no call
 *    site has to remember;
 *  - a request rejected only because the CSRF cookie was missing is retried once with the fresh cookie;
 * Requests to other origins are never touched.
 */

function readCookie(name: string): string | undefined {
  const hit = document.cookie.split("; ").find((c) => c.startsWith(name + "="));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : undefined;
}

function sameOriginApiPath(url: string): string | null {
  try {
    const u = new URL(url, window.location.href);
    return u.origin === window.location.origin && u.pathname.startsWith("/api/") ? u.pathname : null;
  } catch {
    return null;
  }
}

export function installHttp() {
  if (typeof window === "undefined") return;
  const w = window as unknown as { __tnsfHttpInstalled?: boolean };
  if (w.__tnsfHttpInstalled) return;
  w.__tnsfHttpInstalled = true;

  const original = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const method = (init?.method ?? (typeof input === "object" && "method" in input ? input.method : "GET")).toUpperCase();
    const apiPath = sameOriginApiPath(url);
    if (!apiPath || SAFE_METHODS.has(method)) return original(input, init);

    const withToken = (token: string | undefined): RequestInit => {
      const headers = new Headers(init?.headers ?? (typeof input === "object" && "headers" in input ? input.headers : undefined));
      if (token) headers.set(CSRF_HEADER, token);
      return { ...init, headers };
    };

    let res = await original(input, withToken(readCookie(CSRF_COOKIE)));
    // The proxy flags a rejection caused only by a missing cookie; it has just set one, so try once more.
    if (res.status === 403 && res.headers.get("x-csrf-reject") && readCookie(CSRF_COOKIE)) {
      res = await original(input, withToken(readCookie(CSRF_COOKIE)));
    }
    return res;
  };
}

installHttp();
