import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ShopUIProvider } from "@/components/layout/shop-ui";
import { brand, siteUrl } from "@/lib/config";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${brand.name} | Heavyweight hoodies`, template: `%s | ${brand.name}` },
  description: brand.description,
  openGraph: { siteName: brand.name, type: "website" },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="font-sans">
        <a href="#main" className="fixed left-4 top-4 z-[60] -translate-y-24 bg-black px-5 py-3 font-medium text-white focus:translate-y-0">Skip to content</a>
        <ShopUIProvider>
          <Header />
          <main id="main" tabIndex={-1} className="min-h-[70dvh] outline-none">{children}</main>
          <Footer />
        </ShopUIProvider>
      </body>
    </html>
  );
}
