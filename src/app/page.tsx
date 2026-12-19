import Image from "next/image";
import Link from "next/link";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { BestSellers } from "@/components/home/best-sellers";
import { Hero } from "@/components/home/hero";
import { Testimonials } from "@/components/home/testimonials";
import { Price } from "@/components/product/price";
import { ProductCard } from "@/components/product/product-card";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { ImageReveal, Reveal } from "@/components/ui/reveal";
import { Product360Viewer } from "@/components/viewer/product-360-viewer";
import { FREE_SHIPPING_FROM } from "@/lib/config";
import { money } from "@/lib/format";
import { photos } from "@/lib/photos";
import { getProducts } from "@/lib/products";
import { sortProducts } from "@/lib/query";

const heading = "display text-[clamp(1.875rem,3.2vw,3rem)]";

const facts = [
  { title: "380 to 520 gsm", text: "Dense cotton that keeps its shape" },
  { title: "360° view", text: "Turn every style before you buy" },
  { title: `Free shipping from ${money(FREE_SHIPPING_FROM)}`, text: "On every order, every day" },
  { title: "30-day returns", text: "Unworn, with the tags on" },
];

export const revalidate = 300;

export default async function Home() {
  const all = await getProducts();
  const featured = all.filter((p) => p.featured);
  const lead = featured[0] ?? all[0];
  const newest = sortProducts(all, "newest").slice(0, 4);
  const best = sortProducts(all, "popular").slice(0, 5);
  // Printed on the back, so turning it round shows something new
  const spin = all.find((p) => p.slug === "echo-back-print-hoodie") ?? all[0];
  const spinColor = spin?.colors[0];

  return (
    <>
      <Hero />

      <section aria-label="Why shop with us" className="border-b border-line">
        <ul className="shell grid grid-cols-2 gap-x-6 gap-y-7 py-9 lg:grid-cols-4">
          {facts.map((f) => (
            <li key={f.title}><p className="font-medium">{f.title}</p><p className="text-sm text-ink/70">{f.text}</p></li>
          ))}
        </ul>
      </section>

      {lead && (
        <section className="section" aria-labelledby="featured">
          <div className="shell">
            <Reveal className="mb-8 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2 sm:mb-10">
              <h2 id="featured" className={heading}>Featured</h2>
              <TextLink href="/shop">Shop all hoodies</TextLink>
            </Reveal>
            <div className="grid gap-x-4 gap-y-12 lg:grid-cols-2 lg:gap-x-6">
              <Link href={`/product/${lead.slug}`} className="group relative block overflow-hidden bg-black text-white max-lg:aspect-[4/5] lg:min-h-[32rem]">
                <ImageReveal className="h-full w-full max-lg:absolute! max-lg:inset-0">
                  <Image src={photos.blackBrick.src} alt={photos.blackBrick.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="photo object-[50%_85%] transition-transform duration-1000 ease-cut group-hover:scale-[1.03]" />
                </ImageReveal>
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 bg-black/70 max-[350px]:flex-wrap max-[350px]:gap-2 p-6 sm:p-8">
                  <span>
                    <span className="display-sm block text-2xl">{lead.name}</span>
                    <span className="mt-1 block text-white/80">{lead.summary}</span>
                  </span>
                  <Price price={lead.price} compareAt={lead.compareAt} className="text-lg" />
                </span>
              </Link>
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:gap-x-6">
                {all.filter((p) => p.slug !== lead.slug && !newest.includes(p)).concat(featured.filter((p) => p !== lead)).filter((p, i, a) => a.indexOf(p) === i).slice(0, 4).map((p, i) => (
                  <Reveal key={p.slug} delay={(i % 2) * 0.08}><ProductCard product={p} /></Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {spin && spinColor && (
        <section className="scroll-mt-16 bg-off" aria-labelledby="turn">
          <div className="grid items-stretch lg:grid-cols-[1fr_1.35fr]">
            <Reveal className="self-center px-[clamp(1.25rem,4vw,4rem)] py-14 lg:py-16 2xl:pl-[calc((100vw-100rem)/2+4rem)]">
              <h2 id="turn" className="display max-w-[12ch] text-[clamp(2.25rem,4.6vw,4.5rem)]">See it from every side</h2>
              <p className="mt-5 max-w-[40ch] text-lg text-ink/75">Drag the hoodie to turn it. Every style in the shop has the same full view, front to back, with zoom for the stitching.</p>
              <ButtonLink tone="outline" href={`/product/${spin.slug}`} className="mt-8">View the {spin.name}</ButtonLink>
            </Reveal>
            <Product360Viewer framesPath={spinColor.framesPath} frameCount={spinColor.frameCount} alt={`${spin.name} in ${spinColor.name}`} intro />
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="new">
        <div className="shell">
          <Reveal className="mb-8 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2 sm:mb-10">
            <h2 id="new" className={heading}>New arrivals</h2>
            <TextLink href="/new-arrivals">See everything new</TextLink>
          </Reveal>
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
            {newest.map((p, i) => <Reveal key={p.slug} delay={i * 0.07}><ProductCard product={p} /></Reveal>)}
          </div>
        </div>
      </section>

      {best.length > 0 && (
        <section className="pb-[clamp(4rem,8vw,7.5rem)]" aria-labelledby="best">
          <div className="shell">
            <Reveal className="mb-8 sm:mb-10"><h2 id="best" className={heading}>Best sellers</h2></Reveal>
            <BestSellers products={best} />
          </div>
        </section>
      )}

      <section className="bg-off" aria-label="About the brand">
        <div className="shell grid items-center gap-x-16 gap-y-12 py-[clamp(4rem,8vw,7.5rem)] lg:grid-cols-[1fr_1.2fr]">
          <ImageReveal className="aspect-[4/5]">
            <Image src={photos.cuff.src} alt={photos.cuff.alt} fill sizes="(min-width:1024px) 40vw, 100vw" className="photo" />
          </ImageReveal>
          <Reveal>
            <p className="display-sm max-w-[22ch] text-[clamp(1.75rem,3vw,2.75rem)]">We make one thing. A hoodie, cut from dense cotton, sewn to outlast the trend it came in with.</p>
            <p className="mt-6 max-w-[52ch] text-lg text-ink/75">No seasonal colours and no forty-piece collections. We keep refining the same garment: the weight of the fleece, the set of the shoulder, a hood that stands on its own.</p>
            <TextLink href="/about" className="mt-6">Read our story</TextLink>
          </Reveal>
        </div>
      </section>

      <section aria-label="Worn on the street" className="grid grid-cols-2 gap-1 bg-white py-1 lg:grid-cols-4 lg:grid-rows-2">
        {[
          { p: photos.garage, c: "col-span-2 aspect-square lg:row-span-2 lg:aspect-auto" },
          { p: photos.concrete, c: "aspect-[4/5]" },
          { p: photos.shield, c: "aspect-[4/5]" },
          { p: photos.back, c: "col-span-2 aspect-[16/10]" },
        ].map(({ p, c }, i) => (
          <ImageReveal key={p.src} className={c} delay={i * 0.08}>
            <Image src={p.src} alt={p.alt} fill sizes={i === 0 || i === 3 ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, 50vw"} className="photo" />
          </ImageReveal>
        ))}
      </section>

      <section className="section shell" aria-labelledby="reviews">
        <h2 id="reviews" className={`${heading} mb-8 sm:mb-10`}>What people say</h2>
        <Testimonials />
      </section>

      <section className="bg-black text-white" aria-labelledby="news">
        <div className="shell grid items-end gap-12 py-[clamp(4rem,7vw,6.5rem)] lg:grid-cols-2">
          <Reveal>
            <h2 id="news" className="display text-[clamp(1.875rem,3.2vw,3rem)]">Know before the drop</h2>
            <p className="mt-4 max-w-md text-lg text-white/75">One email when something new lands. Nothing else.</p>
          </Reveal>
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}
