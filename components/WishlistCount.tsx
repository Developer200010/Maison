"use client";

import { useWishlist } from "@/lib/wishlist";

export function WishlistCount() {
  const { ids } = useWishlist();
  return <span className="tabular-nums text-stone">({ids.length})</span>;
}
