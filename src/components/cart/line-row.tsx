"use client";
import Image from "next/image";
import Link from "next/link";
import { Stepper } from "@/components/ui/stepper";
import { cart, lineId } from "@/lib/cart-store";
import { MAX_QTY } from "@/lib/config";
import { money } from "@/lib/format";
import type { CartLine } from "@/lib/types";

export function LineRow({ line: l, onNavigate, large = false }: { line: CartLine; onNavigate?: () => void; large?: boolean }) {
  const id = lineId(l);
  const href = `/product/${l.slug}?color=${l.color}`;
  return (
    <div className={`grid gap-4 py-6 ${large ? "grid-cols-[6.5rem_1fr] sm:grid-cols-[10rem_1fr] sm:gap-8" : "grid-cols-[6.5rem_1fr]"}`}>
      <Link href={href} onClick={onNavigate} tabIndex={-1} aria-hidden="true" className="relative aspect-[4/5] bg-off">
        <Image src={l.image} alt="" fill sizes="10rem" className="object-contain p-2" />
      </Link>
      <div className="flex flex-col">
        <div className="flex justify-between gap-4">
          <Link href={href} onClick={onNavigate} className={`font-medium leading-snug ${large ? "sm:text-xl" : ""}`}>{l.name}</Link>
          <span className="font-medium tabular-nums">{money(l.price * l.qty)}</span>
        </div>
        <p className="mt-0.5 text-sm text-ink/75">{l.colorName}, size {l.size}{l.qty > 1 && <span className="tabular-nums">, {money(l.price)} each</span>}</p>
        <div className="mt-auto flex items-center justify-between pt-4">
          <Stepper small value={l.qty} max={Math.min(l.stock, MAX_QTY)} onChange={(n) => cart.setQty(id, n)} label={`Quantity of ${l.name}`} />
          <button type="button" aria-label={`Remove ${l.name}, ${l.colorName}, ${l.size}`} onClick={() => cart.remove(id)} className="min-h-11 text-sm underline underline-offset-4">Remove</button>
        </div>
      </div>
    </div>
  );
}
