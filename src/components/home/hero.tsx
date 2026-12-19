"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { ButtonLink } from "@/components/ui/button";
import { photos } from "@/lib/photos";

const ease = [0.22, 1, 0.36, 1] as const;
const words = ["Built", "for the", "streets."];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", still ? "0%" : "16%"]);

  return (
    <section ref={ref} className="relative flex h-[100svh] min-h-[36rem] items-end overflow-hidden bg-black text-white">
      <motion.div style={{ y }} className="absolute inset-0">
        {/* Wider than the screen and anchored left, which moves the figure clear of the headline */}
        <div className="absolute inset-y-0 left-0 w-[148%] max-md:hidden">
          <Image src={photos.heroWide.src} alt={photos.heroWide.alt} fill preload sizes="(min-width:768px) 148vw, 1px" className="photo object-[50%_100%]" />
        </div>
        <Image src={photos.heroTall.src} alt={photos.heroTall.alt} fill preload sizes="(min-width:768px) 1px, 100vw" className="photo object-[50%_30%] brightness-125 md:hidden" />
        <div className="absolute inset-0 bg-black/35 max-md:bg-black/15" />
      </motion.div>
      <div className="shell relative pb-[clamp(2.5rem,6vh,5rem)]">
        <h1 className="hero-title text-[clamp(3rem,8.2vw,8.75rem)] max-md:text-[13.4vw]">
          <span className="sr-only">Built for the streets.</span>
          {words.map((w, i) => (
            <span key={w} aria-hidden="true" className="-mb-[0.08em] block overflow-hidden pb-[0.08em]">
              <motion.span className="failsafe block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1.1, ease, delay: 0.15 + i * 0.1 }}>{w}</motion.span>
            </span>
          ))}
        </h1>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.65 }} className="failsafe mt-8 flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
          <p className="max-w-[34ch] text-lg leading-snug">Heavyweight hoodies in black, white and the greys between.</p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink tone="white" href="/shop" className="min-w-40">Shop now</ButtonLink>
            <ButtonLink tone="outline-white" href="#turn">See it in 360°</ButtonLink>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
