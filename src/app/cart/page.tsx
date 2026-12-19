import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = { title: "Your bag", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="shell pb-[clamp(4rem,8vw,7.5rem)] pt-36">
      <h1 className="display mb-10 text-[clamp(2.5rem,6vw,5rem)]">Your bag</h1>
      <CartView />
    </div>
  );
}
