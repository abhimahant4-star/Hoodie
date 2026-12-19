import type { ColorFamily, Product, Size } from "./types";

export type Sort = "newest" | "popular" | "price-asc" | "price-desc";

export const SORTS: { value: Sort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Most popular" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

export interface Filters {
  sizes: Size[];
  colors: ColorFamily[];
  maxPrice: number | null;
}

export function sortProducts(list: Product[], sort: Sort): Product[] {
  const by: Record<Sort, (a: Product, b: Product) => number> = {
    newest: (a, b) => b.releasedAt.localeCompare(a.releasedAt),
    popular: (a, b) => b.sold - a.sold,
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
  };
  return [...list].sort(by[sort]);
}

/** Size and colour are matched on the same colourway, so "Grey + XXL" means a grey XXL is in stock. */
export function filterProducts(list: Product[], f: Filters): Product[] {
  return list.filter(
    (p) =>
      (f.maxPrice === null || p.price <= f.maxPrice) &&
      p.colors.some(
        (c) =>
          (f.colors.length === 0 || f.colors.includes(c.family)) &&
          (f.sizes.length === 0 || f.sizes.some((s) => c.stock[s] > 0)),
      ),
  );
}

export function searchProducts(list: Product[], q: string): Product[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return list.filter((p) => {
    const text = [p.name, p.summary, p.description, ...p.colors.map((c) => c.name)].join(" ").toLowerCase();
    return words.every((w) => text.includes(w));
  });
}
