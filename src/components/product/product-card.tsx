"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useShopUI } from "@/components/layout/shop-ui";
import { toLine } from "@/lib/cart-store";
import { backFrame, framePath } from "@/lib/frames";
import { SIZES, type Product } from "@/lib/types";
import { Price } from "./price";

const ease = [0.22, 1, 0.36, 1] as const;

interface Props {
  product: Product;
  priority?: boolean;
  sizes?: string;
  /** Colour to show until the customer picks another, for example the one they filtered by. */
  preferColor?: string;
}

export function ProductCard({ product: p, priority = false, sizes = "(min-width:1024px) 25vw, 50vw", preferColor }: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  const [choosing, setChoosing] = useState(false);
  const { addToBag, quickView } = useShopUI();
  const color = p.colors.find((c) => c.slug === (picked ?? preferColor)) ?? p.colors[0];
  const href = `/product/${p.slug}${color === p.colors[0] ? "" : `?color=${color.slug}`}`;
  const off = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
  const firstIn = SIZES.findIndex((s) => color.stock[s] > 0);

  return (
    <article className="group/card" onKeyDown={(e) => e.key === "Escape" && setChoosing(false)} onMouseLeave={() => setChoosing(false)}>
      <div className="relative overflow-hidden bg-off">
        <Link href={href} aria-label={`${p.name}, ${color.name}`} className="relative block aspect-[4/5] focus-visible:-outline-offset-4">
          <Image
            key={color.slug} src={color.images[0].src} alt={`${p.name} in ${color.name}, front`} fill preload={priority} sizes={sizes}
            className="object-contain p-[3%] transition-opacity duration-500 pointer-fine:group-hover/card:opacity-0"
          />
          <Image
            key={`${color.slug}-back`} src={framePath(color.framesPath, backFrame(color.frameCount))} alt="" fill sizes={sizes}
            className="object-contain p-[3%] opacity-0 transition-opacity duration-500 pointer-fine:group-hover/card:opacity-100"
          />
        </Link>
        {off > 0 && <span className="pointer-events-none absolute left-3 top-3 bg-white px-2 py-0.5 text-micro font-medium text-black">Save {off}%</span>}
        <button
          type="button" aria-label={`Quick view: ${p.name}`} onClick={() => quickView(p, color.slug)}
          className="absolute right-1.5 top-1.5 inline-flex size-11 items-center justify-center text-black transition-opacity duration-300 hover:opacity-60 focus-visible:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover/card:opacity-100"
        >
          <Eye className="size-[1.125rem]" strokeWidth={1.5} />
        </button>

        <AnimatePresence initial={false}>
          {choosing && (
            <motion.div
              key="sizes" role="group" aria-label={`Choose a size for ${p.name}`}
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.3, ease }}
              className="absolute inset-x-0 bottom-0 z-10 flex h-12 bg-black text-white"
            >
              {SIZES.map((s, i) => {
                const out = color.stock[s] === 0;
                return (
                  <button
                    key={s} type="button" autoFocus={i === firstIn} disabled={out} aria-label={out ? `${s}, sold out` : `Add size ${s}`}
                    onClick={() => { addToBag(toLine(p, color.slug, s)); setChoosing(false); }}
                    className="flex-1 text-sm font-medium transition-colors enabled:hover:bg-white enabled:hover:text-black focus-visible:-outline-offset-4 disabled:text-white/50 disabled:line-through"
                  >
                    {s}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
        {/* Touch screens get a compact button that is always there; a mouse gets the full bar on hover */}
        <button
          type="button" aria-label={`Add ${p.name} to bag`} onClick={() => setChoosing(true)}
          className="absolute bottom-0 right-0 inline-flex size-11 items-center justify-center gap-2 bg-black text-sm font-medium text-white transition-[opacity,translate] duration-300 ease-cut focus-visible:translate-y-0 focus-visible:opacity-100 focus-visible:-outline-offset-4 pointer-fine:inset-x-0 pointer-fine:h-12 pointer-fine:w-full pointer-fine:translate-y-full pointer-fine:opacity-0 pointer-fine:group-hover/card:translate-y-0 pointer-fine:group-hover/card:opacity-100"
        >
          <Plus className="size-4 pointer-fine:hidden" strokeWidth={1.75} />
          <span className="hidden pointer-fine:inline">Add to bag</span>
        </button>
      </div>

      <div className="pt-3.5 text-[0.9375rem]">
        <div className="sm:flex sm:items-baseline sm:justify-between sm:gap-4">
          <h3 className="font-medium leading-snug"><Link href={href} tabIndex={-1}>{p.name}</Link></h3>
          <Price price={p.price} compareAt={p.compareAt} className="shrink-0" />
        </div>
        <div className="-ml-2.5 flex" role="group" aria-label="Colour">
          {p.colors.map((c) => (
            <button key={c.slug} type="button" aria-label={c.name} aria-pressed={c === color} onClick={() => setPicked(c.slug)} className="inline-flex h-11 w-8 items-center justify-center">
              <span className={`size-3.5 rounded-full border border-ink/30 outline-offset-[3px] ${c === color ? "outline-1 outline-black" : ""}`} style={{ background: c.swatch }} />
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="aspect-[4/5] bg-off" />
      <div className="mt-4 h-4 w-2/3 bg-off" />
      <div className="mt-2 h-4 w-1/4 bg-off" />
    </div>
  );
}
