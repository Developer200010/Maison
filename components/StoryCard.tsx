import Link from "next/link";
import { formatDate } from "@/lib/format";
import { resolvePair } from "@/lib/images";
import type { Story } from "@/lib/types";
import { ImageSlot } from "./ImageSlot";

/** Server component. Cover swaps to another frame from the same shoot on hover. */
export function StoryCard({ story: s, sizes = "(max-width: 768px) 100vw, 33vw" }: { story: Story; sizes?: string }) {
  const { src, hover } = resolvePair(s.cover);
  return (
    <Link href={`/editorial/${s.slug}`} className="group/card block">
      <ImageSlot src={src} hoverSrc={hover} hoverGroup="card" alt={s.title} ratio="4 / 5" sizes={sizes} label={`editorial ${s.slug}`} />
      <p className="t-label mt-4 text-stone">
        {s.kicker} · <time dateTime={s.date}>{formatDate(s.date)}</time>
      </p>
      <h3 className="t-h2 mt-2 group-hover/card:italic">{s.title}</h3>
      <p className="mt-2 text-sm text-ink-soft">{s.dek}</p>
    </Link>
  );
}
