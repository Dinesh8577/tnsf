/**
 * Browser calls to this app's own `/api`. The session is the HttpOnly cookie (sent automatically); the CSRF header is
 * added by the fetch installed in lib/clientHttp.ts. Use it as a TanStack Query `queryFn` / `mutationFn`.
 */
export class ApiFailure extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/** Calls the API and returns `data` (or the original endpoints' `resultObject`); throws an ApiFailure carrying the server's own message on a non-2xx answer. */
export async function api<T>(method: Method, url: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  const res = await fetch(url, {
    method,
    credentials: "same-origin",
    headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: body ? (isForm ? (body as FormData) : JSON.stringify(body)) : undefined,
    signal,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiFailure(json?.errorMessage || json?.error || "Something went wrong. Please try again.", res.status);
  return (json?.data ?? json?.resultObject) as T; // new endpoints answer `data`, the original ones `resultObject`
}
