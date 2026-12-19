import { z } from "zod";
import { MAX_QTY } from "./config";
import { COLOR_FAMILIES, SIZES } from "./types";

const email = z.string().trim().toLowerCase().max(200).pipe(z.email("Enter an email address like name@example.com"));
const text = (label: string, max = 200) => z.string().trim().min(1, `Enter your ${label}`).max(max, `Keep this under ${max} characters`);

export const newsletterSchema = z.object({ email });

export const contactSchema = z.object({
  name: text("name"),
  email,
  phone: z.string().trim().max(40).regex(/^[\d\s()+.-]*$/, "Use digits, spaces and + ( ) - only"),
  message: z.string().trim().min(10, "Write at least 10 characters so we can help").max(4000, "Keep this under 4,000 characters"),
});

export const customerSchema = z.object({
  name: text("full name"),
  email,
  phone: z.string().trim().min(6, "Enter a phone number for the courier").max(40).regex(/^[\d\s()+.-]+$/, "Use digits, spaces and + ( ) - only"),
  address: text("street address", 300),
  city: text("city"),
  postcode: text("postcode", 20),
  country: text("country", 80),
});

export const orderSchema = z.object({
  customer: customerSchema,
  lines: z
    .array(
      z.object({
        slug: z.string().max(120),
        color: z.string().max(60),
        size: z.enum(SIZES),
        qty: z.number().int().min(1).max(MAX_QTY),
      }),
    )
    .min(1)
    .max(40),
  /** What the customer saw. The order is refused if the catalogue disagrees. */
  expectedTotal: z.number(),
});

const size = z.number().int().min(0);
export const productSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  name: z.string().min(1),
  summary: z.string().min(1),
  description: z.string().min(1),
  price: z.number().positive(),
  compareAt: z.number().positive().optional(),
  fabric: z.array(z.string()),
  fit: z.string(),
  colors: z
    .array(
      z.object({
        slug: z.string().regex(/^[a-z0-9-]+$/),
        name: z.string().min(1),
        family: z.enum(COLOR_FAMILIES),
        swatch: z.string().regex(/^#[0-9a-fA-F]{6}$/),
        framesPath: z.string().startsWith("/"),
        frameCount: z.number().int().min(2).max(120),
        images: z.array(z.object({ src: z.string(), alt: z.string(), kind: z.enum(["cutout", "photo"]) })).min(1),
        stock: z.object({ S: size, M: size, L: size, XL: size, XXL: size }),
      }),
    )
    .min(1),
  featured: z.boolean(),
  sold: z.number().int().min(0),
  releasedAt: z.iso.date(),
});

export type FieldErrors = Record<string, string>;

export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const i of error.issues) out[String(i.path.at(-1) ?? "form")] ??= i.message;
  return out;
}
