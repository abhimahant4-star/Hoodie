"use client";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { newsletterSchema } from "@/lib/validation";
import { useSubmit } from "./use-submit";

export function NewsletterForm() {
  const { submit, state, errors, message } = useSubmit("/api/newsletter", newsletterSchema);
  if (state === "done")
    return <motion.p role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="display-sm text-2xl">You’re on the list.</motion.p>;
  const note = errors.email || message;
  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="news-email" className="text-sm font-medium">Email address</label>
      <div className="flex">
        <input id="news-email" name="email" type="email" autoComplete="email" placeholder="name@example.com" aria-invalid={errors.email ? true : undefined} aria-describedby="news-note" className="field h-16 min-w-0 flex-1 text-lg" />
        <button type="submit" disabled={state === "sending"} aria-label="Sign up" className="group inline-flex size-16 shrink-0 items-center justify-center bg-white text-black transition-colors hover:bg-line disabled:opacity-60">
          <ArrowRight className="size-6 transition-transform duration-300 ease-cut group-hover:translate-x-1" />
        </button>
      </div>
      <p id="news-note" role="status" className="min-h-6 pt-2 text-sm font-medium">{note}</p>
    </form>
  );
}
