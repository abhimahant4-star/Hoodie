import type { Metadata } from "next";
import Image from "next/image";
import { ProductCard } from "@/components/product/product-card";
import { ButtonLink } from "@/components/ui/button";
import { ImageReveal, Reveal } from "@/components/ui/reveal";
import { photos } from "@/lib/photos";
import { getProducts } from "@/lib/products";
import { sortProducts } from "@/lib/query";

export const metadata: Metadata = { title: "New arrivals", description: "The latest hoodies, newest first." };
export const revalidate = 300;

export default async function NewArrivals() {
  const newest = sortProducts(await getProducts(), "newest").slice(0, 5);
  const [first, ...rest] = newest;
  return (
    <div className="pb-[clamp(4rem,8vw,7.5rem)]">
      <h1 className="display shell pb-8 pt-36 text-[clamp(2.5rem,6vw,5rem)]">New arrivals</h1>
      {first && (
        <div className="shell grid gap-x-6 gap-y-12 lg:grid-cols-[1.62fr_1fr]">
          <ImageReveal className="aspect-[4/5] lg:aspect-auto lg:min-h-[40rem]">
            <Image src={photos.heroTall.src} alt={photos.heroTall.alt} fill preload sizes="(min-width:1024px) 60vw, 100vw" className="photo brightness-125" />
          </ImageReveal>
          <Reveal><ProductCard product={first} priority sizes="(min-width:1024px) 36vw, 100vw" /></Reveal>
        </div>
      )}
      <div className="shell mt-14 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
        {rest.map((p, i) => <Reveal key={p.slug} delay={i * 0.06}><ProductCard product={p} /></Reveal>)}
      </div>
      <div className="shell mt-16"><ButtonLink tone="outline" href="/shop">Shop all hoodies</ButtonLink></div>
    </div>
  );
}
