"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { criteriaToHref, describe, findWithFallback, paramsToCriteria, without } from "@/lib/search";
import type { Product } from "@/lib/types";
import { CatalogBrowser } from "../CatalogBrowser";
import { CloseIcon } from "../Icons";

/** Reads the query from the URL, shows what was understood as removable chips, then the results. */
export function SearchResults({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const key = params.toString();
  const criteria = useMemo(() => paramsToCriteria(new URLSearchParams(key)), [key]);
  const { results, dropped } = useMemo(() => findWithFallback(products, criteria), [products, criteria]);
  const parts = describe(criteria);

  return (
    <>
      <header className="frame pb-8 pt-8">
        <p className="t-label text-stone">Search</p>
        <h1 className="t-display mt-4">{parts.length ? <>Your <em>results</em></> : <>Everything</>}</h1>

        {parts.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="t-label mr-1 text-stone">Showing</span>
            {parts.map((p) => (
              <Link
                key={p.key}
                href={criteriaToHref(without(criteria, p.key))}
                aria-label={`Remove ${p.label}`}
                className="inline-flex items-center gap-1.5 border border-ink px-3 py-1.5 text-sm hover:bg-ink hover:text-paper"
              >
                {p.label} <CloseIcon />
              </Link>
            ))}
            <Link href="/search" className="t-label link-rule ml-2 pb-0.5">
              Clear all
            </Link>
          </div>
        )}

        {dropped.length > 0 && (
          <p className="mt-6 max-w-[60ch] border-l-2 border-ink pl-4 text-ink-soft">
            Nothing matched all of that, so we left out {dropped.join(" and ")}. These are the closest pieces.
          </p>
        )}
      </header>

      <CatalogBrowser key={key} products={results} />
    </>
  );
}
