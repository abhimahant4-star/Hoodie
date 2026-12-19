"use client";
import { X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { IconButton, TextLink } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { Product } from "@/lib/types";
import { Price } from "./price";
import { PurchasePanel } from "./purchase-panel";

export function QuickView({ item, onClose }: { item: { product: Product; color: string } | null; onClose: () => void }) {
  return (
    <Modal open={item !== null} onClose={onClose} label={item ? `Quick view: ${item.product.name}` : "Quick view"}>
      {item && <Body key={item.product.slug} {...item} onClose={onClose} />}
    </Modal>
  );
}

function Body({ product: p, color: start, onClose }: { product: Product; color: string; onClose: () => void }) {
  const [slug, setSlug] = useState(start);
  const color = p.colors.find((c) => c.slug === slug) ?? p.colors[0];
  return (
    <div className="grid md:grid-cols-2">
      <div className="relative aspect-square bg-off md:aspect-auto md:min-h-[38rem]">
        <Image key={color.slug} src={color.images[0].src} alt={color.images[0].alt} fill sizes="(min-width:768px) 32rem, 100vw" className="object-contain p-4" />
      </div>
      <div className="p-6 sm:p-10">
        <IconButton aria-label="Close quick view" data-autofocus onClick={onClose} className="absolute! right-3 top-3 bg-white"><X className="size-6" /></IconButton>
        <h2 className="display-sm pr-10 text-2xl">{p.name}</h2>
        <Price price={p.price} compareAt={p.compareAt} className="mb-8 mt-2 text-lg" />
        <PurchasePanel product={p} color={color} onColor={setSlug} onLeave={onClose} />
        <TextLink href={`/product/${p.slug}?color=${color.slug}`} onClick={onClose} className="mt-5">See full details and 360° view</TextLink>
      </div>
    </div>
  );
}
