import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ImageSlot } from "@/components/ImageSlot";
import { StoryCard } from "@/components/StoryCard";
import { STORIES } from "@/lib/editorial";
import { formatDate } from "@/lib/format";
import { resolvePair } from "@/lib/images";

export const metadata: Metadata = {
  title: "Editorial",
  description: "Style notes, trend reports and how-to-wear guides from the Maison editors.",
};

export default function EditorialPage() {
  const [lead, ...rest] = STORIES;
  const cover = resolvePair(lead.cover);

  return (
    <>
      <div className="frame pt-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Editorial" }]} />
      </div>

      <header className="frame grid gap-8 pb-12 pt-8 md:grid-cols-12 md:items-end">
        <h1 className="t-display md:col-span-7">Editorial</h1>
        <p className="max-w-[44ch] text-lg leading-relaxed text-ink-soft md:col-span-5">
          How to wear it, what&apos;s worth it, and the occasional love letter to a raincoat.
        </p>
      </header>

      {/* Lead story */}
      <section className="frame" aria-labelledby="lead-story">
        <Link href={`/editorial/${lead.slug}`} className="group/card grid gap-8 border-t border-ink pt-8 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-7">
            <ImageSlot src={cover.src} hoverSrc={cover.hover} hoverGroup="card" alt={lead.title} ratio="4 / 5" sizes="(max-width: 768px) 100vw, 58vw" preload label={`editorial ${lead.slug}`} />
          </div>
          <div className="flex flex-col justify-end md:col-span-5">
            <p className="t-label text-stone">
              {lead.kicker} · <time dateTime={lead.date}>{formatDate(lead.date)}</time>
            </p>
            <h2 id="lead-story" className="t-h1 mt-4 group-hover/card:italic">
              {lead.title}
            </h2>
            <p className="mt-6 max-w-[40ch] text-lg leading-relaxed text-ink-soft">{lead.dek}</p>
            <span className="btn mt-10 self-start">Read the editorial</span>
          </div>
        </Link>
      </section>

      <section className="frame my-24" aria-label="More editorials">
        <ul className="grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-4">
          {rest.map((s) => (
            <li key={s.slug}>
              <StoryCard story={s} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
