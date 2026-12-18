import type { Metadata } from "next";
import { Suspense } from "react";
import { AffiliateDisclosure } from "@/components/AffiliateButton";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SearchResults } from "@/components/search/SearchResults";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Search",
  description: "Search every piece by type, colour, brand, budget or occasion.",
};

export default function SearchPage() {
  return (
    <>
      <div className="frame pt-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Search" }]} />
      </div>

      {/* The query lives in the URL, which is only known at request time, so the results
          render inside Suspense while the rest of the page stays in the static shell. */}
      <Suspense fallback={<ResultsFallback />}>
        <SearchResults products={getProducts()} />
      </Suspense>

      <div className="frame my-16">
        <AffiliateDisclosure />
      </div>
    </>
  );
}

function ResultsFallback() {
  return (
    <div className="frame pt-8" aria-busy="true" aria-label="Loading results">
      <div className="h-16 w-1/2 bg-paper-deep" />
      <div className="mt-12 grid grid-cols-2 gap-5 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-[3/4] bg-paper-deep" />
        ))}
      </div>
    </div>
  );
}
