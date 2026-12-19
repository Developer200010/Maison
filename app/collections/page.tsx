import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ImageSlot } from "@/components/ImageSlot";
import { COLLECTIONS } from "@/lib/collections";
import { resolvePair } from "@/lib/images";

export const metadata: Metadata = {
  title: "Collections",
  description: "Edits of coats, tailoring, knitwear, denim and leather goods, chosen by our editors.",
};

/**
 * Bento grid: the first two collections share a row as landscape tiles, the rest follow
 * four to a row as portrait tiles. Every tile carries its title over the photo; the photo
 * swaps to a second angle on hover.
 */
export default function CollectionsPage() {
  return (
    <>
      <div className="frame pt-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Collections" }]} />
      </div>

      <header className="frame pt-6 pb-10">
        <h1 className="t-display">Collections</h1>
      </header>

      <section className="frame mb-24 border-t border-ink pt-8" aria-label="All collections">
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
          {COLLECTIONS.map((c, i) => {
            const wide = i < 2;
            const { src, hover } = resolvePair(c.cover);
            return (
              <li key={c.slug} className={wide ? "lg:col-span-6" : "lg:col-span-3"}>
                <Link
                  href={`/collections/${c.slug}`}
                  className="group/card relative block overflow-hidden text-white focus-visible:-outline-offset-4 focus-visible:outline-white"
                >
                  <ImageSlot
                    src={src}
                    hoverSrc={hover}
                    hoverGroup="card"
                    alt={c.title}
                    ratio={wide ? "3 / 2" : "3 / 4"}
                    sizes={wide ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"}
                    preload={i < 2}
                    label={`collection ${c.slug}`}
                  />
                  <span className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" aria-hidden="true" />
                  <span className={`absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 ${wide ? "p-6 lg:p-8" : "p-5"}`}>
                    <span className="min-w-0">
                      <span title={c.title} className={`block truncate ${wide ? "t-h1" : "t-h2"}`}>
                        {c.title}
                      </span>
                      {wide && <span className="mt-3 line-clamp-2 max-w-[44ch] text-sm leading-relaxed text-white/80">{c.dek}</span>}
                    </span>
                    <span className="t-label shrink-0 border-b border-white/60 pb-1 group-hover/card:border-white">Explore</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
