export function formatPrice(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";

  const numericString = typeof value === "number" ? value.toString() : value;

  if (!/^\d+(\.\d+)?$/.test(numericString)) return "";

  const [intPart, decimalPart] = numericString.split(".");
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return "₹" + (decimalPart ? `${formattedInt}.${decimalPart}` : formattedInt);
}

export function formatDiscount(discount: number | null | undefined): string {
  if (!discount || discount <= 0) return "";
  return `${discount}%`;
}
