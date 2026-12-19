"use client";
import { useEffect, useState } from "react";
import { cart, useCart } from "@/lib/cart-store";
import type { Product } from "@/lib/types";

async function pull(signal?: AbortSignal): Promise<boolean> {
  const r = await fetch("/api/products", { signal, cache: "no-store" });
  return r.ok && cart.sync((await r.json()) as Product[]);
}

/** Cart lines checked against current prices and stock. */
export function useSyncedCart() {
  const lines = useCart();
  const [changed, setChanged] = useState(false);

  const refresh = async () => {
    if (await pull()) setChanged(true);
  };

  useEffect(() => {
    const stop = new AbortController();
    // If this fails the saved prices stay, and the order route still checks them
    pull(stop.signal).then((c) => c && setChanged(true)).catch(() => undefined);
    return () => stop.abort();
  }, []);

  return { lines, changed, refresh };
}
