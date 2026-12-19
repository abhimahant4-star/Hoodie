"use client";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import Image from "next/image";
import { useState, type KeyboardEvent } from "react";
import { IconButton } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { ProductImage } from "@/lib/types";

const fit = (i: ProductImage) => (i.kind === "photo" ? "photo" : i.src.includes("detail") ? "object-cover" : "object-contain p-[3%]");

/** Still images in a two-column grid. Each opens in a full-size viewer. */
export function Gallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const at = open === null ? null : images[open];
  const go = (d: number) => setOpen((i) => (i === null ? i : (i + d + images.length) % images.length));
  const keys = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  };
  return (
    <>
      <ul className="grid grid-cols-2 gap-1.5 sm:gap-2">
        {images.map((img, i) => (
          <li key={img.src} className={images.length % 2 && i === images.length - 1 ? "col-span-2" : ""}>
            <button type="button" aria-label={`Enlarge: ${img.alt}`} onClick={() => setOpen(i)} className={`group relative block w-full cursor-zoom-in overflow-hidden bg-off ${images.length % 2 && i === images.length - 1 ? "aspect-[8/5]" : "aspect-[4/5]"}`}>
              <Image src={img.src} alt={img.alt} fill sizes="(min-width:1024px) 32vw, 50vw" className={`${fit(img)} transition-transform duration-700 ease-cut group-hover:scale-[1.03]`} />
            </button>
          </li>
        ))}
      </ul>
      <Modal open={open !== null} onClose={() => setOpen(null)} label={`${name} images`} variant="full" className="bg-off">
        {at && open !== null && (
          <div className="flex h-full flex-col" onKeyDown={keys}>
            <div className="flex h-16 shrink-0 items-center justify-between px-4 sm:px-6">
              <span className="text-sm tabular-nums" aria-live="polite">{open + 1} of {images.length}</span>
              <div className="flex">
                <IconButton aria-label="Previous image" onClick={() => go(-1)}><ArrowLeft className="size-5" /></IconButton>
                <IconButton aria-label="Next image" onClick={() => go(1)}><ArrowRight className="size-5" /></IconButton>
                <IconButton aria-label="Close images" data-autofocus onClick={() => setOpen(null)}><X className="size-6" /></IconButton>
              </div>
            </div>
            <div className="relative min-h-0 flex-1">
              <Image key={at.src} src={at.src} alt={at.alt} fill sizes="100vw" className={`object-contain ${at.kind === "photo" ? "grayscale" : ""}`} />
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
