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
      {/* Same Cormorant face as the editorial pages; hover draws an underline instead of switching to italic. */}
      {/* One line; a long title ends in "…" (full title on hover via the tooltip). */}
      <h3 title={s.title} className="font-hero mt-3 truncate text-[clamp(1.5rem,2.2vw,2.125rem)] leading-[1.2] font-medium">
        <span className="bg-linear-to-r from-ink to-ink bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover/card:bg-[length:100%_1px]">
          {s.title}
        </span>
      </h3>
      {/* Always two lines tall (clamped with "…"), so every card in a row lines up. */}
      <p className="mt-2 line-clamp-2 min-h-[3.25em] text-sm leading-relaxed text-ink-soft">{s.dek}</p>
    </Link>
  );
}
