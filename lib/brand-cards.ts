import type { BrandCardData } from "@/components/BrandCard";
import { BRANDS } from "./brands";
import { resolvePair } from "./images";
import { getProductsByBrand } from "./products";
import type { Brand } from "./types";

/** Server-only: resolves cover files on disk, so call it from server components. */
export function toBrandCard(brand: Brand): BrandCardData {
  const products = getProductsByBrand(brand.name);
  const { src, hover } = resolvePair(brand.cover);
  return {
    slug: brand.slug,
    name: brand.name,
    wordmark: brand.wordmark,
    focus: brand.focus,
    count: products.length,
    audiences: [...new Set(products.map((p) => p.audience))],
    src,
    hover,
  };
}

export function getBrandCards(): BrandCardData[] {
  return BRANDS.map(toBrandCard);
}
