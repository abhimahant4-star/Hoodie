import type { ColorFamily, Product, ProductColor, ProductImage, Size } from "./types";
import { assetPath, backFrame, framePath } from "./frames";
import { photos } from "./photos";

/**
 * Sample catalogue. Used directly when MONGODB_URI is unset and as the seed for
 * `POST /api/admin/seed` when it is set.
 */

export const FRAME_COUNT = 36;

const palette: Record<string, { name: string; family: ColorFamily; swatch: string }> = {
  black: { name: "Black", family: "Black", swatch: "#0b0b0b" },
  charcoal: { name: "Charcoal", family: "Charcoal", swatch: "#464647" },
  grey: { name: "Ash Grey", family: "Grey", swatch: "#a3a3a4" },
  stone: { name: "Stone", family: "Stone", swatch: "#cbc9c4" },
  white: { name: "White", family: "White", swatch: "#ffffff" },
};

const full: Record<Size, number> = { S: 14, M: 22, L: 25, XL: 18, XXL: 9 };

function color(
  product: string,
  key: keyof typeof palette & string,
  opts: { root?: boolean; name?: string; stock?: Partial<Record<Size, number>>; photo?: ProductImage } = {},
): ProductColor {
  const folder = `/products/${product}${opts.root ? "" : `/${key}`}`;
  const name = opts.name ?? palette[key].name;
  const images: ProductImage[] = [
    { src: framePath(folder, 1), alt: `${name} hoodie, front`, kind: "cutout" },
    { src: framePath(folder, backFrame(FRAME_COUNT)), alt: `${name} hoodie, back`, kind: "cutout" },
    { src: assetPath(folder, "detail-hood"), alt: "Close view of the hood, eyelets and drawcords", kind: "cutout" },
    { src: assetPath(folder, "detail-pocket"), alt: "Close view of the pocket stitching and ribbed hem", kind: "cutout" },
  ];
  if (opts.photo) images.splice(1, 0, opts.photo);
  return {
    slug: key,
    name,
    family: palette[key].family,
    swatch: palette[key].swatch,
    framesPath: folder,
    frameCount: FRAME_COUNT,
    images,
    stock: { ...full, ...opts.stock },
  };
}

const worn = (photo: { src: string; alt: string }): ProductImage => ({ ...photo, kind: "photo" });

