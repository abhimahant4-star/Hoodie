"use client";
import { useEffect, useRef, useState } from "react";

export interface Frames {
  /** Loaded frames by index. Holes are frames that are still loading or failed. */
  images: React.RefObject<(HTMLImageElement | undefined)[]>;
  loaded: number;
  settled: number;
  total: number;
}

/** Every 6th frame first, then the gaps, so the product can be turned long before everything has arrived. */
function loadOrder(n: number): number[] {
  const order: number[] = [];
  const seen = new Set<number>();
  for (const step of [6, 3, 1]) for (let i = 0; i < n; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
  return order;
}

const PARALLEL = 6;

/** Loads a sequence. Remount (via `key`) to switch to another one. */
export function useFrames(urls: string[], enabled: boolean): Frames {
  const images = useRef<(HTMLImageElement | undefined)[]>([]);
  const [count, setCount] = useState({ loaded: 0, settled: 0 });
  const key = urls.join("|");

  useEffect(() => {
    if (!enabled) return;
    const list = key.split("|");
    const queue = loadOrder(list.length);
    const store: (HTMLImageElement | undefined)[] = new Array(list.length);
    images.current = store;
    let live = true;
    let loaded = 0;
    let settled = 0;

    const next = async (): Promise<void> => {
      const i = queue.shift();
      if (i === undefined || !live) return;
      const img = new Image();
      const ok = await new Promise<boolean>((done) => {
        img.onload = () => done(true);
        img.onerror = () => done(false);
        img.src = list[i];
      });
      // A missing frame is skipped; the nearest one stands in for it.
      if (ok) {
        store[i] = img;
        loaded++;
        // Warm the decoder so the first turn is smooth. Not awaited: browsers stall it in background tabs.
        void img.decode().catch(() => undefined);
      }
      settled++;
      if (live) setCount({ loaded, settled });
      return next();
    };
    for (let w = 0; w < PARALLEL; w++) void next();
    return () => {
      live = false;
    };
  }, [key, enabled]);

  return { images, ...count, total: urls.length };
}

/** Closest loaded frame, searching both ways round the circle. */
export function nearest(images: (HTMLImageElement | undefined)[], index: number, total: number) {
  for (let d = 0; d <= total / 2; d++) {
    const hit = images[(index + d) % total] ?? images[(index - d + total) % total];
    if (hit) return hit;
  }
  return undefined;
}
