"use client";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { useShopUI } from "@/components/layout/shop-ui";
import { Button, IconButton } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Stepper } from "@/components/ui/stepper";
import { cart, lineId, toLine, useCart } from "@/lib/cart-store";
import { MAX_QTY } from "@/lib/config";
import { SIZES, type Product, type ProductColor, type Size } from "@/lib/types";
import { SizeGuide } from "./size-guide";

interface Props {
  product: Product;
  color: ProductColor;
  onColor: (slug: string) => void;
  onLeave?: () => void;
}

/** Colour, size, quantity and the two buy buttons. Shared by the product page and quick view. */
export function PurchasePanel({ product: p, color, onColor, onLeave }: Props) {
  const router = useRouter();
  const { addToBag } = useShopUI();
  const lines = useCart();
  const id = useId();
  const sizesRef = useRef<HTMLFieldSetElement>(null);
  const [chosen, setSize] = useState<Size | null>(null);
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState("");
  const [guide, setGuide] = useState(false);

  // A size that is sold out in the newly picked colour is dropped without an effect
  const size = chosen && color.stock[chosen] > 0 ? chosen : null;
  const stock = size ? color.stock[size] : MAX_QTY;
  const max = Math.min(stock, MAX_QTY);
  const amount = Math.min(qty, max);
  const soldOut = SIZES.every((s) => color.stock[s] === 0);

  const build = () => {
    if (size) return toLine(p, color.slug, size, amount);
    setMessage("Choose a size first.");
    sizesRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    sizesRef.current?.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus({ preventScroll: true });
    return null;
  };

  const add = () => {
    const line = build();
    if (!line) return;
    setMessage(addToBag(line) ? "" : "Your bag already holds the most we can sell you in this size.");
  };

  const buy = () => {
    const line = build();
    if (!line) return;
    // "Buy now" means "make sure these are in the bag", so pressing it twice doesn't double the order
    const held = lines?.find((l) => lineId(l) === lineId(line));
    if (!held) cart.add(line);
    else if (held.qty < line.qty) cart.setQty(lineId(line), line.qty);
    onLeave?.();
    router.push("/checkout");
  };

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-3"><span className="font-medium">Colour</span> <span className="text-ink/75">{color.name}</span></legend>
        <div className="flex flex-wrap gap-2">
          {p.colors.map((c) => (
            <label key={c.slug} title={c.name} className="relative inline-flex size-12 cursor-pointer items-center justify-center border border-transparent has-checked:border-black has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
              <input type="radio" name={`${id}-color`} value={c.slug} checked={c.slug === color.slug} onChange={() => { onColor(c.slug); setMessage(""); }} className="sr-only" aria-label={c.name} />
              <span className="size-9 border border-ink/35" style={{ background: c.swatch }} />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset ref={sizesRef} aria-describedby={`${id}-msg`}>
        <legend className="sr-only">Size</legend>
        <div className="mb-3 flex items-center justify-between">
          <span aria-hidden="true" className="font-medium">Size</span>
          <button type="button" onClick={() => setGuide(true)} className="min-h-11 text-sm underline underline-offset-4">Size guide</button>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {SIZES.map((s) => {
            const out = color.stock[s] === 0;
            return (
              <label
                key={s}
                className={`relative flex h-13 items-center justify-center border text-[0.9375rem] font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${
                  out ? "cursor-not-allowed border-line text-ink/55 line-through" : "cursor-pointer border-ink/45 hover:border-black has-checked:border-black has-checked:bg-black has-checked:text-white"
                }`}
              >
                <input type="radio" name={`${id}-size`} value={s} disabled={out} checked={size === s} onChange={() => { setSize(s); setMessage(""); }} className="sr-only" aria-label={out ? `${s}, sold out` : s} />
                {s}
              </label>
            );
          })}
        </div>
        <p id={`${id}-msg`} role="status" className="min-h-6 pt-2 text-sm font-medium">
          {message || (size && stock <= 5 ? `Only ${stock} left in ${size}` : "")}
        </p>
      </fieldset>

      <div className="grid grid-cols-[auto_1fr] gap-3">
        <Stepper value={amount} max={max} onChange={setQty} label="Quantity" />
        <Button onClick={add} disabled={soldOut}>{soldOut ? "Sold out" : "Add to bag"}</Button>
        <Button tone="outline" onClick={buy} disabled={soldOut} className="col-span-2">Buy now</Button>
      </div>

      <Modal open={guide} onClose={() => setGuide(false)} label="Size guide">
        <div className="p-6 sm:p-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="display-sm text-3xl">Size guide</h2>
            <IconButton aria-label="Close size guide" data-autofocus onClick={() => setGuide(false)}><X className="size-6" /></IconButton>
          </div>
          <SizeGuide />
        </div>
      </Modal>
    </div>
  );
}
