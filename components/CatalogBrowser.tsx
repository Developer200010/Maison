"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import type { Audience, Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { CloseIcon } from "./Icons";
import { ProductCard } from "./ProductCard";

const PAGE_SIZE = 12;

const SORTS = {
  recommended: "Recommended",
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
} as const;
type SortKey = keyof typeof SORTS;

type Facet = "brand" | "color" | "size" | "retailer" | "material" | "audience";
const FACETS: { key: Facet; title: string }[] = [
  { key: "brand", title: "Brands" },
  { key: "color", title: "Colour" },
  { key: "size", title: "Size" },
  { key: "retailer", title: "Stores" },
  { key: "material", title: "Material" },
  { key: "audience", title: "Gender" },
];
const AUDIENCE_LABEL: Record<Audience, string> = { women: "Women", men: "Men", kids: "Kids" };
const EMPTY: Record<Facet, string[]> = { brand: [], color: [], size: [], retailer: [], material: [], audience: [] };

function valuesOf(p: Product, facet: Facet): string[] {
  switch (facet) {
    case "brand": return [p.brand];
    case "color": return p.colors ?? [];
    case "size": return p.sizes ?? [];
    case "retailer": return [p.retailer];
    case "material": return p.material ? [p.material] : [];
    case "audience": return [p.audience];
  }
}

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "One size"];
function sizeRank(s: string) {
  const i = SIZE_ORDER.indexOf(s);
  if (i >= 0) return i;
  const n = parseFloat(s); // "36", "3Y"
  return Number.isNaN(n) ? 999 : 100 + n;
}

/**
 * Listing browser modelled on phia.com: category tabs + search across the top,
 * collapsible filters in a left sidebar (a full-screen sheet on mobile), and a
 * product grid with sort, active chips and load more. Filters only appear for
 * fields that exist in the data (plan.md §4.3).
 */
