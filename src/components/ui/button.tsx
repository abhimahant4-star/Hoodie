import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Tone = "black" | "white" | "outline" | "outline-white";

const base =
  "group relative isolate inline-flex min-h-13 items-center justify-center gap-3 overflow-hidden border px-8 text-center text-[0.9375rem] font-medium transition-[color,opacity,transform] duration-300 ease-cut active:scale-[0.985] disabled:opacity-45 disabled:active:scale-100 " +
  // A solid panel wipes up from the bottom edge on hover
  "before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:transition-transform before:duration-500 before:ease-cut enabled:hover:before:scale-y-100 [a&]:hover:before:scale-y-100";

const tones: Record<Tone, string> = {
  black: "border-black bg-black text-white before:bg-white enabled:hover:text-black [a&]:hover:text-black",
  white: "border-white bg-white text-black before:bg-black enabled:hover:text-white [a&]:hover:text-white",
  outline: "border-black text-black before:bg-black enabled:hover:text-white [a&]:hover:text-white",
  "outline-white": "border-white text-white before:bg-white enabled:hover:text-black [a&]:hover:text-black",
};

export const buttonClass = (tone: Tone = "black", extra = "") => `${base} ${tones[tone]} ${extra}`;

export function Button({ tone = "black", className = "", type = "button", ...props }: ComponentProps<"button"> & { tone?: Tone }) {
  return <button type={type} className={buttonClass(tone, className)} {...props} />;
}

export function ButtonLink({ tone = "black", className = "", ...props }: ComponentProps<typeof Link> & { tone?: Tone }) {
  return <Link className={buttonClass(tone, className)} {...props} />;
}

export function TextLink({ className = "", children, ...props }: ComponentProps<typeof Link> & { children: ReactNode }) {
  return (
    <Link
      className={`inline-flex min-h-11 items-center font-medium underline decoration-1 underline-offset-[6px] transition-[text-underline-offset] duration-300 hover:underline-offset-[10px] ${className}`}
      {...props}
    >
      {children}
    </Link>
  );
}

export function IconButton({ className = "", type = "button", ...props }: ComponentProps<"button"> & { "aria-label": string }) {
  return (
    <button
      type={type}
      className={`relative inline-flex size-11 shrink-0 items-center justify-center transition-opacity duration-200 hover:opacity-60 disabled:opacity-30 ${className}`}
      {...props}
    />
  );
}
