"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "../Icons";

export type EditorialCardData = {
  slug: string;
  kicker: string;
  title: string;
  src: string | null;
};

/** Homepage editorials: tall photo cards with the title over the image, in a swipeable row. */
export function EditorialRow({ stories }: { stories: EditorialCardData[] }) {
  const track = useRef<HTMLUListElement>(null);

  const move = (dir: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div>
      <ul
        ref={track}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] md:gap-5 [&::-webkit-scrollbar]:hidden"
        data-reveal-stagger
      >
        {stories.map((s) => (
          <li key={s.slug} className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-[calc((100%-2.5rem)/3)]">
            <Link
              href={`/editorial/${s.slug}`}
              className="group relative block aspect-[4/5] overflow-hidden bg-ink text-white"
            >
              {s.src && (
                <Image
                  src={s.src}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 82vw, (max-width: 1024px) 46vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                />
              )}
              <span className="absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent" aria-hidden="true" />
              <span className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                <span className="t-label block text-white/75">{s.kicker}</span>
                <span className="mt-3 block max-w-[18ch] font-display text-[1.75rem] leading-[1.15] lg:text-[2rem]">
                  {s.title}
                </span>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium">
                  Read the editorial
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex justify-end gap-2">
        <button type="button" onClick={() => move(-1)} className="btn-outline !min-h-11 !px-0 w-11" aria-label="Previous editorials">
          <ArrowLeftIcon />
        </button>
        <button type="button" onClick={() => move(1)} className="btn-outline !min-h-11 !px-0 w-11" aria-label="Next editorials">
          <ArrowRightIcon />
        </button>
      </div>
    </div>
  );
}
