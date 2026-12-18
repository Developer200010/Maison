"use client";

import Link from "next/link";
import { useWishlist } from "@/lib/wishlist";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

/** Saved items live in localStorage, so the grid is filtered on the client. */
export function WishlistGrid({ products }: { products: Product[] }) {
  const { ids } = useWishlist();
  const saved = ids.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => Boolean(p));

  if (saved.length === 0) {
    return (
      <div className="border-y border-rule py-24 text-center">
        <p className="t-h2">Nothing saved yet.</p>
        <p className="mx-auto mt-4 max-w-[40ch] text-ink-soft">Tap the heart on any piece to keep it here for later.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/women" className="btn">Shop women</Link>
          <Link href="/collections" className="btn-outline">Browse collections</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <p className="mb-6 text-sm text-stone" aria-live="polite">
        {saved.length} saved {saved.length === 1 ? "piece" : "pieces"}
      </p>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4">
        {saved.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </>
  );
}
