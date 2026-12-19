import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product/product-card";
import { ProductView } from "@/components/product/product-view";
import { Reveal } from "@/components/ui/reveal";
import { brand, siteUrl } from "@/lib/config";
import { stockOf } from "@/lib/format";
import { getProduct, getProducts } from "@/lib/products";
import { sortProducts } from "@/lib/query";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ color?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return { title: "Not found" };
  return { title: p.name, description: p.description, alternates: { canonical: `/product/${p.slug}` }, openGraph: { images: [p.colors[0].images[0].src] } };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ slug }, { color }] = await Promise.all([params, searchParams]);
  const p = await getProduct(slug);
  if (!p) notFound();
  const related = sortProducts((await getProducts()).filter((x) => x.slug !== slug), "popular").slice(0, 4);
  const initial = p.colors.find((c) => c.slug === color)?.slug ?? p.colors[0].slug;

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description,
    image: p.colors[0].images.map((i) => new URL(i.src, siteUrl).href), brand: { "@type": "Brand", name: brand.name },
    offers: { "@type": "Offer", priceCurrency: "USD", price: p.price, availability: `https://schema.org/${stockOf(p) ? "InStock" : "OutOfStock"}` },
  };

  return (
    <div className="pb-[clamp(4rem,8vw,7.5rem)] pt-25 lg:pt-31">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="shell"><ProductView key={p.slug} product={p} initialColor={initial} /></div>
      <section className="shell pt-[clamp(4rem,8vw,7.5rem)]" aria-labelledby="related">
        <h2 id="related" className="display mb-8 text-[clamp(1.875rem,3.2vw,3rem)]">You may also like</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
          {related.map((x, i) => <Reveal key={x.slug} delay={i * 0.06}><ProductCard product={x} /></Reveal>)}
        </div>
      </section>
    </div>
  );
}
