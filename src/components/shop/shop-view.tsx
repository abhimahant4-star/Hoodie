"use client";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ProductCard } from "@/components/product/product-card";
import { Button, IconButton } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { money } from "@/lib/format";
import { SORTS, filterProducts, sortProducts, type Filters, type Sort } from "@/lib/query";
import { COLOR_FAMILIES, SIZES, type Product } from "@/lib/types";

const swatch = { Black: "#0b0b0b", Charcoal: "#464647", Grey: "#a3a3a4", Stone: "#cbc9c4", White: "#ffffff" } as const;

const pick = <T extends string>(raw: string | null, allowed: readonly T[]) => allowed.filter((a) => raw?.split(",").includes(a));

/** Filters live in the address bar, so a filtered view can be shared, reloaded or reached with Back. */
export function ShopView({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const [panel, setPanel] = useState(false);

  const prices = products.map((p) => p.price);
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);

  const sizes = pick(params.get("size"), SIZES);
  const colors = pick(params.get("color"), COLOR_FAMILIES);
  const rawMax = Number(params.get("max"));
  const max = rawMax >= lo && rawMax < hi ? rawMax : null;
  const sort: Sort = SORTS.find((s) => s.value === params.get("sort"))?.value ?? "newest";

  const set = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) if (v) next.set(k, v); else next.delete(k);
    const q = next.toString();
    window.history.replaceState(null, "", q ? `?${q}` : window.location.pathname);
  };
  const toggle = <T extends string>(key: string, list: T[], v: T) => set({ [key]: (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]).join(",") || null });
  const clear = () => set({ size: null, color: null, max: null });

  const filters: Filters = { sizes, colors, maxPrice: max };
  const shown = sortProducts(filterProducts(products, filters), sort);
  const count = sizes.length + colors.length + (max === null ? 0 : 1);

  const controls = (
    <div className="space-y-9">
      <fieldset>
        <legend className="mb-3 font-medium">Size</legend>
        <div className="grid grid-cols-5 gap-1.5">
          {SIZES.map((s) => (
            <button key={s} type="button" aria-pressed={sizes.includes(s)} onClick={() => toggle("size", sizes, s)} className={`h-11 border text-sm font-medium transition-colors ${sizes.includes(s) ? "border-black bg-black text-white" : "border-ink/40 hover:border-black"}`}>{s}</button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-1 font-medium">Colour</legend>
        {COLOR_FAMILIES.map((c) => (
          <label key={c} className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="checkbox" checked={colors.includes(c)} onChange={() => toggle("color", colors, c)} className="size-[1.125rem] accent-black" />
            <span className="size-5 border border-ink/40" style={{ background: swatch[c] }} />
            {c}
          </label>
        ))}
      </fieldset>
      <div>
        <label htmlFor="price" className="flex justify-between font-medium">Price <span className="font-normal tabular-nums">Up to {money(max ?? hi)}</span></label>
        <input id="price" type="range" className="scrub" min={lo} max={hi} step={1} value={max ?? hi} onChange={(e) => set({ max: Number(e.target.value) >= hi ? null : e.target.value })} />
      </div>
      {count > 0 && <button type="button" onClick={clear} className="min-h-11 underline underline-offset-4">Clear filters</button>}
    </div>
  );

  return (
    <div className="shell pb-[clamp(4rem,8vw,7.5rem)]">
      <div className="sticky top-16 z-30 -mx-[clamp(1.25rem,4vw,4rem)] mb-8 flex h-16 items-center justify-between gap-4 border-b border-line bg-white px-[clamp(1.25rem,4vw,4rem)]">
        <button type="button" onClick={() => setPanel(true)} className="inline-flex min-h-11 items-center gap-2.5 font-medium lg:hidden">
          <SlidersHorizontal className="size-[1.125rem]" /> Filter{count > 0 && ` (${count})`}
        </button>
        <p role="status" className="hidden text-ink/75 lg:block">{shown.length} {shown.length === 1 ? "hoodie" : "hoodies"}</p>
        <label className="flex items-center gap-2">
          <span className="text-ink/75 max-sm:sr-only">Sort by</span>
          <select value={sort} onChange={(e) => set({ sort: e.target.value === "newest" ? null : e.target.value })} className="min-h-11 bg-white font-medium">
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>
      </div>

      <div className="grid gap-12 lg:grid-cols-[13rem_1fr] xl:gap-16">
        <aside aria-label="Filters" className="hidden lg:block"><div className="sticky top-36">{controls}</div></aside>
        {shown.length ? (
          <ul className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-4 xl:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((p, i) => (
                <motion.li key={p.slug} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                  <ProductCard product={p} priority={i < 3} preferColor={p.colors.find((c) => colors.includes(c.family) && (!sizes.length || sizes.some((s) => c.stock[s] > 0)))?.slug} sizes="(min-width:1280px) 26vw, (min-width:1024px) 36vw, 50vw" />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        ) : (
          <div className="flex min-h-[24rem] flex-col items-start justify-center gap-6">
            <p className="display-sm max-w-md text-3xl">No hoodies match all of those filters.</p>
            <Button onClick={clear}>Clear filters</Button>
          </div>
        )}
      </div>

      <Modal open={panel} onClose={() => setPanel(false)} label="Filters" variant="left">
        <div className="flex h-full flex-col">
          <div className="flex h-20 shrink-0 items-center justify-between px-6">
            <h2 className="display-sm text-2xl">Filter</h2>
            <IconButton aria-label="Close filters" className="-mr-2.5" onClick={() => setPanel(false)}><X className="size-6" /></IconButton>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-4">{controls}</div>
          <div className="border-t border-line p-6"><Button className="w-full" onClick={() => setPanel(false)}>Show {shown.length} {shown.length === 1 ? "hoodie" : "hoodies"}</Button></div>
        </div>
      </Modal>
    </div>
  );
}
