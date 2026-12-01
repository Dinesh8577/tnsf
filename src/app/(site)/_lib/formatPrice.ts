/** Prices are stored in minor units (paise), as in WooCommerce. */
export const formatPrice = (minor: number, currency = "INR"): string =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(minor / 100);

/** Lowest price of a product (a variable product shows "From <lowest variation>"). */
export const lowestPrice = (p: { type: string; price: number; variations: { price: number }[] }): number =>
  p.type === "variable" && p.variations.length > 0 ? Math.min(...p.variations.map((v) => v.price)) : p.price;

/**
 * A product on sale: WooCommerce's regular price is above the price paid. Returns the regular price (paise) and the
 * discount in whole percent, or null. Products with options price each option separately, so they never show it here.
 */
export const saleOf = (p: { type: string; price: number; regularPrice?: number; variations: unknown[] }): { regular: number; percent: number } | null => {
  const regular = p.regularPrice ?? 0;
  if ((p.type === "variable" && p.variations.length > 0) || !(p.price > 0) || !(regular > p.price)) return null;
  return { regular, percent: Math.round(((regular - p.price) / regular) * 100) };
};
