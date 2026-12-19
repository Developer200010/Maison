import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AffiliateDisclosure } from "@/components/AffiliateButton";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { CollectionCard } from "@/components/CollectionCard";
import { ImageSlot } from "@/components/ImageSlot";
import { COLLECTIONS, getCollection } from "@/lib/collections";
import { resolvePair } from "@/lib/images";
import { getProductsByIds } from "@/lib/products";

export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const c = getCollection((await params).slug);
  return c ? { title: c.title, description: c.dek } : {};
}

export default async function CollectionPage({ params }: PageProps<"/collections/[slug]">) {
  const c = getCollection((await params).slug);
  if (!c) notFound();

  const products = getProductsByIds(c.productIds);
  const cover = resolvePair(c.cover);
  const more = COLLECTIONS.filter((x) => x.slug !== c.slug).slice(0, 3);

  return (
    <>
      <div className="frame pt-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Collections", href: "/collections" }, { label: c.title }]} />
      </div>

      <header className="frame grid gap-8 pb-10 pt-8 md:grid-cols-12 md:items-end">
        <div className="min-w-0 md:col-span-8">
          <h1 className="t-display">{c.title}</h1>
          <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-ink-soft">{c.intro}</p>
        </div>
        <div className="hidden md:col-span-3 md:col-start-10 md:block">
          <ImageSlot src={cover.src} hoverSrc={cover.hover} alt={c.title} ratio="3 / 4" sizes="25vw" preload label={`collection ${c.slug}`} />
        </div>
      </header>

      <CatalogBrowser products={products} />

      <div className="frame mt-16">
        <AffiliateDisclosure />
      </div>

      <section className="frame my-24" aria-labelledby="more-title">
        <h2 id="more-title" className="t-h2 mb-8 border-t border-ink pt-4">
          More collections
        </h2>
        <ul className="grid gap-8 md:grid-cols-3">
          {more.map((m) => (
            <li key={m.slug}>
              <CollectionCard collection={m} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
