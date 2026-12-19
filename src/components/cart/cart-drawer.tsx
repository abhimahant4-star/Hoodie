"use client";
import { X } from "lucide-react";
import { ButtonLink, IconButton } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useCart } from "@/lib/cart-store";
import { FREE_SHIPPING_FROM } from "@/lib/config";
import { money, totals } from "@/lib/format";
import { Lines } from "./lines";

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lines = useCart() ?? [];
  const { subtotal } = totals(lines);
  const left = FREE_SHIPPING_FROM - subtotal;
  return (
    <Modal open={open} onClose={onClose} label="Shopping bag" variant="right">
      <div className="flex h-full flex-col">
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-line px-6">
          <h2 className="display-sm text-2xl">Your bag</h2>
          <IconButton aria-label="Close bag" className="-mr-2.5" onClick={onClose}><X className="size-6" /></IconButton>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-6">
          {lines.length ? (
            <Lines lines={lines} onNavigate={onClose} />
          ) : (
            <div className="flex h-full flex-col items-start justify-center gap-6">
              <p className="display-sm text-3xl">Nothing in here yet.</p>
              <ButtonLink href="/shop" onClick={onClose}>Shop hoodies</ButtonLink>
            </div>
          )}
        </div>
        {lines.length > 0 && (
          <div className="shrink-0 border-t border-line p-6">
            <p className="flex justify-between text-lg font-medium"><span>Subtotal</span><span className="tabular-nums">{money(subtotal)}</span></p>
            <p className="mb-5 mt-1 text-sm text-ink/75">{left > 0 ? `Spend ${money(left)} more for free shipping.` : "Free shipping is included."}</p>
            <div className="grid grid-cols-2 gap-3">
              <ButtonLink tone="outline" href="/cart" onClick={onClose} className="px-3!">View bag</ButtonLink>
              <ButtonLink href="/checkout" onClick={onClose} className="px-3!">Checkout</ButtonLink>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
