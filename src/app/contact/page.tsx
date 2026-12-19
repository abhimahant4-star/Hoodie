import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/contact-form";
import { SizeGuide } from "@/components/product/size-guide";
import { FREE_SHIPPING_FROM, SHIPPING_FLAT, brand } from "@/lib/config";
import { money } from "@/lib/format";

export const metadata: Metadata = { title: "Contact", description: "Questions about an order, sizing or anything else." };

const a = "inline-flex min-h-11 items-center font-medium underline decoration-1 underline-offset-[6px]";

export default function ContactPage() {
  return (
    <div className="shell pb-[clamp(4rem,8vw,7.5rem)] pt-36">
      <h1 className="display mb-12 text-[clamp(2.5rem,6vw,5rem)]">Contact</h1>
      <div className="grid gap-16 lg:grid-cols-[1.4fr_1fr] xl:gap-28">
        <ContactForm />
        <div className="space-y-10">
          <section>
            <h2 className="mb-2 text-lg font-medium">Customer support</h2>
            <a className={a} href={`mailto:${brand.email}`}>{brand.email}</a><br />
            <a className={a} href={`tel:${brand.phone.replace(/[^\d+]/g, "")}`}>{brand.phone}</a>
            <p className="mt-2 text-ink/75">{brand.hours}. If it’s about an order, include your order number.</p>
          </section>
          <section>
            <h2 className="mb-2 text-lg font-medium">Follow us</h2>
            <ul className="flex flex-wrap gap-x-8">{brand.social.map((s) => <li key={s.label}><a className={a} href={s.href} target="_blank" rel="noreferrer">{s.label}</a></li>)}</ul>
          </section>
          <section id="shipping">
            <h2 className="mb-2 text-lg font-medium">Shipping and returns</h2>
            <p className="text-ink/80">Shipping is {money(SHIPPING_FLAT)}, or free on orders of {money(FREE_SHIPPING_FROM)} and over. Return anything unworn with its tags within 30 days of delivery. Write to us first and we’ll send the return address.</p>
          </section>
        </div>
      </div>
      <section id="sizing" className="mt-24 border-t border-ink/25 pt-8">
        <h2 className="display-sm mb-6 text-2xl">Size guide</h2>
        <SizeGuide />
      </section>
    </div>
  );
}
