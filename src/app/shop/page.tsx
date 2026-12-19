import type { Metadata } from "next";
import { Suspense } from "react";
import { GridSkeleton } from "@/components/shop/grid-skeleton";
import { ShopView } from "@/components/shop/shop-view";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = { title: "Shop hoodies", description: "Every hoodie we make. Filter by size, colour and price." };
export const revalidate = 300;

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <>
      <h1 className="display shell pb-6 pt-36 text-[clamp(2.5rem,6vw,5rem)]">Hoodies</h1>
      <Suspense fallback={<GridSkeleton />}><ShopView products={products} /></Suspense>
    </>
  );
}
