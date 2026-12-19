import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="shell flex min-h-[85dvh] flex-col items-start justify-center gap-8 pt-20">
      <h1 className="display text-[clamp(3rem,10vw,9rem)]">Wrong street</h1>
      <p className="max-w-md text-lg text-ink/80">This page doesn’t exist, or the hoodie it showed has left the range.</p>
      <ButtonLink href="/shop">Shop hoodies</ButtonLink>
    </div>
  );
}