export function CatalogBrowser({ products }: { products: Product[] }) {
  const bounds = useMemo(() => {
    const prices = products.map((p) => p.price);
    return { min: Math.floor(Math.min(...prices) / 10) * 10, max: Math.ceil(Math.max(...prices) / 10) * 10 };
  }, [products]);

  const [category, setCategory] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(EMPTY);
  const [price, setPrice] = useState<[number, number]>([bounds.min, bounds.max]);
  const [sort, setSort] = useState<SortKey>("recommended");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [sheetOpen, setSheetOpen] = useState(false);

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);

  // Facet options with counts, computed from the whole listing.
  const options = useMemo(() => {
    const out = {} as Record<Facet, { value: string; count: number }[]>;
    for (const { key } of FACETS) {
      const counts = new Map<string, number>();
      products.forEach((p) => valuesOf(p, key).forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1)));
      const list = [...counts].map(([value, count]) => ({ value, count }));
      list.sort(key === "size" ? (a, b) => sizeRank(a.value) - sizeRank(b.value) : (a, b) => a.value.localeCompare(b.value));
      out[key] = list;
    }
    return out;
  }, [products]);

  const priceActive = price[0] > bounds.min || price[1] < bounds.max;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = products.filter((p) => {
      if (category && p.category !== category) return false;
      if (q && !`${p.title} ${p.brand} ${p.category}`.toLowerCase().includes(q)) return false;
      if (p.price < price[0] || p.price > price[1]) return false;
      return FACETS.every(({ key }) => !selected[key].length || valuesOf(p, key).some((v) => selected[key].includes(v)));
    });
    const sorted = [...filtered];
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (sort === "newest") sorted.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
    return sorted;
  }, [products, category, query, price, selected, sort]);

  const reset = () => setVisible(PAGE_SIZE);
  const toggle = (facet: Facet, value: string) => {
    reset();
    setSelected((s) => ({ ...s, [facet]: s[facet].includes(value) ? s[facet].filter((v) => v !== value) : [...s[facet], value] }));
  };
  const clearAll = () => {
    setSelected(EMPTY);
    setPrice([bounds.min, bounds.max]);
    setCategory(null);
    setQuery("");
    reset();
  };

  const label = (facet: Facet, v: string) => (facet === "audience" ? AUDIENCE_LABEL[v as Audience] : v);
  const chips = [
    ...(priceActive ? [{ key: "price", text: `${formatPrice(price[0])} to ${formatPrice(price[1])}`, remove: () => setPrice([bounds.min, bounds.max]) }] : []),
    ...FACETS.flatMap(({ key }) => selected[key].map((v) => ({ key: `${key}-${v}`, text: label(key, v), remove: () => toggle(key, v) }))),
  ];
  const activeCount = chips.length;

  const filterPanel = (
    <div className="divide-y divide-rule border-y border-rule">
      <FilterSection title="Price" defaultOpen>
        <div className="pt-4">
          <div className="flex justify-between text-sm tabular-nums">
            <span>{formatPrice(price[0])}</span>
            <span>{formatPrice(price[1])}</span>
          </div>
          <PriceRange bounds={bounds} value={price} onChange={(v) => { setPrice(v); reset(); }} />
        </div>
      </FilterSection>
      {FACETS.map(({ key, title }) => {
        const opts = options[key];
        if (opts.length === 0 || (key === "audience" && opts.length < 2)) return null;
        return (
          <FilterSection
            key={key}
            title={
              <>
                {title}
                {selected[key].length > 0 && <span className="ml-1 text-stone">({selected[key].length})</span>}
              </>
            }
          >
            <fieldset className="pt-3">
              <legend className="sr-only">{title}</legend>
              {/* Padding keeps the checkbox edges and focus ring inside the scroll area's clip box. */}
              <ul className="max-h-60 space-y-2 overflow-y-auto py-1 pl-1 pr-2">
                {opts.map(({ value, count }) => (
                  <li key={value}>
                    <label className="flex cursor-pointer items-center gap-3 text-sm">
                      <input type="checkbox" checked={selected[key].includes(value)} onChange={() => toggle(key, value)} className="h-4 w-4 accent-ink" />
                      <span className="flex-1">{label(key, value)}</span>
                      <span className="text-xs text-stone tabular-nums">{count}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
          </FilterSection>
        );
      })}
    </div>
  );

  return (
    <div className="frame">
      {/* Category tabs + search */}
      <div className="flex flex-col gap-4 border-b border-rule md:flex-row md:items-end md:justify-between">
        <nav aria-label="Categories" className="-mb-px overflow-x-auto">
          <ul className="flex gap-7 whitespace-nowrap">
            {[null, ...categories].map((c) => {
              const active = category === c;
              return (
                <li key={c ?? "all"}>
                  <button
                    type="button"
                    onClick={() => { setCategory(c); reset(); }}
                    aria-pressed={active}
                    className={`border-b-2 pb-3 text-[0.9375rem] ${active ? "border-ink font-medium text-ink" : "border-transparent text-ink-soft hover:text-ink"}`}
                  >
                    {c ?? "All"}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
        <label className="relative mb-3 block md:w-72">
          <span className="sr-only">Search this page</span>
          <svg className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); reset(); }}
            placeholder="Search"
            className="w-full rounded-full border border-rule bg-paper py-2.5 pl-10 pr-4 text-sm placeholder:text-stone"
          />
        </label>
      </div>

      <div className="grid gap-10 pt-6 lg:grid-cols-[15rem_1fr] xl:grid-cols-[16.5rem_1fr]">
        {/* Sidebar filters (desktop) */}
        <aside aria-label="Filters" className="hidden lg:block">
          <div className="sticky top-6">
            {filterPanel}
            {activeCount > 0 && (
              <button type="button" onClick={clearAll} className="t-label link-rule mt-4 text-stone">
                Clear all filters
              </button>
            )}
          </div>
        </aside>

        <div>
          {/* Toolbar */}
          <div className="flex items-center justify-between gap-4">
            <p aria-live="polite" className="text-sm text-stone">
              {results.length} {results.length === 1 ? "item" : "items"}
            </p>
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => setSheetOpen(true)} className="btn-outline min-h-10 px-4 lg:hidden">
                Filters{activeCount > 0 && ` (${activeCount})`}
              </button>
              <label className="flex items-center gap-2 text-sm">
                <span className="hidden text-stone sm:inline">Sort by</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="cursor-pointer border border-rule bg-paper px-3 py-2 text-sm">
                  {Object.entries(SORTS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* Active chips */}
          {chips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {chips.map((c) => (
                <button key={c.key} type="button" onClick={c.remove} aria-label={`Remove filter ${c.text}`} className="inline-flex items-center gap-1.5 border border-ink px-3 py-1.5 text-xs hover:bg-ink hover:text-paper">
                  {c.text} <CloseIcon />
                </button>
              ))}
              <button type="button" onClick={clearAll} className="link-rule ml-1 text-xs text-stone">
                Clear all
              </button>
            </div>
          )}

          {/* Grid */}
          {results.length === 0 ? (
            <div className="mt-6 border-y border-rule py-24 text-center">
              <p className="t-h2">Nothing matches those filters.</p>
              <button type="button" onClick={clearAll} className="btn mt-8">
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4">
                {results.slice(0, visible).map((p) => (
                  <li key={p.id}>
                    <ProductCard product={p} sizes="(max-width: 768px) 50vw, (max-width: 1280px) 30vw, 22vw" />
                  </li>
                ))}
              </ul>
              <div className="mt-14 flex flex-col items-center gap-4">
                <p className="text-sm text-stone">
                  Showing {Math.min(visible, results.length)} of {results.length}
                </p>
                {visible < results.length && (
                  <button type="button" onClick={() => setVisible((v) => v + PAGE_SIZE)} className="btn min-w-56">
                    Load more
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile filter sheet */}
      {sheetOpen && (
        <div role="dialog" aria-modal="true" aria-label="Filters" className="fixed inset-0 z-50 flex flex-col bg-paper lg:hidden">
          <div className="frame flex items-center justify-between border-b border-ink py-4">
            <span className="t-label">Filters</span>
            <button type="button" onClick={() => setSheetOpen(false)} className="t-label">
              Close
            </button>
          </div>
          <div className="frame flex-1 overflow-y-auto py-4">{filterPanel}</div>
          <div className="frame flex gap-3 border-t border-rule py-4">
            <button type="button" onClick={clearAll} className="btn-outline flex-1">
              Clear
            </button>
            <button type="button" onClick={() => setSheetOpen(false)} className="btn flex-1">
              Show {results.length}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * One filter group. The panel animates its row height from 0fr to 1fr (a pure CSS
 * transition, so it always eases to the content's real height), the options fade and
 * slide down, and the chevron turns.
 */
function FilterSection({ title, defaultOpen = false, children }: { title: ReactNode; defaultOpen?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();

  return (
    <div className="py-4">
      <button
        type="button"
        id={`${id}-btn`}
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-left text-[0.9375rem]"
      >
        <span>{title}</span>
        <svg
          className={`transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] ${open ? "rotate-180" : ""}`}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-btn`}
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={`transition-[opacity,translate] duration-500 ease-out ${
              open ? "translate-y-0 opacity-100 delay-100" : "-translate-y-2 opacity-0"
            }`}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Two overlapping native range inputs: keyboard accessible, no library. */
function PriceRange({ bounds, value, onChange }: { bounds: { min: number; max: number }; value: [number, number]; onChange: (v: [number, number]) => void }) {
  const span = bounds.max - bounds.min || 1;
  const left = ((value[0] - bounds.min) / span) * 100;
  const right = ((value[1] - bounds.min) / span) * 100;
  return (
    <div className="range-dual mt-3">
      <div className="range-track" />
      <div className="range-fill" style={{ left: `${left}%`, width: `${right - left}%` }} />
      <input
        type="range"
        min={bounds.min}
        max={bounds.max}
        step={5}
        value={value[0]}
        aria-label="Minimum price"
        onChange={(e) => onChange([Math.min(Number(e.target.value), value[1] - 5), value[1]])}
      />
      <input
        type="range"
        min={bounds.min}
        max={bounds.max}
        step={5}
        value={value[1]}
        aria-label="Maximum price"
        onChange={(e) => onChange([value[0], Math.max(Number(e.target.value), value[0] + 5)])}
      />
    </div>
  );
}
