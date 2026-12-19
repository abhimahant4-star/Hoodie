import { money } from "@/lib/format";
import type { Totals } from "@/lib/types";

export function Summary({ subtotal, shipping, total }: Totals) {
  return (
    <dl className="space-y-3 tabular-nums">
      <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
      <div className="flex justify-between"><dt>Shipping</dt><dd>{shipping ? money(shipping) : "Free"}</dd></div>
      <div className="flex justify-between border-t border-ink/25 pt-4 text-xl font-medium"><dt>Total</dt><dd data-testid="total">{money(total)}</dd></div>
    </dl>
  );
}