export const catalogue: Product[] = [
  {
    slug: "core-heavyweight-hoodie",
    name: "Core Heavyweight",
    summary: "480 gsm brushed cotton pullover",
    description:
      "The one everything else is measured against. A dense 480 gsm loopback, brushed inside, cut with a dropped shoulder and a hood that holds its shape up or down. No graphics.",
    price: 148,
    fabric: ["480 gsm brushed-back fleece", "100% cotton body", "2×2 rib with 5% elastane", "Garment washed to limit shrinkage"],
    fit: "Relaxed. Take your usual size.",
    colors: [
      color("hoodie-1", "black", { root: true, photo: worn(photos.blackBrick) }),
      color("hoodie-1", "white", { photo: worn(photos.whiteWall) }),
      color("hoodie-1", "grey", { stock: { XXL: 0 } }),
    ],
    featured: true,
    sold: 1840,
    releasedAt: "2026-03-02",
  },
  {
    slug: "after-dark-oversized",
    name: "After Dark Oversized",
    summary: "Oversized pullover, crescent back print",
    description:
      "A wider block with extra length through the sleeve. Small crescent at the chest, the full moon phase across the back in a high-density screen print.",
    price: 178,
    compareAt: 210,
    fabric: ["420 gsm loopback French terry", "100% cotton", "High-density water-based print", "Double-layer hood"],
    fit: "Oversized. Size down for a regular fit.",
    colors: [color("hoodie-2", "black", { root: true, stock: { S: 3 } }), color("hoodie-2", "charcoal", { stock: { M: 0 } })],
    featured: true,
    sold: 1325,
    releasedAt: "2026-11-20",
  },
  {
    slug: "transit-zip-hoodie",
    name: "Transit Zip",
    summary: "Full-zip hoodie, two-way metal zip",
    description:
      "Made for moving between places. A two-way metal zip runs from hem to collar, with a split front pocket deep enough for a phone and a passport.",
    price: 168,
    fabric: ["400 gsm brushed-back fleece", "80% cotton, 20% recycled polyester", "Two-way metal zip", "Bonded pocket edges"],
    fit: "Regular. Take your usual size.",
    colors: [color("hoodie-3", "charcoal", { root: true }), color("hoodie-3", "black", { stock: { L: 2 } })],
    featured: false,
    sold: 960,
    releasedAt: "2026-06-14",
  },
  {
    slug: "statement-logo-hoodie",
    name: "Statement Logo",
    summary: "Midweight pullover, chest print",
    description:
      "The name, large, once. Printed across the chest in a flat matte ink that softens with the fabric instead of cracking over it.",
    price: 138,
    compareAt: 165,
    fabric: ["380 gsm loopback French terry", "100% cotton", "Matte water-based print", "Self-fabric hood lining"],
    fit: "Relaxed. Take your usual size.",
    colors: [color("hoodie-4", "white", { root: true }), color("hoodie-4", "black")],
    featured: true,
    sold: 1510,
    releasedAt: "2026-05-08",
  },
  {
    slug: "cropped-boxy-hoodie",
    name: "Cropped Boxy",
    summary: "Shortened body, wide sleeve",
    description:
      "Sits at the waist with width kept through the chest and arms. The shorter body keeps the proportions sharp over wide trousers.",
    price: 132,
    fabric: ["420 gsm brushed-back fleece", "100% cotton", "Deep ribbed hem", "Flatlock side seams"],
    fit: "Cropped and wide. Size up for more length.",
    colors: [color("hoodie-5", "grey", { root: true, stock: { S: 0 } }), color("hoodie-5", "black")],
    featured: false,
    sold: 720,
    releasedAt: "2026-10-03",
  },
  {
    slug: "echo-back-print-hoodie",
    name: "Echo Back Print",
    summary: "Heavyweight pullover, repeated back print",
    description:
      "A small mark on the front. Turn round and the name repeats five times down the back, fading a step with each line.",
    price: 158,
    fabric: ["460 gsm brushed-back fleece", "100% cotton", "Five-pass tonal screen print", "Reinforced neck tape"],
    fit: "Relaxed. Take your usual size.",
    colors: [color("hoodie-6", "black", { root: true }), color("hoodie-6", "white", { stock: { XL: 0, XXL: 0 } })],
    featured: true,
    sold: 1190,
    releasedAt: "2026-11-28",
  },
  {
    slug: "contrast-raglan-hoodie",
    name: "Contrast Raglan",
    summary: "Two-tone pullover, black sleeves and hood",
    description:
      "Pale body, black hood and sleeves, white cords. The panels are dyed before they are sewn, so the line between them stays clean.",
    price: 164,
    compareAt: 190,
    fabric: ["420 gsm loopback French terry", "100% cotton", "Piece-dyed contrast panels", "Braided cotton cords"],
    fit: "Relaxed. Take your usual size.",
    colors: [
      color("hoodie-7", "white", { root: true, name: "White / Black" }),
      color("hoodie-7", "grey", { name: "Ash / Black", stock: { L: 0 } }),
    ],
    featured: false,
    sold: 640,
    releasedAt: "2026-12-04",
  },
  {
    slug: "zero-one-zip-hoodie",
    name: "01 Heavyweight Zip",
    summary: "520 gsm full-zip, numbered back",
    description:
      "The heaviest fleece we cut. Wears like a jacket, zips like a hoodie, with the 01 stamped across the shoulders.",
    price: 188,
    fabric: ["520 gsm brushed-back fleece", "100% cotton", "Metal zip with storm placket", "Triple-needle seams"],
    fit: "Oversized. Size down for a regular fit.",
    colors: [color("hoodie-8", "black", { root: true }), color("hoodie-8", "stone", { stock: { S: 0, M: 4 } })],
    featured: false,
    sold: 875,
    releasedAt: "2026-12-11",
  },
];
