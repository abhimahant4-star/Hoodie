import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { ImageReveal, Reveal } from "@/components/ui/reveal";
import { photos } from "@/lib/photos";

export const metadata: Metadata = { title: "About us", description: "Why we make one garment, and how we make it." };

const craft = [
  { title: "Dense cotton", text: "Our fleece runs from 380 to 520 gsm. The weight gives a hoodie its drape, and it keeps the shoulder line from collapsing after a month of wear." },
  { title: "A hood with structure", text: "Two layers of the body fabric, joined at a centre seam. It stands up in wind and sits flat against your back when you take it down." },
  { title: "Seams that stay put", text: "Twin-needle stitching at the pocket, hem and hood. Ribbing with a little elastane in it, so the cuffs go back to shape after you push them up." },
];

export default function AboutPage() {
  return (
    <div className="pt-36">
      <div className="shell">
        <h1 className="display max-w-[12ch] text-[clamp(2.5rem,7vw,6rem)]">One garment. Done properly.</h1>
        <p className="mb-14 mt-10 max-w-2xl text-xl leading-relaxed text-ink/80 lg:ml-auto">A hoodie is what you put on when nobody told you what to wear. We think that makes it the most honest thing in the wardrobe, and worth the same care as a tailored coat.</p>
      </div>
      <ImageReveal className="aspect-[4/5] w-full sm:aspect-[16/10] lg:aspect-[21/10]">
        <Image src={photos.heroWide.src} alt={photos.heroWide.alt} fill preload sizes="100vw" className="photo object-[50%_100%]" />
      </ImageReveal>

      <section className="section shell grid gap-x-16 gap-y-14 lg:grid-cols-[1fr_1.1fr]">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="display text-[clamp(1.875rem,3.2vw,3rem)]">Our story</h2>
          <div className="mt-8 max-w-[60ch] space-y-5 text-lg text-ink/80">
            <p>It started with a complaint. Every hoodie we owned had gone thin at the elbow, wavy at the hem and limp at the hood within a year.</p>
            <p>So we took the good ones apart to see what they had in common. The answer was never a logo. It was heavier cotton, shorter stitches, and someone deciding not to save a little on the ribbing.</p>
            <p>We still work that way. Each style stays in the range until we find a better version of it, and then that version takes its place.</p>
          </div>
        </Reveal>
        <div className="grid grid-cols-6 gap-3">
          <ImageReveal className="col-span-6 aspect-[4/5]"><Image src={photos.dusk.src} alt={photos.dusk.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="photo" /></ImageReveal>
          <ImageReveal className="col-span-3 aspect-[3/4]"><Image src={photos.hooded.src} alt={photos.hooded.alt} fill sizes="(min-width:1024px) 25vw, 50vw" className="photo" /></ImageReveal>
          <ImageReveal className="col-span-3 aspect-[3/4]" delay={0.08}><Image src={photos.whiteStudio.src} alt={photos.whiteStudio.alt} fill sizes="(min-width:1024px) 25vw, 50vw" className="photo object-top" /></ImageReveal>
        </div>
      </section>

      <section className="bg-black text-white">
        <div className="section shell">
          <Reveal><h2 className="display max-w-[14ch] text-[clamp(2rem,4.4vw,4rem)]">Comfort you can feel the weight of</h2></Reveal>
          <div className="mt-16 grid gap-x-16 gap-y-14 lg:grid-cols-[1fr_1.1fr]">
            <ImageReveal className="aspect-square"><Image src={photos.cuff.src} alt={photos.cuff.alt} fill sizes="(min-width:1024px) 45vw, 100vw" className="photo" /></ImageReveal>
            <dl className="self-center">
              {craft.map((c) => (
                <div key={c.title} className="border-t border-white/30 py-8">
                  <dt className="display-sm text-xl">{c.title}</dt>
                  <dd className="mt-3 max-w-[56ch] text-white/80">{c.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="section shell grid items-center gap-12 lg:grid-cols-2">
        <ImageReveal className="aspect-[4/5]"><Image src={photos.floating.src} alt={photos.floating.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="photo" /></ImageReveal>
        <Reveal>
          <p className="display-sm max-w-[18ch] text-[clamp(1.75rem,3vw,2.75rem)]">Black, white, and the greys between. The rest is up to whoever’s wearing it.</p>
          <ButtonLink href="/shop" className="mt-10">Shop hoodies</ButtonLink>
        </Reveal>
      </section>
    </div>
  );
}
