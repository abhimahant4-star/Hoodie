"use client";
import { motion } from "framer-motion";
import { useEffect, type ReactNode } from "react";

// The first page arrives from the server fully visible. Only later navigations fade.
let navigated = false;

export default function Template({ children }: { children: ReactNode }) {
  useEffect(() => {
    navigated = true;
  }, []);
  return (
    <motion.div initial={navigated ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.5, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}
