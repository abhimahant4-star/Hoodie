"use client";
import { useState, type FormEvent } from "react";
import type { z } from "zod";
import { fieldErrors, type FieldErrors } from "@/lib/validation";

type State = "idle" | "sending" | "done";

/** Validates with the same schema the API uses, posts JSON, and maps errors back to fields. */
export function useSubmit<S extends z.ZodType>(url: string, schema: S, build: (data: z.output<S>) => unknown = (d) => d) {
  const [state, setState] = useState<State>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");

  const focusFirst = (form: HTMLFormElement, e: FieldErrors) => {
    const first = [...form.elements].find((x) => x instanceof HTMLElement && e[x.getAttribute("name") ?? ""]);
    (first as HTMLElement | undefined)?.focus();
  };

  async function submit(e: FormEvent<HTMLFormElement>): Promise<{ status: number; body: Record<string, unknown> } | null> {
    e.preventDefault();
    if (state === "sending") return null;
    const form = e.currentTarget;
    const parsed = schema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) {
      const f = fieldErrors(parsed.error);
      setErrors(f);
      setMessage("");
      focusFirst(form, f);
      return null;
    }
    setErrors({});
    setMessage("");
    setState("sending");
    try {
      const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(build(parsed.data)) });
      const body = (await r.json().catch(() => ({}))) as Record<string, unknown>;
      if (r.ok) {
        setState("done");
      } else {
        const f = (body.fields ?? {}) as FieldErrors;
        setErrors(f);
        setMessage(typeof body.message === "string" ? body.message : "Something went wrong on our side. Try again in a minute.");
        setState("idle");
        focusFirst(form, f);
      }
      return { status: r.status, body };
    } catch {
      setMessage("We couldn’t reach the server. Check your connection and try again.");
      setState("idle");
      return null;
    }
  }

  return { submit, state, errors, message, reset: () => setState("idle") };
}
