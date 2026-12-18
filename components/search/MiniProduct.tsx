import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

/** Compact product preview for search suggestions, chat replies and photo matches. */
export function MiniProduct({ product: p, layout = "card", onNavigate, tag }: { product: Product; layout?: "card" | "row"; onNavigate?: () => void; tag?: string }) {
  const thumb = p.images[0];

  if (layout === "row") {
    return (
      <Link href={`/product/${p.id}`} onClick={onNavigate} className="flex items-center gap-3">
        <span className="relative block aspect-[3/4] w-10 shrink-0 overflow-hidden bg-paper-deep">
          {thumb && <Image src={thumb} alt="" fill sizes="40px" className="object-cover" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm">{p.title}</span>
          <span className="t-label block text-stone">{p.brand}</span>
        </span>
        <span className="text-sm tabular-nums">{formatPrice(p.price)}</span>
      </Link>
    );
  }

  return (
    <Link href={`/product/${p.id}`} onClick={onNavigate} className="group block">
      <span className="relative block aspect-[3/4] overflow-hidden bg-paper-deep">
        {thumb && <Image src={thumb} alt="" fill sizes="160px" className="object-cover" />}
        {tag && <span className="t-label absolute left-2 top-2 bg-ink px-1.5 py-0.5 text-paper">{tag}</span>}
      </span>
      <span className="mt-2 block truncate text-sm group-hover:underline group-hover:underline-offset-4">{p.title}</span>
      <span className="t-label block text-stone">
        {p.brand} · {formatPrice(p.price)}
      </span>
    </Link>
  );
}
