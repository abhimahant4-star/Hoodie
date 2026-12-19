"use client";
import { AnimatePresence, motion } from "framer-motion";
import { lineId } from "@/lib/cart-store";
import type { CartLine } from "@/lib/types";
import { LineRow } from "./line-row";

export function Lines({ lines, onNavigate, large }: { lines: CartLine[]; onNavigate?: () => void; large?: boolean }) {
  return (
    <ul>
      <AnimatePresence initial={false}>
        {lines.map((l) => (
          <motion.li
            key={lineId(l)} className="overflow-hidden border-b border-line"
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <LineRow line={l} onNavigate={onNavigate} large={large} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
