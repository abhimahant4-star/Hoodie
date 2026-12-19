import { randomInt } from "node:crypto";
import { totals } from "@/lib/format";
import { fail, parseBody } from "@/lib/http";
import { getProducts } from "@/lib/products";
import { saveOrder } from "@/lib/records";
import type { OrderLine } from "@/lib/types";
import { orderSchema } from "@/lib/validation";

const CHANGED = "Prices or stock changed since you added these items. Review your bag and try again.";

export async function POST(req: Request) {
  const { data, error } = await parseBody(req, orderSchema);
  if (error) return error;
  try {
    const products = await getProducts();
    const lines: OrderLine[] = [];
    // Prices always come from the catalogue, never from the browser.
    for (const l of data.lines) {
      const p = products.find((x) => x.slug === l.slug);
      const c = p?.colors.find((x) => x.slug === l.color);
      if (!p || !c || c.stock[l.size] < l.qty) return fail(409, CHANGED);
      lines.push({ ...l, name: p.name, price: p.price });
    }
    const sum = totals(lines);
    if (Math.abs(sum.total - data.expectedTotal) > 0.005) return fail(409, CHANGED);

    const number = `N${Date.now().toString(36).toUpperCase()}${randomInt(36 ** 2).toString(36).toUpperCase().padStart(2, "0")}`;
    const ok = await saveOrder({ number, status: "pending", payment: "on-delivery", customer: data.customer, lines, ...sum });
    if (!ok) return fail(409, CHANGED);
    return Response.json({ number, total: sum.total }, { status: 201 });
  } catch (e) {
    console.error("order", e);
    return fail(503, "We couldn't place your order. Nothing was charged. Try again in a minute.");
  }
}
