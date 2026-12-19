import type { Metadata } from "next";
import { CheckoutView } from "@/components/cart/checkout-view";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="shell pb-[clamp(4rem,8vw,7.5rem)] pt-36">
      <h1 className="display mb-10 text-[clamp(2.5rem,6vw,5rem)]">Checkout</h1>
      <CheckoutView />
    </div>
  );
}
