"use client";

/**
 * Serves images without the host's resizing service. On Vercel that service has a monthly
 * allowance, and once it is used up every image on the site fails with a 402 error.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  // Unsplash resizes its own photos, and picks the best format for the browser
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("w", String(Math.min(width, 2400)));
    url.searchParams.set("q", String(quality ?? 75));
    return url.href;
  }
  // Files in /public are already sized for the site. The fragment never reaches the server, so every
  // width shares one cached download; it only tells Next.js that the width was considered.
  return `${src}#w=${width}`;
}
