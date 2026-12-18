import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBrandByName } from "@/lib/brands";
import { Accordion } from "@/components/Accordion";
import { AffiliateButton, AffiliateDisclosure } from "@/components/AffiliateButton";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProductCard } from "@/components/ProductCard";
import { ProductGallery } from "@/components/ProductGallery";
import { SectionHeading } from "@/components/SectionHeading";
import { WishlistButton } from "@/components/WishlistButton";
import { formatDate, formatPrice } from "@/lib/format";
import { AUDIENCES, getAllIds, getProduct, getSimilar } from "@/lib/products";

export function generateStaticParams() {
  return getAllIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/product/[id]">): Promise<Metadata> {
  const p = getProduct((await params).id);
  return p ? { title: `${p.title} by ${p.brand}`, description: p.description } : {};
}

export default async function ProductPage({ params }: PageProps<"/product/[id]">) {
  const p = getProduct((await params).id);
  if (!p) notFound();

  const audience = AUDIENCES[p.audience];
  const similar = getSimilar(p);
  const brandPage = getBrandByName(p.brand);
  const saving = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;

  return (
    <>
      <div className="frame pt-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: audience.title, href: `/${p.audience}` }, { label: p.category }, { label: p.title }]} />
      </div>

      <div className="frame grid gap-10 pt-8 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-7">
          <ProductGallery product={p} />
        </div>

        <div className="md:col-span-5">
          <div className="md:sticky md:top-8">
            {brandPage ? (
              <Link href={`/brands/${brandPage.slug}`} className="t-label text-stone hover:text-ink hover:underline hover:underline-offset-4">
                {p.brand}
              </Link>
            ) : (
              <p className="t-label text-stone">{p.brand}</p>
            )}
            <h1 className="t-h1 mt-3">{p.title}</h1>

            <div className="mt-6 flex items-baseline gap-3 text-xl tabular-nums">
              <span>{formatPrice(p.price)}</span>
              {p.originalPrice && (
                <>
                  <span className="text-base text-stone line-through">
                    <span className="sr-only">Was </span>
                    {formatPrice(p.originalPrice)}
                  </span>
                  <span className="t-label text-ink">{saving}% off</span>
                </>
              )}
            </div>
            <p className="mt-2 text-xs text-stone">
              Price in {p.currency}, checked {formatDate(p.lastUpdated)} at {p.retailer}. The retailer&apos;s price applies.
            </p>

            {p.colors && p.colors.length > 0 && (
              <p className="mt-6 text-[0.9375rem]">
                <span className="t-label mr-3 text-stone">Colour</span>
                {p.colors.join(", ")}
              </p>
            )}

            <div className="mt-8 space-y-3">
              <AffiliateButton href={p.affiliateUrl} retailer={p.retailer} />
              <WishlistButton id={p.id} title={p.title} variant="text" />
            </div>
            <div className="mt-4">
              <AffiliateDisclosure retailer={p.retailer} />
            </div>
            <p className="mt-5 text-center text-sm text-ink-soft">
              Not quite right?{" "}
              <Link href={`/${p.audience}`} className="text-ink underline underline-offset-4 hover:no-underline">
                Keep shopping {audience.title.toLowerCase()}
              </Link>{" "}
              or{" "}
              <Link href="/search" className="text-ink underline underline-offset-4 hover:no-underline">
                browse every piece
              </Link>
              .
            </p>

            <Accordion
              className="mt-10"
              items={[
                {
                  id: "description",
                  title: "Description",
                  defaultOpen: true,
                  content: <p className="font-display text-xl leading-snug">{p.description}</p>,
                },
                ...(p.sizes && p.sizes.length > 0
                  ? [
                      {
                        id: "size",
                        title: "Size",
                        content: (
                          <>
                            <ul className="flex flex-wrap gap-1.5">
                              {p.sizes.map((s) => (
                                <li key={s} className="min-w-10 border border-rule px-2 py-1 text-center text-sm">
                                  {s}
                                </li>
                              ))}
                            </ul>
                            <p className="mt-3 text-xs text-stone">Sizes as listed by {p.retailer}. Check availability and their size guide on their site.</p>
                          </>
                        ),
                      },
                    ]
                  : []),
                {
                  id: "details",
                  title: "Details",
                  content: (
                    <dl className="text-[0.9375rem]">
                      {p.material && <Row term="Material">{p.material}</Row>}
                      {p.colors && p.colors.length > 0 && <Row term="Colour">{p.colors.join(", ")}</Row>}
                      <Row term="Category">
                        {audience.title} · {p.category}
                      </Row>
                      <Row term="Sold by">{p.retailer}</Row>
                      <Row term="Reference">{p.id.toUpperCase()}</Row>
                    </dl>
                  ),
                },
                {
                  id: "delivery",
                  title: "Delivery & returns",
                  content: (
                    <p className="text-[0.9375rem] leading-relaxed text-ink-soft">
                      {p.retailer} ships this piece and handles returns. Delivery times, costs and the returns window are shown on their site before you pay.
                    </p>
                  ),
                },
              ]}
            />
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="frame mb-8 mt-24 md:mt-36" aria-labelledby="similar-title">
          <SectionHeading title="Similar pieces" id="similar-title" link={{ href: `/${p.audience}`, label: `All ${audience.title.toLowerCase()}` }} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {similar.map((s) => (
              <ProductCard key={s.id} product={s} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function Row({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-4 border-b border-rule py-3 last:border-b-0">
      <dt className="t-label pt-0.5 text-stone">{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}
