import "server-only";
import mongoose, { Schema, type Model } from "mongoose";
import type { OrderLine, Product, Totals } from "@/lib/types";
import { SIZES } from "@/lib/types";

const stock = Object.fromEntries(SIZES.map((s) => [s, { type: Number, default: 0, min: 0 }]));

const ProductSchema = new Schema<Product>(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    summary: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    compareAt: Number,
    fabric: [String],
    fit: String,
    colors: [
      {
        _id: false,
        slug: String,
        name: String,
        family: String,
        swatch: String,
        framesPath: String,
        frameCount: Number,
        images: [{ _id: false, src: String, alt: String, kind: { type: String, enum: ["cutout", "photo"] } }],
        stock,
      },
    ],
    featured: { type: Boolean, default: false },
    sold: { type: Number, default: 0 },
    releasedAt: String,
  },
  { timestamps: true },
);

export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;

export interface OrderDoc extends Totals {
  number: string;
  status: (typeof ORDER_STATUSES)[number];
  payment: "on-delivery";
  customer: { name: string; email: string; phone: string; address: string; city: string; postcode: string; country: string };
  lines: OrderLine[];
  createdAt?: Date;
}

const OrderSchema = new Schema<OrderDoc>(
  {
    number: { type: String, required: true, unique: true },
    status: { type: String, enum: ORDER_STATUSES, default: "pending" },
    payment: { type: String, default: "on-delivery" },
    customer: { name: String, email: String, phone: String, address: String, city: String, postcode: String, country: String },
    lines: [{ _id: false, slug: String, name: String, color: String, size: String, qty: Number, price: Number }],
    subtotal: Number,
    shipping: Number,
    total: Number,
  },
  { timestamps: true },
);

const MessageSchema = new Schema({ name: String, email: String, phone: String, message: String }, { timestamps: true });
const SubscriberSchema = new Schema({ email: { type: String, unique: true } }, { timestamps: true });

const model = <T>(name: string, schema: Schema<T>) =>
  (mongoose.models[name] as Model<T> | undefined) ?? mongoose.model<T>(name, schema);

export const ProductModel = model("Product", ProductSchema);
export const OrderModel = model("Order", OrderSchema);
export const MessageModel = model("Message", MessageSchema as unknown as Schema<{ name: string; email: string; phone: string; message: string }>);
export const SubscriberModel = model("Subscriber", SubscriberSchema as unknown as Schema<{ email: string }>);
