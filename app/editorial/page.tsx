import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ImageSlot } from "@/components/ImageSlot";
import { STORIES } from "@/lib/editorial";
import { formatDate } from "@/lib/format";
import { resolvePair } from "@/lib/images";
import type { Story } from "@/lib/types";

export const metadata: Metadata = {
  title: "Editorial",
  description: "Style notes, trend reports and how-to-wear guides from the Maison editors.",
};

function readMinutes(s: Story) {
  const words = s.body.reduce((n, b) => n + (b.type === "img" ? 0 : b.text.split(/\s+/).length), s.dek.split(/\s+/).length);
  return Math.max(1, Math.round(words / 200));
}

/** Kicker · date · read time, in the site's small caps label style. */
function Meta({ s }: { s: Story }) {
  return (
    <p className="t-label flex flex-wrap items-center gap-x-2 text-stone">
      <span className="text-ink">{s.kicker}</span>
      <span aria-hidden="true">·</span>
      <time dateTime={s.date}>{formatDate(s.date)}</time>
      <span aria-hidden="true">·</span>
      <span>{readMinutes(s)} min read</span>
    </p>
  );
}

/**
 * Magazine contents page: one featured story as a horizontal spread, then the rest as
 * a two-by-two grid of compact horizontal cards (small photo left, text right).
 * Titles are set in the same Cormorant face as the rest of the site, upright and readable.
 */
export default function EditorialPage() {
  const [lead, ...rest] = STORIES;
  const cover = resolvePair(lead.cover);

  return (
    <>
      <div className="frame pt-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Editorial" }]} />
      </div>

      <header className="frame pt-6 pb-10">
        <h1 className="t-display">Editorial</h1>
      </header>

      {/* Featured story */}
      <section className="frame" aria-labelledby="lead-story">
        <Link
          href={`/editorial/${lead.slug}`}
          className="group/card grid items-center gap-8 border-t border-ink pt-8 md:grid-cols-12 md:gap-12"
        >
          <div className="md:col-span-5">
            <div className="mx-auto max-w-sm md:max-w-[min(100%,calc((100svh-12rem)*0.8))]">
              <ImageSlot src={cover.src} hoverSrc={cover.hover} hoverGroup="card" alt={lead.title} ratio="4 / 5" sizes="(max-width: 768px) 100vw, 40vw" preload label={`editorial ${lead.slug}`} />
            </div>
          </div>
          <div className="md:col-span-7 md:pr-8 lg:pr-16">
            <p className="t-label mb-5 inline-block bg-ink px-2.5 py-1.5 text-paper">Featured</p>
            <Meta s={lead} />
            <h2
              id="lead-story"
              className="font-hero mt-4 text-[clamp(2.25rem,3.8vw,3.75rem)] leading-[1.05] font-medium tracking-[-0.01em] text-balance"
            >
              <span className="bg-linear-to-r from-ink to-ink bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover/card:bg-[length:100%_1px]">
                {lead.title}
              </span>
            </h2>
            <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-ink-soft">{lead.dek}</p>
            <span className="t-label mt-8 inline-flex border-b border-ink pb-1">Read the story</span>
          </div>
        </Link>
      </section>

      {/* The rest */}
      <section className="frame my-20 md:my-28" aria-labelledby="more-title">
        <div className="mb-10 flex items-end justify-between gap-6 border-t border-ink pt-5">
          <h2 id="more-title" className="t-h2">
            Latest stories
          </h2>
        </div>

        <ul className="grid gap-x-12 gap-y-12 md:grid-cols-2">
          {rest.map((s) => {
            const pair = resolvePair(s.cover);
            return (
              <li key={s.slug}>
                <Link href={`/editorial/${s.slug}`} className="group/card grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-5 sm:gap-8">
                  <ImageSlot src={pair.src} hoverSrc={pair.hover} hoverGroup="card" alt={s.title} ratio="4 / 5" sizes="(max-width: 768px) 40vw, 20vw" label={`editorial ${s.slug}`} />
                  <div className="min-w-0">
                    <Meta s={s} />
                    <h3 title={s.title} className="font-hero mt-3 truncate text-[clamp(1.5rem,2.2vw,2.125rem)] leading-[1.2] font-medium">
                      <span className="bg-linear-to-r from-ink to-ink bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover/card:bg-[length:100%_1px]">
                        {s.title}
                      </span>
                    </h3>
                    <p className="mt-2 line-clamp-2 min-h-[3.25em] text-sm leading-relaxed text-ink-soft sm:text-base">{s.dek}</p>
                    <span className="t-label mt-5 hidden border-b border-ink pb-1 sm:inline-flex">Read the story</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
