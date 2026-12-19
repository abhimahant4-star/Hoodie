import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import type { z } from "zod";
import { hasDb } from "./db";
import { fieldErrors } from "./validation";

export const fail = (status: number, message: string, fields?: Record<string, string>) =>
  Response.json({ message, fields }, { status });

type Parsed<T> = { data: T; error?: undefined } | { data?: undefined; error: Response };

export async function parseBody<S extends z.ZodType>(req: Request, schema: S): Promise<Parsed<z.output<S>>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { error: fail(400, "The request was not valid JSON.") };
  }
  const r = schema.safeParse(body);
  if (!r.success) return { error: fail(422, "Check the highlighted fields.", fieldErrors(r.error)) };
  return { data: r.data };
}

const sha = (s: string) => createHash("sha256").update(s).digest();

/** Admin routes need a bearer key and a database. Swap this for real sessions when the dashboard is built. */
export function adminGuard(req: Request, { db = true } = {}): Response | null {
  const key = process.env.ADMIN_API_KEY;
  if (!key) return fail(503, "Admin API is disabled. Set ADMIN_API_KEY to enable it.");
  const given = req.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  if (!timingSafeEqual(sha(given), sha(key))) return fail(401, "Not authorised.");
  if (db && !hasDb) return fail(503, "Set MONGODB_URI to manage products and orders.");
  return null;
}
