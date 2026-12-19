export const SIZES = ["S", "M", "L", "XL", "XXL"] as const;
export type Size = (typeof SIZES)[number];

/** Colour families used by the shop filter. */
export const COLOR_FAMILIES = ["Black", "Charcoal", "Grey", "Stone", "White"] as const;
export type ColorFamily = (typeof COLOR_FAMILIES)[number];

export interface ProductImage {
  src: string;
  alt: string;
  /** `cutout` is a transparent studio frame, `photo` is full-bleed photography. */
  kind: "cutout" | "photo";
}

export interface ProductColor {
  slug: string;
  name: string;
  family: ColorFamily;
  swatch: string;
  /** Folder holding the 360° sequence: 01.webp, 02.webp and so on. */
  framesPath: string;
  frameCount: number;
  /** Still images shown under the viewer. */
  images: ProductImage[];
  stock: Record<Size, number>;
}

export interface Product {
  slug: string;
  name: string;
  /** Short factual line shown under the name. */
  summary: string;
  description: string;
  price: number;
  compareAt?: number;
  fabric: string[];
  fit: string;
  colors: ProductColor[];
  featured: boolean;
  /** Units sold. Drives the popularity sort and the best-seller list. */
  sold: number;
  releasedAt: string;
}

export interface CartLine {
  slug: string;
  color: string;
  size: Size;
  qty: number;
  /** Display snapshot, refreshed from the catalogue when the cart opens. */
  name: string;
  colorName: string;
  price: number;
  image: string;
  stock: number;
}

export interface OrderLine {
  slug: string;
  name: string;
  color: string;
  size: Size;
  qty: number;
  price: number;
}

export interface Totals {
  subtotal: number;
  shipping: number;
  total: number;
}
