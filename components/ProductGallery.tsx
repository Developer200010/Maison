"use client";

import Image from "next/image";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { ImageSlot } from "./ImageSlot";

/**
 * Main photo + thumbnail strip. All photos are frames of the same item from one
 * shoot, so the thumbnails read as different angles of the product.
 */
export function ProductGallery({ product: p }: { product: Product }) {
  const [active, setActive] = useState(0);
  const photos = p.images;

  return (
    <div className="grid gap-4 md:grid-cols-[5rem_1fr]">
      {photos.length > 1 && (
        <ul className="order-2 flex gap-3 md:order-1 md:flex-col" aria-label="Product photos">
          {photos.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1} of ${photos.length}`}
                aria-current={active === i}
                className={`relative block aspect-[3/4] w-16 overflow-hidden md:w-20 ${active === i ? "outline outline-2 outline-offset-2 outline-ink" : "opacity-70 hover:opacity-100"}`}
              >
                <Image src={src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className={`order-1 md:order-2 ${photos.length > 1 ? "" : "md:col-span-2"}`}>
        <ImageSlot
          src={photos[active] ?? null}
          alt={`${p.title} by ${p.brand}, photo ${active + 1}`}
          ratio="3 / 4"
          sizes="(max-width: 768px) 100vw, 50vw"
          preload
          label={`products/${p.id}-1 · 3:4`}
          hint="Two or more photos of the same item from one shoot, different angles."
        />
      </div>
    </div>
  );
}
