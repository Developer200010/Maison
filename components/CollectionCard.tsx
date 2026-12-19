import Link from "next/link";
import { resolvePair } from "@/lib/images";
import type { Collection } from "@/lib/types";
import { ImageSlot } from "./ImageSlot";

/** Server component. Cover photo swaps to a second angle of the same item on hover. */
export function CollectionCard({
  collection: c,
  ratio = "4 / 5",
  sizes = "(max-width: 768px) 100vw, 33vw",
  preload,
}: {
  collection: Collection;
  ratio?: string;
  sizes?: string;
  preload?: boolean;
}) {
  const { src, hover } = resolvePair(c.cover);
  return (
    <Link href={`/collections/${c.slug}`} className="group/card block">
      <ImageSlot src={src} hoverSrc={hover} hoverGroup="card" alt={c.title} ratio={ratio} sizes={sizes} preload={preload} label={`collection ${c.slug}`} />
      <div className="mt-4 flex min-w-0 items-baseline justify-between gap-4 border-b border-ink pb-3">
        <h3 title={c.title} className="t-h2 truncate">{c.title}</h3>
      </div>
      <p className="mt-3 line-clamp-2 min-h-[3.25em] text-sm leading-relaxed text-ink-soft">{c.dek}</p>
    </Link>
  );
}
