/** Brand-level settings. Rename the store or change its contact details here. */
export const brand = {
  name: "NOCTURN",
  line: "Built for the streets.",
  description: "Heavyweight hoodies in black, white and the greys between. Cut boxy, built to last.",
  email: "support@nocturn.example",
  phone: "+1 (555) 010-0199",
  hours: "Monday to Friday, 9:00 to 18:00",
  social: [
    { label: "Instagram", href: "https://www.instagram.com/" },
    { label: "TikTok", href: "https://www.tiktok.com/" },
    { label: "YouTube", href: "https://www.youtube.com/" },
  ],
} as const;

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const nav = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "New Arrivals", href: "/new-arrivals" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const FREE_SHIPPING_FROM = 200;
export const SHIPPING_FLAT = 12;
export const MAX_QTY = 10;
