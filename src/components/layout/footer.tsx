import Link from "next/link";
import { brand, nav } from "@/lib/config";

const help = [
  { label: "Shipping and returns", href: "/contact#shipping" },
  { label: "Size guide", href: "/contact#sizing" },
  { label: "Contact us", href: "/contact" },
  { label: "Your bag", href: "/cart" },
];

const link = "inline-flex min-h-11 items-center text-[0.9375rem] text-white/75 transition-colors hover:text-white lg:min-h-9";
const title = "mb-2 text-[0.9375rem] font-medium";

export function Footer() {
  return (
    <footer className="bg-black text-white">
      <div className="shell">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 border-t border-white/20 py-14 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:py-20">
          <div className="max-lg:col-span-2">
            <p className="wordmark text-2xl">{brand.name}</p>
            <p className="mt-4 max-w-xs text-[0.9375rem] text-white/75">{brand.description}</p>
            <a className={`${link} mt-3`} href={`mailto:${brand.email}`}>{brand.email}</a>
          </div>
          <nav aria-label="Pages">
            <h2 className={title}>Explore</h2>
            <ul>{nav.map((n) => <li key={n.href}><Link className={link} href={n.href}>{n.label}</Link></li>)}</ul>
          </nav>
          <nav aria-label="Help">
            <h2 className={title}>Help</h2>
            <ul>{help.map((n) => <li key={n.label}><Link className={link} href={n.href}>{n.label}</Link></li>)}</ul>
          </nav>
          <nav aria-label="Social media" className="max-lg:col-span-2">
            <h2 className={title}>Follow</h2>
            <ul className="max-lg:flex max-lg:flex-wrap max-lg:gap-x-8">{brand.social.map((n) => <li key={n.label}><a className={link} href={n.href} target="_blank" rel="noreferrer">{n.label}</a></li>)}</ul>
          </nav>
        </div>
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-1 border-t border-white/20 py-6 text-sm text-white/70">
          <p>© {new Date().getFullYear()} {brand.name}</p>
          <p>{brand.hours}</p>
        </div>
      </div>
    </footer>
  );
}
