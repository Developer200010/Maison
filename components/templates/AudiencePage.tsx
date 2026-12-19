import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { CollectionCard } from "@/components/CollectionCard";
import { COLLECTIONS } from "@/lib/collections";
import { EditorialImage } from "@/components/EditorialImage";
import { AffiliateDisclosure } from "@/components/AffiliateButton";
import { IMAGE_SLOTS } from "@/lib/image-slots";
import { AUDIENCES, getProducts } from "@/lib/products";
import type { Audience } from "@/lib/types";

const BANNERS = {
  women: IMAGE_SLOTS.womenBanner,
  men: IMAGE_SLOTS.menBanner,
  kids: IMAGE_SLOTS.kidsBanner,
} satisfies Record<Audience, unknown>;

export function audienceMetadata(audience: Audience): Metadata {
  return { title: AUDIENCES[audience].title, description: AUDIENCES[audience].dek };
}

/** One listing template shared by /women, /men and /kids. */
export function AudiencePage({ audience }: { audience: Audience }) {
  const meta = AUDIENCES[audience];
  const products = getProducts(audience);
  const ids = new Set(products.map((p) => p.id));
  const collections = COLLECTIONS.filter((c) => c.productIds.some((id) => ids.has(id))).slice(0, 3);

  return (
    <>
      <div className="frame pt-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: meta.title }]} />
      </div>

      <header className="frame grid gap-8 pb-10 pt-8 md:grid-cols-12 md:items-end md:pb-14">
        <div className="min-w-0 md:col-span-6">
          <h1 className="t-display">{meta.title}</h1>
        </div>
        <div className="md:col-span-5 md:col-start-8">
          <p className="max-w-[44ch] text-lg leading-relaxed text-ink-soft">{meta.dek}</p>
        </div>
      </header>

      <div className="frame pb-12">
        <EditorialImage slot={BANNERS[audience]} alt={`${meta.title}'s collection`} sizes="100vw" preload />
      </div>

      <CatalogBrowser products={products} />

      <div className="frame mt-16">
        <AffiliateDisclosure />
      </div>

      {/* Collections featuring this audience */}
      {collections.length > 0 && (
        <section className="frame mt-24" aria-labelledby="collections-title">
          <div className="mb-8 flex items-end justify-between border-t border-ink pt-4">
            <h2 id="collections-title" className="t-h2">
              Shop by collection
            </h2>
            <Link href="/collections" className="t-label link-rule inline-flex items-center gap-2 pb-1">
              All collections
            </Link>
          </div>
          <ul className="grid gap-8 md:grid-cols-3">
            {collections.map((c) => (
              <li key={c.slug}>
                <CollectionCard collection={c} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="pb-24" aria-hidden="true" />
    </>
  );
}
