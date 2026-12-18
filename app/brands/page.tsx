import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BrandDirectory } from "@/components/BrandDirectory";
import { getBrandCards } from "@/lib/brand-cards";

export const metadata: Metadata = {
  title: "Brands",
  description: "Every house we carry, from long-coat specialists to children's knitwear.",
};

export default function BrandsPage() {
  const brands = getBrandCards();

  return (
    <>
      <div className="frame pt-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Brands" }]} />
      </div>

      <header className="frame pb-10 pt-8">
        <h1 className="t-display">
          The <em>brands</em>
        </h1>
        <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-ink-soft">
          Small houses and old names. Each one makes a few things well, and every piece we list is sold by a retailer we trust.
        </p>
      </header>

      <div className="frame mb-24">
        <BrandDirectory brands={brands} />
      </div>
    </>
  );
}
