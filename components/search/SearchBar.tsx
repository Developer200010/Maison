"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import gsap from "gsap";
import { BRANDS } from "@/lib/brands";
import { criteriaToHref, describe, filterProducts, norm, parseQuery } from "@/lib/search";
import type { Product } from "@/lib/types";
import { AiIcon, CameraIcon, SearchIcon } from "../Icons";
import { AiAssistant } from "./AiAssistant";
import { MiniProduct } from "./MiniProduct";
import { PhotoSearch } from "./PhotoSearch";

const EXAMPLES = ["camel overcoat", "leather bags under $400", "knitwear for kids", "navy suit", "something for a wedding"];
const POPULAR = ["Coats under $500", "Leather bags", "Kids knitwear", "Black ankle boots"];

type Option =
  | { kind: "search"; text: string }
  | { kind: "popular"; text: string }
  | { kind: "brand"; slug: string; name: string }
  | { kind: "product"; product: Product };

/** Header search: text search with live suggestions, search by photo, and the AI stylist. */
export function SearchBar({ products, photoSamples }: { products: Product[]; photoSamples: Product[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [example, setExample] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const hint = useRef<HTMLSpanElement>(null);
  const listId = useId();

  const q = query.trim();
  const understood = useMemo(() => (q.length >= 2 ? describe(parseQuery(q)) : []), [q]);
  const productHits = useMemo(() => (q.length >= 2 ? filterProducts(products, parseQuery(q)).slice(0, 5) : []), [products, q]);
  const brandHits = useMemo(() => (q.length >= 2 ? BRANDS.filter((b) => norm(b.name).includes(norm(q))).slice(0, 3) : []), [q]);

  const options: Option[] = q.length >= 2
    ? [{ kind: "search", text: q }, ...brandHits.map((b) => ({ kind: "brand" as const, slug: b.slug, name: b.name })), ...productHits.map((p) => ({ kind: "product" as const, product: p }))]
    : POPULAR.map((text) => ({ kind: "popular" as const, text }));
  const open = focused && options.length > 0;

  // Rotate the "Try '…'" hint while the box is empty and idle.
  useEffect(() => {
    if (query || focused) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setInterval(() => {
      if (reduce || !hint.current) return setExample((i) => (i + 1) % EXAMPLES.length);
      gsap.to(hint.current, {
        autoAlpha: 0,
        y: -6,
        duration: 0.25,
        onComplete: () => {
          setExample((i) => (i + 1) % EXAMPLES.length);
          gsap.fromTo(hint.current, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.3 });
        },
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [query, focused]);

  // Close suggestions when clicking elsewhere.
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setFocused(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const go = (href: string) => {
    setFocused(false);
    setActive(-1);
    input.current?.blur();
    router.push(href);
  };

  const choose = (o: Option) => {
    if (o.kind === "search" || o.kind === "popular") {
      setQuery(o.text);
      go(criteriaToHref(parseQuery(o.text)));
    } else if (o.kind === "brand") go(`/brands/${o.slug}`);
    else go(`/product/${o.product.id}`);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocused(true);
      setActive((i) => (i + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? options.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && active >= 0 && options[active]) choose(options[active]);
      else if (q) go(criteriaToHref(parseQuery(q)));
    } else if (e.key === "Escape") {
      setFocused(false);
      setActive(-1);
    }
  };

  const optionId = (i: number) => `${listId}-opt-${i}`;

  return (
    <div ref={root} className="relative mx-auto w-full max-w-2xl">
      <form
        role="search"
        data-tour="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (q) go(criteriaToHref(parseQuery(q)));
        }}
        className="relative flex h-12 items-center rounded-full border border-rule bg-paper focus-within:border-ink"
      >
        <SearchIcon className="pointer-events-none absolute left-4 size-5 text-stone" />
        <label htmlFor={`${listId}-input`} className="sr-only">
          Search pieces, brands and colours
        </label>
        <input
          ref={input}
          id={`${listId}-input`}
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(-1);
            setFocused(true);
          }}
          onFocus={() => setFocused(true)}
          onKeyDown={onKeyDown}
          className="h-full w-full rounded-full bg-transparent pl-12 pr-24 text-[0.9375rem] outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {!query && (
          <span ref={hint} className="pointer-events-none absolute left-12 truncate pr-24 text-[0.9375rem] text-stone" aria-hidden="true">
            Try &lsquo;{EXAMPLES[example]}&rsquo;
          </span>
        )}
        <div className="absolute right-2 flex items-center gap-1">
          <button type="button" data-tour="photo" onClick={() => setPhotoOpen(true)} aria-label="Search by photo" title="Search by photo" className="grid size-9 place-items-center rounded-full text-ink-soft hover:bg-paper-deep hover:text-ink">
            <CameraIcon className="size-5" />
          </button>
          <button type="button" data-tour="stylist" onClick={() => setAiOpen(true)} aria-label="Ask the AI stylist" title="Ask the AI stylist" className="grid size-9 place-items-center rounded-full hover:bg-paper-deep">
            <AiIcon className="size-5" />
          </button>
        </div>
      </form>

      {open && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 border border-ink bg-paper">
          {q.length >= 2 && understood.length > 0 && (
            <p className="t-label flex flex-wrap items-center gap-2 border-b border-rule px-4 py-3 text-stone">
              <AiIcon className="size-4" /> Understood as
              {understood.map((u) => (
                <span key={u.key} className="border border-rule px-2 py-0.5 normal-case tracking-normal text-ink">
                  {u.label}
                </span>
              ))}
            </p>
          )}
          {q.length < 2 && <p className="t-label px-4 pt-3 text-stone">Popular searches</p>}
          <ul id={listId} role="listbox" aria-label="Search suggestions" className="max-h-[60vh] overflow-y-auto py-2">
            {options.map((o, i) => (
              <li
                key={o.kind === "product" ? o.product.id : o.kind === "brand" ? o.slug : `${o.kind}-${o.text}`}
                id={optionId(i)}
                role="option"
                aria-selected={active === i}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(o)}
                className={`cursor-pointer px-4 py-2 ${active === i ? "bg-paper-deep" : ""}`}
              >
                {o.kind === "search" && (
                  <span className="flex items-center gap-3 text-sm">
                    <SearchIcon className="text-stone" /> See all results for <strong className="font-medium">&lsquo;{o.text}&rsquo;</strong>
                  </span>
                )}
                {o.kind === "popular" && (
                  <span className="flex items-center gap-3 text-sm">
                    <SearchIcon className="text-stone" /> {o.text}
                  </span>
                )}
                {o.kind === "brand" && (
                  <span className="flex items-center gap-3 text-sm">
                    <span className="t-label w-12 text-stone">Brand</span> {o.name}
                  </span>
                )}
                {o.kind === "product" && (
                  <span className="pointer-events-none block">
                    <MiniProduct product={o.product} layout="row" />
                  </span>
                )}
              </li>
            ))}
            {q.length >= 2 && productHits.length === 0 && brandHits.length === 0 && (
              <li className="px-4 py-2 text-sm text-stone">No exact matches. Press Enter to see the closest pieces.</li>
            )}
          </ul>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setFocused(false);
              setAiOpen(true);
            }}
            className="flex w-full items-center gap-3 border-t border-rule px-4 py-3 text-left text-sm hover:bg-paper-deep"
          >
            <AiIcon /> Not sure what to search? Ask the stylist
          </button>
        </div>
      )}

      <PhotoSearch open={photoOpen} onClose={() => setPhotoOpen(false)} products={products} samples={photoSamples} />
      <AiAssistant open={aiOpen} onClose={() => setAiOpen(false)} products={products} />
    </div>
  );
}
