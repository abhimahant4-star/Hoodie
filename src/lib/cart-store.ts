"use client";
import { useSyncExternalStore } from "react";
import { MAX_QTY } from "./config";
import { SIZES, type CartLine, type Product } from "./types";

const KEY = "nocturn.cart.v1";
const EMPTY: CartLine[] = [];

let lines: CartLine[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

export const lineId = (l: Pick<CartLine, "slug" | "color" | "size">) => `${l.slug}/${l.color}/${l.size}`;

const valid = (l: unknown): l is CartLine => {
  const x = l as CartLine;
  return (
    !!x && [x.slug, x.color, x.name, x.colorName, x.image].every((v) => typeof v === "string") &&
    SIZES.includes(x.size) && Number.isInteger(x.qty) && x.qty > 0 && typeof x.price === "number" && typeof x.stock === "number"
  );
};

function read() {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    lines = Array.isArray(raw) ? raw.filter(valid) : EMPTY;
  } catch {
    lines = EMPTY;
  }
}

function commit(next: CartLine[]) {
  lines = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage blocked or full: the bag still works for this visit.
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  // Keeps the bag in step across tabs.
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      read();
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function snapshot() {
  if (!loaded) {
    loaded = true;
    read();
  }
  return lines;
}

const limit = (qty: number, stock: number) => Math.max(0, Math.min(qty, stock, MAX_QTY));

export const cart = {
  /** Returns how many units were actually added once stock and the per-line limit are applied. */
  add(line: CartLine): number {
    const current = snapshot();
    const id = lineId(line);
    const had = current.find((l) => lineId(l) === id)?.qty ?? 0;
    const qty = limit(had + line.qty, line.stock);
    if (qty <= had) return 0;
    commit(had ? current.map((l) => (lineId(l) === id ? { ...line, qty } : l)) : [...current, { ...line, qty }]);
    return qty - had;
  },
  setQty(id: string, qty: number) {
    commit(snapshot().map((l) => (lineId(l) === id ? { ...l, qty: Math.max(1, limit(qty, l.stock)) } : l)));
  },
  remove(id: string) {
    commit(snapshot().filter((l) => lineId(l) !== id));
  },
  clear() {
    commit(EMPTY);
  },
  /** Brings saved lines up to date with the catalogue. Returns true if anything the customer can see changed. */
  sync(products: Product[]): boolean {
    const before = snapshot();
    const next = before.flatMap((l) => {
      const p = products.find((x) => x.slug === l.slug);
      const c = p?.colors.find((x) => x.slug === l.color);
      if (!p || !c) return [];
      const stock = c.stock[l.size];
      const qty = limit(l.qty, stock);
      return qty ? [{ ...l, name: p.name, colorName: c.name, price: p.price, stock, qty }] : [];
    });
    if (JSON.stringify(next) === JSON.stringify(before)) return false;
    const changed = next.length !== before.length || next.some((l, i) => l.price !== before[i].price || l.qty !== before[i].qty);
    commit(next);
    return changed;
  },
};

/** `null` while rendering on the server and during hydration, so markup always matches. */
export function useCart(): CartLine[] | null {
  return useSyncExternalStore<CartLine[] | null>(subscribe, snapshot, () => null);
}

export function toLine(p: Product, colorSlug: string, size: CartLine["size"], qty = 1): CartLine {
  const c = p.colors.find((x) => x.slug === colorSlug) ?? p.colors[0];
  return {
    slug: p.slug, color: c.slug, size, qty, name: p.name, colorName: c.name,
    price: p.price, image: c.images[0].src, stock: c.stock[size],
  };
}
