import { FREE_SHIPPING_FROM, SHIPPING_FLAT } from "./config";
import type { Product, Totals } from "./types";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const money = (n: number) => usd.format(n);

export function totals(lines: { price: number; qty: number }[]): Totals {
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FLAT;
  return { subtotal, shipping, total: subtotal + shipping };
}

export const stockOf = (p: Product) =>
  p.colors.reduce((sum, c) => sum + Object.values(c.stock).reduce((a, b) => a + b, 0), 0);
