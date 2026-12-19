"use client";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Content is visible by default. Only blocks still below the screen when the page starts are
 * hidden, then eased in as they arrive, so nothing can stay blank if a script is slow or fails.
 */
function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.reveal = "wait";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.reveal = "in";
        io.disconnect();
      },
      // The tall top margin means anything already scrolled past counts as seen
      { rootMargin: "100000px 0px -5% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.reveal;
    };
  }, []);
  return ref;
}

interface Props {
  children: ReactNode;
  /** Seconds to wait, for staggering items in a row. */
  delay?: number;
  className?: string;
}

const wait = (delay: number) => ({ "--reveal-delay": `${delay}s` }) as CSSProperties;

/** Fades a block up once as it scrolls into view. */
export function Reveal({ children, delay = 0, className = "" }: Props) {
  return <div ref={useReveal()} style={wait(delay)} className={`reveal ${className}`}>{children}</div>;
}

/** Fades an image in while it settles from a slight zoom. */
export function ImageReveal({ children, delay = 0, className = "" }: Props) {
  return (
    <div ref={useReveal()} style={wait(delay)} className={`reveal-image relative overflow-hidden bg-line ${className}`}>
      <div className="absolute inset-0">{children}</div>
    </div>
  );
}
