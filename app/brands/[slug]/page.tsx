import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AffiliateDisclosure } from "@/components/AffiliateButton";
import { BrandCard, WORDMARK_CLASS } from "@/components/BrandCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { ImageSlot } from "@/components/ImageSlot";
import { toBrandCard } from "@/lib/brand-cards";
import { BRANDS, getBrand } from "@/lib/brands";
import { formatPrice } from "@/lib/format";
import { resolvePair } from "@/lib/images";
import { AUDIENCES, getProductsByBrand } from "@/lib/products";

export function generateStaticParams() {
  return BRANDS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/brands/[slug]">): Promise<Metadata> {
  const b = getBrand((await params).slug);
  return b ? { title: b.name, description: `${b.tagline} ${b.story}` } : {};
}

export default async function BrandPage({ params }: PageProps<"/brands/[slug]">) {
  const brand = getBrand((await params).slug);
  if (!brand) notFound();

  const products = getProductsByBrand(brand.name);
  const cover = resolvePair(brand.cover);
  const departments = [...new Set(products.map((p) => p.audience))];
  const priceFrom = products.length ? Math.min(...products.map((p) => p.price)) : null;

  // Other brands: the next three in the list, wrapping around, so every page links onward.
  const at = BRANDS.indexOf(brand);
  const others = [1, 2, 3].map((k) => BRANDS[(at + k) % BRANDS.length]).map(toBrandCard);

  return (
    <>
      <div className="frame pt-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Brands", href: "/brands" }, { label: brand.name }]} />
      </div>

      {/* Brand masthead: the cover photo with the wordmark set over it. */}
      <header className="frame pt-8">
        <div className="group/card relative">
          <ImageSlot src={cover.src} hoverSrc={cover.hover} alt={`${brand.name}, ${brand.focus.toLowerCase()}`} ratio="21 / 9" sizes="100vw" preload label={`brand ${brand.slug}`} hoverGroup="card" className="hidden md:block" position="center 25%" />
          <ImageSlot src={cover.src} hoverSrc={cover.hover} alt={`${brand.name}, ${brand.focus.toLowerCase()}`} ratio="4 / 5" sizes="100vw" label={`brand ${brand.slug}`} hoverGroup="card" className="md:hidden" />
          <div className="pointer-events-none absolute inset-0 bg-black/30" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
            <p className="t-label">{brand.focus}</p>
            <h1 className={`mt-4 leading-none ${brand.wordmark === "caps" ? "text-4xl md:text-6xl" : "text-6xl md:text-8xl"} ${WORDMARK_CLASS[brand.wordmark]}`}>
              {brand.name}
            </h1>
            <p className="mt-5 max-w-[40ch] font-display text-xl italic md:text-2xl">{brand.tagline}</p>
          </div>
        </div>

        <div className="grid gap-10 border-b border-rule py-12 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="t-label text-stone">About the house</p>
            <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-ink-soft">{brand.story}</p>
          </div>
          <dl className="t-label grid grid-cols-2 gap-x-6 gap-y-6 text-stone md:col-span-4 md:col-start-9">
            <Fact label="Founded" value={String(brand.founded)} />
            <Fact label="Based in" value={brand.origin} />
            {priceFrom !== null && <Fact label="From" value={formatPrice(priceFrom)} />}
            <div className="col-span-2">
              <dt>Shop by department</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {departments.map((d) => (
                  <Link key={d} href={`/${d}`} className="border border-ink px-3 py-1.5 text-ink hover:bg-ink hover:text-paper">
                    {AUDIENCES[d].title}
                  </Link>
                ))}
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <section className="mt-12" aria-labelledby="brand-shop-title">
        <h2 id="brand-shop-title" className="frame t-h2 mb-6">
          Shop <em>{brand.name}</em>
        </h2>
        <CatalogBrowser products={products} />
      </section>

      <div className="frame mt-16">
        <AffiliateDisclosure />
      </div>

      <section className="frame my-24" aria-labelledby="more-brands-title">
        <div className="mb-8 flex items-end justify-between gap-6 border-t border-ink pt-4">
          <h2 id="more-brands-title" className="t-h2">
            More <em>brands</em>
          </h2>
          <Link href="/brands" className="t-label link-rule inline-flex items-center gap-2 pb-1">
            See all
          </Link>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((b) => (
            <li key={b.slug}>
              <BrandCard brand={b} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd className="mt-1 font-display text-2xl normal-case tracking-normal text-ink">{value}</dd>
    </div>
  );
}
