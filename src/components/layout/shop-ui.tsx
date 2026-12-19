"use client";
import { MotionConfig } from "framer-motion";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { QuickView } from "@/components/product/quick-view";
import { cart } from "@/lib/cart-store";
import type { CartLine, Product } from "@/lib/types";

interface ShopUI {
  /** Adds to the bag and opens it. Returns false when there was no stock left to add. */
  addToBag: (line: CartLine) => boolean;
  openBag: () => void;
  quickView: (product: Product, color: string) => void;
}

const Ctx = createContext<ShopUI | null>(null);

export function useShopUI() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useShopUI must be used inside ShopUIProvider");
  return v;
}

export function ShopUIProvider({ children }: { children: ReactNode }) {
  const [bag, setBag] = useState(false);
  const [quick, setQuick] = useState<{ product: Product; color: string } | null>(null);

  // Tells the CSS failsafe that animations are running
  useEffect(() => {
    document.documentElement.dataset.ready = "";
  }, []);

  const addToBag = useCallback((line: CartLine) => {
    const added = cart.add(line);
    if (!added) return false;
    setQuick(null);
    setBag(true);
    return true;
  }, []);

  const value = useMemo<ShopUI>(
    () => ({ addToBag, openBag: () => setBag(true), quickView: (product, color) => setQuick({ product, color }) }),
    [addToBag],
  );

  return (
    <MotionConfig reducedMotion="user">
      <Ctx.Provider value={value}>
        {children}
        <QuickView item={quick} onClose={() => setQuick(null)} />
        <CartDrawer open={bag} onClose={() => setBag(false)} />
      </Ctx.Provider>
    </MotionConfig>
  );
}
