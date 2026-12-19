"use client";
import { Plus } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Product360Viewer } from "@/components/viewer/product-360-viewer";
import { FREE_SHIPPING_FROM, SHIPPING_FLAT } from "@/lib/config";
import { money } from "@/lib/format";
import type { Product } from "@/lib/types";
import { Gallery } from "./gallery";
import { Price } from "./price";
import { PurchasePanel } from "./purchase-panel";
import { SizeGuide } from "./size-guide";

function Section({ title, children, open }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-ink/25">
      <summary className="flex min-h-15 list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <Plus className="size-5 transition-transform duration-300 ease-cut group-open:rotate-45" strokeWidth={1.75} />
      </summary>
      <div className="pb-7 text-ink/80">{children}</div>
    </details>
  );
}

export function ProductView({ product: p, initialColor }: { product: Product; initialColor: string }) {
  const [slug, setSlug] = useState(initialColor);
  const color = p.colors.find((c) => c.slug === slug) ?? p.colors[0];
  const choose = (next: string) => {
    setSlug(next);
    window.history.replaceState(null, "", `?color=${next}`);
  };

  return (
    <div className="grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1.62fr)_minmax(22rem,1fr)] lg:grid-rows-[auto_1fr] xl:gap-x-16">
      <Product360Viewer framesPath={color.framesPath} frameCount={color.frameCount} alt={`${p.name} in ${color.name}`} intro className="-mx-[clamp(1.25rem,4vw,4rem)] lg:mx-0" />

      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="lg:sticky lg:top-24">
          <h1 className="display text-[clamp(1.875rem,3vw,2.75rem)]">{p.name}</h1>
          <p className="mt-3 text-ink/80">{p.summary}</p>
          <Price price={p.price} compareAt={p.compareAt} className="mb-8 mt-4 text-xl" />
          <PurchasePanel product={p} color={color} onColor={choose} />
          <div className="mt-10 border-t border-ink/25">
            <Section title="Description" open><p>{p.description}</p></Section>
            <Section title="Fabric and material">
              <ul className="space-y-1.5">{p.fabric.map((f) => <li key={f}>{f}</li>)}</ul>
              <p className="mt-4">Wash cold, inside out. Dry flat. Don’t iron over a print.</p>
            </Section>
            <Section title="Fit and size guide"><p className="mb-5">{p.fit}</p><SizeGuide /></Section>
            <Section title="Shipping and returns">
              <p>Shipping is {money(SHIPPING_FLAT)}, or free on orders of {money(FREE_SHIPPING_FROM)} and over. Return anything unworn with its tags within 30 days of delivery.</p>
            </Section>
          </div>
        </div>
      </div>

      <Gallery key={color.slug} images={color.images} name={p.name} />
    </div>
  );
}
