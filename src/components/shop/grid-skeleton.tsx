import { ProductCardSkeleton } from "@/components/product/product-card";

export function GridSkeleton() {
  return (
    <div className="shell grid grid-cols-2 gap-x-4 gap-y-12 pb-24 pt-8 lg:grid-cols-3 lg:gap-x-6" role="status" aria-label="Loading hoodies">
      {Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} />)}
    </div>
  );
}
