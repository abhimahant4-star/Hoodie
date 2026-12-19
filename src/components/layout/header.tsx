"use client";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { IconButton } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useCart } from "@/lib/cart-store";
import { FREE_SHIPPING_FROM, brand, nav } from "@/lib/config";
import { money } from "@/lib/format";
import { SearchPanel } from "./search-panel";
import { useShopUI } from "./shop-ui";

export function Header() {
  const path = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const { openBag } = useShopUI();
  const count = useCart()?.reduce((n, l) => n + l.qty, 0) ?? 0;

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 40));

  const clear = path === "/" && !scrolled;
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 border-b transition-[background-color,color,border-color] duration-500 ease-cut ${
          clear ? "border-transparent bg-transparent text-white" : "border-line bg-white text-black"
        }`}
      >
        <p className={`grid place-items-center overflow-hidden bg-black text-center text-[0.8125rem] text-white transition-[height] duration-500 ease-cut ${scrolled ? "h-0" : "h-9"}`}>Free shipping on orders of {money(FREE_SHIPPING_FROM)} and over</p>
        <div className="shell flex h-16 items-center justify-between gap-6 max-[350px]:gap-1 lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <Link href="/" className="wordmark inline-flex min-h-11 items-center justify-self-start text-xl max-[350px]:text-base">
            {brand.name}
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex gap-9">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={active(n.href) ? "page" : undefined}
                    className="group relative inline-flex min-h-11 items-center text-[0.9375rem]"
                  >
                    {n.label}
                    <span
                      className={`absolute inset-x-0 bottom-2 h-px origin-left bg-current transition-transform duration-500 ease-cut group-hover:scale-x-100 ${active(n.href) ? "scale-x-100" : "scale-x-0"}`}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="-mr-2.5 flex items-center justify-self-end max-[350px]:[&>button]:w-10">
            <IconButton aria-label="Search" onClick={() => setSearch(true)}>
              <Search className="size-5" strokeWidth={1.5} />
            </IconButton>
            <IconButton aria-label={count ? `Shopping bag, ${count} ${count === 1 ? "item" : "items"}` : "Shopping bag, empty"} onClick={openBag}>
              <ShoppingBag className="size-5" strokeWidth={1.5} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 520, damping: 22 }}
                    data-testid="cart-count"
                    className={`absolute right-0.5 top-0.5 flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full px-1 text-[0.6875rem] font-bold tabular-nums ${clear ? "bg-white text-black" : "bg-black text-white"}`}
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </IconButton>
            <IconButton aria-label="Open menu" className="lg:hidden" onClick={() => setMenu(true)}>
              <Menu className="size-6" strokeWidth={1.5} />
            </IconButton>
          </div>
        </div>
      </header>

      <Modal open={menu} onClose={() => setMenu(false)} label="Menu" variant="left" className="bg-black! text-white!">
        <div className="flex h-full flex-col overflow-y-auto px-6 pb-8">
          <div className="flex h-20 shrink-0 items-center justify-between">
            <span className="wordmark text-xl">{brand.name}</span>
            <IconButton aria-label="Close menu" className="-mr-2.5" onClick={() => setMenu(false)}><X className="size-6" /></IconButton>
          </div>
          <nav aria-label="Mobile" className="my-auto py-8">
            <ul>
              {nav.map((n, i) => (
                <motion.li key={n.href} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
                  <Link href={n.href} onClick={() => setMenu(false)} aria-current={active(n.href) ? "page" : undefined} className="display block py-2.5 text-[clamp(1.75rem,9vw,2.5rem)]">
                    {n.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
          </nav>
          <a href={`mailto:${brand.email}`} className="inline-flex min-h-11 items-center text-white/75">{brand.email}</a>
        </div>
      </Modal>

      <Modal open={search} onClose={() => setSearch(false)} label="Search" variant="top">
        <SearchPanel onClose={() => setSearch(false)} />
      </Modal>
    </>
  );
}
