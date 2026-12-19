import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

// `next dev` only trusts "localhost". Without this, opening the site at 127.0.0.1 or from a
// phone on the same network loads the page but none of its JavaScript. Development only.
const ownAddresses = Object.values(networkInterfaces()).flatMap((list) => list ?? []).filter((a) => a.family === "IPv4").map((a) => a.address);

const config: NextConfig = {
  // A lockfile further up the disk must not be mistaken for the project root.
  turbopack: { root: __dirname },
  allowedDevOrigins: ["127.0.0.1", ...ownAddresses],
  images: {
    formats: ["image/webp"],
    // No `search` here, so versioned addresses such as 01.webp?v=2 are allowed
    localPatterns: [{ pathname: "/**" }],
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  async headers() {
    return [
      {
        source: "/products/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default config;
