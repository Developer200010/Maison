import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CollectionCard } from "@/components/CollectionCard";
import { ImageSlot } from "@/components/ImageSlot";
import { COLLECTIONS } from "@/lib/collections";
import { resolvePair } from "@/lib/images";

export const metadata: Metadata = {
  title: "Collections",
  description: "Edits of coats, tailoring, knitwear, denim and leather goods, chosen by our editors.",
};

export default function CollectionsPage() {
  const [lead, ...rest] = COLLECTIONS;
  const leadCover = resolvePair(lead.cover);

  return (
    <>
      <div className="frame pt-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Collections" }]} />
      </div>

      <header className="frame grid gap-8 pb-12 pt-8 md:grid-cols-12 md:items-end">
        <h1 className="t-display md:col-span-7">Collections</h1>
        <p className="max-w-[44ch] text-lg leading-relaxed text-ink-soft md:col-span-5">
          {COLLECTIONS.length} edits, each a short list of things worth buying. Hover any cover to see the piece from
          another angle.
        </p>
      </header>

      {/* Lead collection */}
      <section className="frame" aria-labelledby="lead-title">
        <Link href={`/collections/${lead.slug}`} className="group/card grid gap-8 border-t border-ink pt-8 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-7">
            <ImageSlot src={leadCover.src} hoverSrc={leadCover.hover} hoverGroup="card" alt={lead.title} ratio="4 / 5" sizes="(max-width: 768px) 100vw, 58vw" preload label={`collection ${lead.slug}`} />
          </div>
          <div className="flex flex-col justify-end md:col-span-5">
            <h2 id="lead-title" className="t-h1 group-hover/card:italic">
              {lead.title}
            </h2>
            <p className="mt-6 max-w-[40ch] text-lg leading-relaxed text-ink-soft">{lead.intro}</p>
            <span className="btn mt-10 self-start">Shop the collection</span>
          </div>
        </Link>
      </section>

      {/* The rest */}
      <section className="frame my-24" aria-label="More collections">
        <ul className="grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((c) => (
            <li key={c.slug}>
              <CollectionCard collection={c} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
