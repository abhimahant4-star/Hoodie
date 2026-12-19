"use client";
import { AnimatePresence, motion, type TargetAndTransition } from "framer-motion";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

type Variant = "center" | "right" | "left" | "top" | "full";

const ease = [0.22, 1, 0.36, 1] as const;

const panels: Record<Variant, { className: string; from: TargetAndTransition; to: TargetAndTransition }> = {
  center: {
    className: "m-auto max-h-[92dvh] w-[min(64rem,calc(100vw-2rem))] overflow-y-auto bg-white",
    from: { opacity: 0, y: 32 },
    to: { opacity: 1, y: 0 },
  },
  right: { className: "ml-auto h-dvh w-[min(30rem,100vw)] bg-white", from: { x: "100%" }, to: { x: 0 } },
  left: { className: "mr-auto h-dvh w-[min(26rem,100vw)] bg-white", from: { x: "-100%" }, to: { x: 0 } },
  top: { className: "mb-auto max-h-dvh w-full overflow-y-auto bg-white", from: { y: "-100%" }, to: { y: 0 } },
  full: { className: "size-full", from: { opacity: 0 }, to: { opacity: 1 } },
};

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

// Open dialogs, innermost last. Only the top one reacts to Escape and Tab.
const stack: symbol[] = [];

function Panel({ label, variant, onClose, children, className = "" }: Omit<ModalProps, "open">) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    const id = Symbol();
    const before = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    stack.push(id);
    if (stack.length === 1) {
      root.style.setProperty("padding-right", `${window.innerWidth - root.clientWidth}px`);
      root.style.overflow = "hidden";
    }
    const panel = ref.current;
    (panel?.querySelector<HTMLElement>("[data-autofocus]") ?? panel)?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (stack.at(-1) !== id || !panel) return;
      if (e.key === "Escape") {
        e.preventDefault();
        close.current();
      }
      if (e.key === "Tab") {
        const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.offsetParent !== null);
        const first = items[0];
        const last = items.at(-1);
        const at = document.activeElement;
        if (!first || !last) e.preventDefault();
        else if (e.shiftKey && (at === first || at === panel)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && at === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      stack.splice(stack.indexOf(id), 1);
      if (stack.length === 0) {
        root.style.overflow = "";
        root.style.removeProperty("padding-right");
      }
      before?.focus({ preventScroll: true });
    };
  }, []);

  const v = panels[variant ?? "center"];
  return (
    <div className="fixed inset-0 z-50 flex">
      <motion.div
        className="absolute inset-0 bg-black/60"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
        onClick={onClose}
      />
      <motion.div
        ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}
        className={`relative text-ink outline-none ${v.className} ${className}`}
        initial={v.from} animate={v.to} exit={v.from} transition={{ duration: 0.45, ease }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  label: string;
  variant?: Variant;
  className?: string;
  children: ReactNode;
}

const never = () => () => {};

export function Modal({ open, ...rest }: ModalProps) {
  const client = useSyncExternalStore(never, () => true, () => false);
  if (!client) return null;
  return createPortal(<AnimatePresence>{open && <Panel key="panel" {...rest} />}</AnimatePresence>, document.body);
}
