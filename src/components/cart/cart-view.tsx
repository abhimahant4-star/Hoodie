"use client";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { totals } from "@/lib/format";
import { Lines } from "./lines";
import { Summary } from "./summary";
import { useSyncedCart } from "./use-synced-cart";

export function CartView() {
  const { lines, changed } = useSyncedCart();
  if (lines === null) return <div role="status" aria-label="Loading your bag" className="h-80 animate-pulse bg-off" />;
  if (!lines.length)
    return (
      <div className="flex min-h-[40vh] flex-col items-start justify-center gap-8 border-t-2 border-black">
        <p className="display-sm max-w-xl text-[clamp(1.75rem,4vw,3rem)]">Your bag is empty. Start with the Core Heavyweight, it goes with everything.</p>
        <div className="flex flex-wrap items-center gap-8">
          <ButtonLink href="/shop">Shop hoodies</ButtonLink>
          <TextLink href="/product/core-heavyweight-hoodie">See the Core Heavyweight</TextLink>
        </div>
      </div>
    );
  return (
    <div className="grid items-start gap-12 lg:grid-cols-[1fr_24rem] xl:gap-20">
      <div className="border-t-2 border-black">
        {changed && <p role="status" className="border-b border-line py-4 font-medium">We updated your bag. A price or stock level changed since your last visit.</p>}
        <Lines lines={lines} large />
      </div>
      <div className="bg-off p-6 sm:p-8 lg:sticky lg:top-24">
        <Summary {...totals(lines)} />
        <ButtonLink href="/checkout" className="mt-8 w-full">Proceed to checkout</ButtonLink>
        <TextLink href="/shop" className="mt-3">Keep shopping</TextLink>
      </div>
    </div>
  );
}
