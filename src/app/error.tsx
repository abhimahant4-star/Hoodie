"use client";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="shell flex min-h-[85dvh] flex-col items-start justify-center gap-8 pt-20">
      <h1 className="display text-[clamp(2.5rem,8vw,7rem)]">This page didn’t load</h1>
      <p className="max-w-md text-lg text-ink/80">Something failed on our side. Your bag is safe.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
