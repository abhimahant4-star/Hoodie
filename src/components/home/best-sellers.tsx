"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Price } from "@/components/product/price";
import type { Product } from "@/lib/types";

/** Ranked list. On wide screens the hovered row swaps the large image beside it. */
export function BestSellers({ products }: { products: Product[] }) {
  const [active, setActive] = useState(0);
  const image = products[active].colors[0].images[0];
  return (
    <div className="grid gap-x-16 lg:grid-cols-[1fr_minmax(0,30rem)]">
      <ol className="border-t border-ink/25">
        {products.map((p, i) => (
          <li key={p.slug} className="border-b border-ink/25">
            <Link
              href={`/product/${p.slug}`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}
              className="group grid grid-cols-[5.5rem_1fr] items-center gap-x-5 py-4 sm:grid-cols-[6.5rem_1fr_auto] lg:grid-cols-[3rem_1fr_auto] lg:py-6"
            >
              <span className="hidden tabular-nums text-ink/70 lg:block">{i + 1}</span>
              <span className="relative aspect-[4/5] bg-off lg:hidden">
                <Image src={p.colors[0].images[0].src} alt="" fill sizes="7rem" className="object-contain" />
              </span>
              <span className="min-w-0">
                <span className={`display-sm block text-[clamp(1.125rem,2vw,1.75rem)] transition-transform duration-500 ease-cut lg:group-hover:translate-x-2 ${active === i ? "lg:translate-x-2" : ""}`}>{p.name}</span>
                <span className="mt-1 block sm:hidden"><Price price={p.price} compareAt={p.compareAt} /></span>
              </span>
              <span className="hidden sm:block"><Price price={p.price} compareAt={p.compareAt} /></span>
            </Link>
          </li>
        ))}
      </ol>
      <div className="relative hidden aspect-[4/5] overflow-hidden bg-off lg:block">
        <AnimatePresence initial={false}>
          <motion.div
            key={image.src} className="absolute inset-0 bg-off"
            initial={{ clipPath: "inset(100% 0% 0% 0%)" }} animate={{ clipPath: "inset(0% 0% 0% 0%)" }} exit={{ opacity: 1 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image src={image.src} alt={`${products[active].name}, front`} fill sizes="30rem" className="object-contain p-[3%]" />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
