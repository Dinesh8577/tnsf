"use client";
import { useEffect, useState } from "react";

/** A product saved with the heart button. A snapshot taken when it was added; the product page has the current details. */
export type WishlistItem = { slug: string; name: string; image?: string; price: number; inStock: boolean; isVariable: boolean };
type ProductSummary = { slug: string; name: string; image: string; price: number; inStock: boolean; hasOptions: boolean };
type WishlistAnswer = { signedIn: boolean; items: ProductSummary[] };

// Visitors keep it in this browser, as WPC Smart Wishlist does. Signed-in customers keep it on their account
// (/api/shop/account/wishlist), shared with the mobile app; this browser copy then mirrors the account.
const STORAGE_KEY = "tnsf-wishlist-v1";
const EVENT = "tnsf-wishlist-change";
const MAX_ITEMS = 100;
const API = "/api/shop/account/wishlist";

let signedIn = false;
let syncing: Promise<void> | null = null;

export function readWishlist(): WishlistItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((i) => i && typeof i.slug === "string") : [];
  } catch {
    return [];
  }
}

function write(items: WishlistItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(-MAX_ITEMS)));
  } catch {
    /* storage unavailable (private mode): the wishlist lasts for this page view only */
  }
  window.dispatchEvent(new Event(EVENT));
}

const fromSummary = (p: ProductSummary): WishlistItem => ({ slug: p.slug, name: p.name, image: p.image || undefined, price: p.price, inStock: p.inStock, isVariable: p.hasOptions });

/** Calls the wishlist API; answers null when it fails (offline, signed out meanwhile), leaving the browser copy as it is. */
async function call(method: "GET" | "POST" | "DELETE", path = API, body?: unknown): Promise<WishlistAnswer | null> {
  try {
    const res = await fetch(path, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
    if (!res.ok) return null;
    return ((await res.json()) as { data: WishlistAnswer }).data;
  } catch {
    return null;
  }
}

/**
 * Loads the account's wishlist when the customer is signed in, first adding anything saved in this browser while signed
 * out. Runs once per page load; call again after signing in.
 */
export function syncWishlist(): Promise<void> {
  syncing = (async () => {
    const answer = await call("GET");
    signedIn = Boolean(answer?.signedIn);
    if (!answer || !signedIn) return;
    const local = readWishlist().filter((l) => !answer.items.some((i) => i.slug === l.slug));
    const merged = local.length ? await call("POST", API, { slugs: local.map((l) => l.slug) }) : answer;
    write((merged ?? answer).items.map(fromSummary));
  })();
  return syncing;
}

/** After signing out: the browser copy belonged to the account, so it is cleared. */
export function forgetWishlist() {
  signedIn = false;
  write([]);
}

/** Adds the product, or removes it when it is already saved. */
export function toggleWishlist(item: WishlistItem) {
  const items = readWishlist();
  const saved = items.some((i) => i.slug === item.slug);
  write(saved ? items.filter((i) => i.slug !== item.slug) : [...items, item]);
  if (signedIn) void (saved ? call("DELETE", `${API}/${encodeURIComponent(item.slug)}`) : call("POST", API, { slug: item.slug }));
}

export function removeFromWishlist(slug: string) {
  write(readWishlist().filter((i) => i.slug !== slug));
  if (signedIn) void call("DELETE", `${API}/${encodeURIComponent(slug)}`);
}

/** Live wishlist; empty on the server and the first client render to avoid a hydration mismatch. */
export function useWishlist(): WishlistItem[] {
  const [items, setItems] = useState<WishlistItem[]>([]);
  useEffect(() => {
    const sync = () => setItems(readWishlist());
    sync();
    if (!syncing) void syncWishlist();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return items;
}
