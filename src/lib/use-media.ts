"use client";
import { useCallback, useSyncExternalStore } from "react";

export function useMedia(query: string): boolean {
  const sub = useCallback(
    (cb: () => void) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(sub, () => window.matchMedia(query).matches, () => false);
}
