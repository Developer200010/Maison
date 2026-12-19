"use client";

import { useMemo, useState } from "react";
import { BrandCard, type BrandCardData } from "./BrandCard";
import type { Audience } from "@/lib/types";

const FILTERS: { value: Audience | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "women", label: "Women" },
  { value: "men", label: "Men" },
  { value: "kids", label: "Kids" },
];

/** Search + audience filter over the brand cards. */
export function BrandDirectory({ brands }: { brands: BrandCardData[] }) {
  const [query, setQuery] = useState("");
  const [audience, setAudience] = useState<Audience | "all">("all");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return brands.filter(
      (b) =>
        (audience === "all" || b.audiences.includes(audience)) &&
        (!q || b.name.toLowerCase().includes(q) || b.focus.toLowerCase().includes(q)),
    );
  }, [brands, query, audience]);

  const reset = () => {
    setQuery("");
    setAudience("all");
  };

  return (
    <>
      <div className="flex flex-col gap-4 border-y border-rule py-4 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="Filter brands by department" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const active = audience === f.value;
            return (
              <button
                key={f.value}
                type="button"
                aria-pressed={active}
                onClick={() => setAudience(f.value)}
                className={`t-label border px-4 py-2 ${active ? "border-ink bg-ink text-paper" : "border-rule text-ink hover:border-ink"}`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
        <label className="relative block md:w-80">
          <span className="sr-only">Search brands</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search brands or speciality"
            className="w-full rounded-full border border-rule bg-paper px-5 py-2.5 text-sm placeholder:text-stone focus:border-ink focus:outline-none"
          />
        </label>
      </div>

      <p className="t-label mt-6 text-stone" aria-live="polite">
        {results.length} {results.length === 1 ? "brand" : "brands"}
      </p>

      {results.length === 0 ? (
        <div className="mt-10 border border-rule p-10 text-center">
          <p className="t-h3">No brands match “{query}”.</p>
          <button type="button" onClick={reset} className="btn-outline mt-6">
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((b) => (
            <li key={b.slug}>
              <BrandCard brand={b} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
