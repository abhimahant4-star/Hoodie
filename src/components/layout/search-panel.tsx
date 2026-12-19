"use client";
import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { IconButton } from "@/components/ui/button";
import { money } from "@/lib/format";
import { searchProducts, sortProducts } from "@/lib/query";
import type { Product } from "@/lib/types";

export function SearchPanel({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [all, setAll] = useState<Product[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const stop = new AbortController();
    fetch("/api/products", { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(setAll)
      .catch((e: Error) => e.name !== "AbortError" && setFailed(true));
    return () => stop.abort();
  }, []);

  const term = q.trim();
  const results = useMemo(() => (all ? (term ? searchProducts(all, term) : sortProducts(all, "popular").slice(0, 4)) : []), [all, term]);

  let status = "Popular right now";
  if (failed) status = "Search isn’t loading right now. Close this and try again.";
  else if (!all) status = "Loading hoodies";
  else if (term) status = results.length ? `${results.length} ${results.length === 1 ? "result" : "results"}` : `Nothing matches “${term}”. Try a colour, or a word like “zip”.`;

  return (
    <div className="shell pb-12 pt-5">
      <div className="flex items-center gap-4 border-b-2 border-black">
        <input
          data-autofocus type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search hoodies" placeholder="Search hoodies"
          className="h-20 min-w-0 flex-1 bg-transparent text-[clamp(1.5rem,4vw,2.75rem)] font-medium tracking-tight outline-none placeholder:text-ink/55 [&::-webkit-search-cancel-button]:hidden"
        />
        <IconButton aria-label="Close search" onClick={onClose}><X className="size-6" /></IconButton>
      </div>
      <p className="pb-5 pt-8 text-sm text-ink/70" aria-live="polite">{status}</p>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
        {!all && !failed && Array.from({ length: 4 }, (_, i) => <li key={i} className="aspect-[4/5] animate-pulse bg-off" />)}
        {results.map((p) => (
          <li key={p.slug}>
            <Link href={`/product/${p.slug}`} onClick={onClose} className="group block">
              <span className="relative block aspect-[4/5] overflow-hidden bg-off">
                <Image src={p.colors[0].images[0].src} alt="" fill sizes="(min-width:768px) 22vw, 45vw" className="object-contain p-3 transition-transform duration-700 ease-cut group-hover:scale-105" />
              </span>
              <span className="mt-3 block font-medium">{p.name}</span>
              <span className="text-ink/75">{money(p.price)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
