import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/config";
import { getProducts } from "@/lib/products";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/shop", "/new-arrivals", "/about", "/contact"].map((p) => ({ url: siteUrl + p }));
  return [...pages, ...(await getProducts()).map((p) => ({ url: `${siteUrl}/product/${p.slug}`, lastModified: p.releasedAt }))];
}
