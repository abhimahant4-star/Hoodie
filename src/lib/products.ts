import "server-only";
import { cache } from "react";
import { ProductModel } from "@/models";
import { catalogue } from "./catalogue";
import { connect, hasDb } from "./db";
import type { Product } from "./types";

/** Every page and route reads products through here, so the data source can change in one place. */
export const getProducts = cache(async (): Promise<Product[]> => {
  if (!hasDb) return catalogue;
  await connect();
  const docs = await ProductModel.find().select("-_id -__v -createdAt -updatedAt").lean<Product[]>();
  return JSON.parse(JSON.stringify(docs)) as Product[];
});

export const getProduct = cache(async (slug: string): Promise<Product | undefined> => {
  return (await getProducts()).find((p) => p.slug === slug);
});
