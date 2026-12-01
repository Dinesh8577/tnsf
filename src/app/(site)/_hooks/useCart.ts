"use client";
import { useEffect, useState } from "react";

export type CartLine = {
  key: string; // slug or slug#variationId
  slug: string;
  name: string;
  image?: string;
  price: number; // minor units
  qty: number;
  variationId?: number;
  variationLabel?: string;
};
type AccountLine = { key: string; slug: string; name: string; image: string; price: number; qty: number; variationId: number | null; variationLabel: string };
type CartAnswer = { signedIn: boolean; items: AccountLine[] };

// Visitors keep the cart in this browser. Signed-in customers keep it on their account (/api/shop/account/cart), shared
// with the mobile app; this browser copy then mirrors the account. Prices are always set again by the server at checkout.
const STORAGE_KEY = "tnsf-cart-v1";
const EVENT = "tnsf-cart-change";
const API = "/api/shop/account/cart";

let signedIn = false;
let syncing: Promise<void> | null = null;

export function readCart(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCart(lines: CartLine[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    /* storage unavailable (private mode): the cart works for this page view only */
  }
  window.dispatchEvent(new Event(EVENT));
}

const fromAccount = (l: AccountLine): CartLine => ({
  key: l.key, slug: l.slug, name: l.name, image: l.image || undefined, price: l.price, qty: l.qty,
  ...(l.variationId ? { variationId: l.variationId, variationLabel: l.variationLabel } : {}),
});

/** Calls the cart API; answers null when it fails (offline, signed out meanwhile), leaving the browser copy as it is. */
async function call(method: "GET" | "POST" | "PUT" | "DELETE", path = API, body?: unknown): Promise<CartAnswer | null> {
  try {
    const res = await fetch(path, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
    if (!res.ok) return null;
    return ((await res.json()) as { data: CartAnswer }).data;
  } catch {
    return null;
  }
}

/** Saves a change on the account when signed in; the account's answer then replaces the browser copy. */
function save(method: "POST" | "PUT" | "DELETE", path: string, body?: unknown) {
  if (!signedIn) return;
  void call(method, path, body).then((answer) => {
    if (answer?.signedIn) writeCart(answer.items.map(fromAccount));
  });
}

/**
 * Loads the account's cart when the customer is signed in, first adding what was put in this browser's cart while
 * signed out. Runs once per page load; call again after signing in.
 */
export function syncCart(): Promise<void> {
  syncing = (async () => {
    const answer = await call("GET");
    signedIn = Boolean(answer?.signedIn);
    if (!answer || !signedIn) return;
    const local = readCart().filter((l) => !answer.items.some((i) => i.key === l.key && i.qty >= l.qty));
    const merged = local.length ? await call("POST", API, { items: local.map((l) => ({ slug: l.slug, variationId: l.variationId, qty: l.qty })) }) : answer;
    writeCart((merged ?? answer).items.map(fromAccount));
  })();
  return syncing;
}

/** After signing out: the browser copy belonged to the account, so it is cleared. */
export function forgetCart() {
  signedIn = false;
  writeCart([]);
}

export function addToCart(line: Omit<CartLine, "qty">, qty = 1) {
  const lines = readCart();
  const existing = lines.find((l) => l.key === line.key);
  if (existing) existing.qty = Math.min(99, existing.qty + qty);
  else lines.push({ ...line, qty });
  writeCart(lines);
  save("POST", API, { slug: line.slug, variationId: line.variationId, qty });
}

export function setQty(key: string, qty: number) {
  const q = Math.max(0, Math.min(99, qty));
  const line = readCart().find((l) => l.key === key);
  writeCart(
    readCart()
      .map((l) => (l.key === key ? { ...l, qty: q } : l))
      .filter((l) => l.qty > 0)
  );
  if (line) save("PUT", API, { slug: line.slug, variationId: line.variationId, qty: q });
}

/** Removes every line of a product (all its options), e.g. when its card's cart button is clicked again. */
export function removeProduct(slug: string) {
  writeCart(readCart().filter((l) => l.slug !== slug));
  save("DELETE", `${API}/${encodeURIComponent(slug)}`);
}

export function clearCart() {
  writeCart([]);
  save("DELETE", API);
}

/** Live cart lines; empty on the server and first client render to avoid a hydration mismatch. */
export function useCart(): CartLine[] {
  const [lines, setLines] = useState<CartLine[]>([]);
  useEffect(() => {
    const sync = () => setLines(readCart());
    sync();
    if (!syncing) void syncCart();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return lines;
}
