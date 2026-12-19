"use client";
import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Field } from "@/components/forms/field";
import { useSubmit } from "@/components/forms/use-submit";
import { Button, ButtonLink } from "@/components/ui/button";
import { cart, lineId } from "@/lib/cart-store";
import { money, totals } from "@/lib/format";
import { customerSchema } from "@/lib/validation";
import { Summary } from "./summary";
import { useSyncedCart } from "./use-synced-cart";

export function CheckoutView() {
  const { lines, changed, refresh } = useSyncedCart();
  const [placed, setPlaced] = useState<{ number: string; total: number } | null>(null);
  const sum = totals(lines ?? []);
  const { submit, state, errors, message } = useSubmit("/api/orders", customerSchema, (customer) => ({
    customer,
    lines: (lines ?? []).map(({ slug, color, size, qty }) => ({ slug, color, size, qty })),
    expectedTotal: sum.total,
  }));

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    const r = await submit(e);
    if (r?.status === 201) {
      setPlaced(r.body as { number: string; total: number });
      cart.clear();
      window.scrollTo({ top: 0 });
    } else if (r?.status === 409) {
      await refresh().catch(() => undefined);
    }
  };

  if (placed)
    return (
      <div role="status" className="border-t-2 border-black pt-10">
        <p className="display-sm text-[clamp(1.75rem,4.4vw,3.5rem)]">Order placed. Thank you.</p>
        <p className="mb-10 mt-6 max-w-xl text-lg text-ink/80">
          Your order number is <strong className="text-black" data-testid="order-number">{placed.number}</strong>. You’ll pay {money(placed.total)} when it’s delivered. Keep the number handy if you need to contact us.
        </p>
        <ButtonLink href="/shop">Back to the shop</ButtonLink>
      </div>
    );
  if (lines === null) return <div role="status" aria-label="Loading checkout" className="h-96 animate-pulse bg-off" />;
  if (!lines.length)
    return (
      <div className="border-t-2 border-black pt-10">
        <p className="display-sm mb-8 text-3xl">There’s nothing to check out yet.</p>
        <ButtonLink href="/shop">Shop hoodies</ButtonLink>
      </div>
    );

  return (
    <form onSubmit={onSubmit} noValidate className="grid items-start gap-14 lg:grid-cols-[1fr_26rem] xl:gap-20">
      <div className="space-y-14">
        <section className="border-t-2 border-black pt-6">
          <h2 className="mb-6 text-xl font-medium">Contact</h2>
          <div className="grid gap-8 sm:grid-cols-2">
            <Field label="Full name" name="name" autoComplete="name" error={errors.name} className="sm:col-span-2" />
            <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
            <Field label="Phone" name="phone" type="tel" autoComplete="tel" error={errors.phone} />
          </div>
        </section>
        <section className="border-t-2 border-black pt-6">
          <h2 className="mb-6 text-xl font-medium">Delivery address</h2>
          <div className="grid gap-8 sm:grid-cols-2">
            <Field label="Street address" name="address" autoComplete="street-address" error={errors.address} className="sm:col-span-2" />
            <Field label="City" name="city" autoComplete="address-level2" error={errors.city} />
            <Field label="Postcode" name="postcode" autoComplete="postal-code" error={errors.postcode} />
            <Field label="Country" name="country" autoComplete="country-name" error={errors.country} className="sm:col-span-2" />
          </div>
        </section>
        <section className="border-t-2 border-black pt-6">
          <h2 className="mb-2 text-xl font-medium">Payment</h2>
          <p className="max-w-lg text-ink/80">Pay on delivery. You won’t be charged today.</p>
        </section>
      </div>
      <div className="bg-off p-6 sm:p-8 lg:sticky lg:top-24">
        <h2 className="mb-5 text-xl font-medium">Your order</h2>
        {changed && <p role="status" className="mb-5 font-medium">A price or stock level changed, so we updated your order.</p>}
        <ul className="mb-6 space-y-4">
          {lines.map((l) => (
            <li key={lineId(l)} className="grid grid-cols-[4rem_1fr_auto] items-center gap-4">
              <span className="relative aspect-[4/5] bg-white"><Image src={l.image} alt="" fill sizes="4rem" className="object-contain p-1" /></span>
              <span><span className="block font-medium leading-snug">{l.name}</span><span className="text-sm text-ink/75">{l.colorName}, {l.size}, quantity {l.qty}</span></span>
              <span className="font-medium tabular-nums">{money(l.price * l.qty)}</span>
            </li>
          ))}
        </ul>
        <Summary {...sum} />
        <Button type="submit" disabled={state !== "idle"} className="mt-8 w-full">{state === "idle" ? "Place order" : "Placing order"}</Button>
        <p role="alert" className="min-h-6 pt-3 text-sm font-medium">{message}</p>
      </div>
    </form>
  );
}
