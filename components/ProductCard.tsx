import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import { ImageSlot } from "./ImageSlot";
import { WishlistButton } from "./WishlistButton";

interface Props {
  product: Product;
  sizes?: string;
  preload?: boolean;
}

/**
 * Listing card (phia.com-style): photo with a wishlist heart, then product name,
 * brand and price. Hovering anywhere on the card swaps to the second photo of the
 * same item from a different angle.
 */
export function ProductCard({ product: p, sizes = "(max-width: 768px) 50vw, 25vw", preload }: Props) {
  return (
    <article className="group/card relative">
      <Link href={`/product/${p.id}`} className="block" aria-label={`${p.title} by ${p.brand}, ${formatPrice(p.price)}`}>
        <div className="relative">
          <ImageSlot
            src={p.images[0] ?? null}
            hoverSrc={p.images[1] ?? null}
            hoverGroup="card"
            alt={`${p.title} by ${p.brand}`}
            ratio="3 / 4"
            sizes={sizes}
            preload={preload}
            label={`products/${p.id}-1 · 3:4`}
          />
          {p.isNew && <span className="t-label absolute bottom-3 left-3 bg-ink px-2 py-1 text-paper">New in</span>}
          {p.originalPrice && (
            <span className="t-label absolute bottom-3 right-3 bg-paper px-2 py-1 text-ink">
              {Math.round((1 - p.price / p.originalPrice) * 100)}% off
            </span>
          )}
        </div>

        {/* Title and brand on the left; price in the same row, right-aligned. */}
        <div className="mt-3 flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <h3 className="truncate text-[0.9375rem] leading-snug group-hover/card:underline group-hover/card:underline-offset-4">
              {p.title}
            </h3>
            <p className="text-sm text-stone">{p.brand}</p>
          </div>
          <p className="shrink-0 text-right text-[0.9375rem] font-medium leading-snug tabular-nums">
            {formatPrice(p.price)}
            {p.originalPrice && (
              <span className="block text-sm font-normal text-stone line-through">
                <span className="sr-only">was </span>
                {formatPrice(p.originalPrice)}
              </span>
            )}
          </p>
        </div>
      </Link>

      <div className="absolute right-3 top-3">
        <WishlistButton id={p.id} title={p.title} />
      </div>
    </article>
  );
}
