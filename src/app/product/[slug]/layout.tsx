import { notFound } from "next/navigation";
import { getProduct } from "@/lib/products";

/** Checked here, above loading.tsx, so an unknown hoodie returns a real 404 status before anything streams. */
export default async function ProductLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  if (!(await getProduct((await params).slug))) notFound();
  return children;
}
