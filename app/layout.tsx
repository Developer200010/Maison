import type { Metadata } from "next";
import { Bodoni_Moda, Cormorant_Garamond, Instrument_Sans } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { FloatingStylist } from "@/components/search/FloatingStylist";
import { CookieConsent } from "@/components/consent/CookieConsent";
import { SearchTour } from "@/components/tour/SearchTour";
import { getProducts } from "@/lib/products";
import { Suspense } from "react";
import "./globals.css";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

/** Hero headline face. */
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500"],
  style: ["normal", "italic"],
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Maison · An edited guide to clothes worth buying", template: "%s · Maison" },
  description: "Women's, men's and kids' fashion, edited like a magazine and linked to the retailers who sell it.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bodoni.variable} ${cormorant.variable} ${instrument.variable} antialiased`}>
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="t-label sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:bg-ink focus:px-3 focus:py-2 focus:text-paper">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        {/* Reads the current path, so it renders inside Suspense (cacheComponents). */}
        <Suspense fallback={null}>
          <FloatingStylist products={getProducts()} />
        </Suspense>
        <CookieConsent />
        <SearchTour />
      </body>
    </html>
  );
}
