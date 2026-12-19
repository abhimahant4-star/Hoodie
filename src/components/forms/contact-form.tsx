"use client";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { contactSchema } from "@/lib/validation";
import { Field } from "./field";
import { useSubmit } from "./use-submit";

export function ContactForm() {
  const { submit, state, errors, message, reset } = useSubmit("/api/contact", contactSchema);
  if (state === "done")
    return (
      <motion.div role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="border-t-2 border-black pt-8">
        <p className="display-sm text-3xl">Message sent.</p>
        <p className="mb-8 mt-3 max-w-md text-ink/75">We’ll reply to the email address you gave us.</p>
        <Button tone="outline" onClick={reset}>Send another message</Button>
      </motion.div>
    );
  return (
    <form onSubmit={submit} noValidate className="grid gap-8 sm:grid-cols-2">
      <Field label="Name" name="name" autoComplete="name" error={errors.name} className="sm:col-span-2" />
      <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
      <Field label="Phone" name="phone" type="tel" autoComplete="tel" optional error={errors.phone} />
      <Field label="Message" name="message" rows={5} error={errors.message} className="sm:col-span-2" />
      <div className="sm:col-span-2">
        <Button type="submit" disabled={state === "sending"} className="w-full sm:w-auto sm:min-w-56">{state === "sending" ? "Sending" : "Send message"}</Button>
        <p role="alert" className="min-h-6 pt-3 text-sm font-medium">{message}</p>
      </div>
    </form>
  );
}
