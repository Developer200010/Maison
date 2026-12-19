import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { AffiliateDisclosure } from "@/components/AffiliateButton";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { CollectionCard } from "@/components/CollectionCard";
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

      {/* Editorial collage: text left, vertically centred; the two photos overlap on the right,
          a large one top-left and a smaller framed one bottom-right. Both keep their 3:4 shape. */}
      <header className="frame grid items-center gap-12 pt-6 pb-16 md:grid-cols-12 md:gap-8 md:pb-24">
        <div className="order-2 min-w-0 md:order-1 md:col-span-6 md:pr-6 lg:pr-12">
          <h1 className="t-display">{c.title}</h1>
          <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-ink-soft">{c.intro}</p>
          <a href="#shop" className="btn mt-10">
            Shop the edit
          </a>
        </div>

        <div className="order-1 md:order-2 md:col-span-6">
          <div className="relative mx-auto aspect-17/16 w-full max-w-[min(100%,calc((100svh-10rem)*1.06))]">
            {cover.src && (
              <div className="absolute top-0 left-0 aspect-3/4 w-[62%] overflow-hidden bg-paper-deep">
                <Image src={cover.src} alt={c.title} fill preload sizes="(max-width: 768px) 62vw, 30vw" className="object-cover" />
              </div>
            )}
            {cover.hover && (
              <div className="absolute right-0 bottom-0 aspect-3/4 w-[46%] overflow-hidden border-[6px] border-paper bg-paper-deep shadow-[0_20px_40px_-20px_rgba(0,0,0,0.35)] md:border-8">
                <Image src={cover.hover} alt="" fill sizes="(max-width: 768px) 46vw, 22vw" className="object-cover" />
              </div>
            )}
          </div>
        </div>
      </header>

      <div id="shop" className="scroll-mt-8">
        <CatalogBrowser products={products} />
      </div>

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
