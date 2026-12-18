import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AffiliateDisclosure } from "@/components/AffiliateButton";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ImageSlot } from "@/components/ImageSlot";
import { ProductCard } from "@/components/ProductCard";
import { StoryCard } from "@/components/StoryCard";
import { STORIES, getStory } from "@/lib/editorial";
import { formatDate } from "@/lib/format";
import { resolveImage } from "@/lib/images";
import { getProductsByIds } from "@/lib/products";

export function generateStaticParams() {
  return STORIES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/editorial/[slug]">): Promise<Metadata> {
  const s = getStory((await params).slug);
  return s ? { title: s.title, description: s.dek } : {};
}

export default async function StoryPage({ params }: PageProps<"/editorial/[slug]">) {
  const s = getStory((await params).slug);
  if (!s) notFound();

  const products = getProductsByIds(s.productIds);
  const index = STORIES.findIndex((x) => x.slug === s.slug);
  const next = STORIES[(index + 1) % STORIES.length];
  const nextCover = resolveImage(next.cover[0]);
  const more = STORIES.filter((x) => x.slug !== s.slug && x.slug !== next.slug).slice(0, 3);

  return (
    <article>
      <div className="frame pt-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Editorial", href: "/editorial" }, { label: s.kicker }]} />
      </div>

      {/* Opening spread */}
      <header className="frame grid gap-8 pt-8 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-7">
          <ImageSlot src={resolveImage(s.cover[0])} alt={s.title} ratio="4 / 5" sizes="(max-width: 768px) 100vw, 58vw" preload position="top" label={`editorial ${s.slug}`} />
        </div>
        <div className="flex flex-col justify-end md:col-span-5">
          <p className="t-label text-stone">{s.kicker}</p>
          <h1 className="t-h1 mt-4">{s.title}</h1>
          <p className="mt-6 text-lg leading-relaxed text-ink-soft">{s.dek}</p>
          <p className="t-label mt-8 border-t border-rule pt-4 text-stone">
            By {s.author} · <time dateTime={s.date}>{formatDate(s.date)}</time>
          </p>
        </div>
      </header>

      {/* Body */}
      <div className="frame mt-16 md:mt-24">
        <div className="mx-auto max-w-[40rem] space-y-6 text-[1.0625rem] leading-[1.75]">
          {s.body.map((block, i) => {
            if (block.type === "h") return <h2 key={i} className="t-h2 pt-6">{block.text}</h2>;
            if (block.type === "p") return <p key={i}>{block.text}</p>;
            return (
              <figure key={i} className="py-6 md:-mx-16">
                <ImageSlot src={resolveImage(block.path)} alt={block.alt} ratio={block.ratio ?? "4 / 5"} sizes="(max-width: 768px) 100vw, 50rem" label={block.path} />
                {block.caption && <figcaption className="t-label mt-3 text-stone">{block.caption}</figcaption>}
              </figure>
            );
          })}
        </div>
      </div>

      {/* Shop the story */}
      {products.length > 0 && (
        <section className="frame mt-24" aria-labelledby="shop-title">
          <h2 id="shop-title" className="t-h2 mb-8 border-t border-ink pt-4">
            Shop the editorial
          </h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-5">
            {products.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <AffiliateDisclosure />
          </div>
        </section>
      )}

      {/* Next read */}
      <section className="frame mt-24" aria-labelledby="next-read">
        <Link
          href={`/editorial/${next.slug}`}
          className="group relative flex min-h-[420px] items-end overflow-hidden bg-ink text-white md:min-h-[520px]"
        >
          {nextCover && (
            <Image
              src={nextCover}
              alt=""
              fill
              sizes="100vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          )}
          <span className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-black/10" aria-hidden="true" />
          <span className="relative block p-6 md:p-12">
            <span className="t-label block text-white/70">Next read · {next.kicker}</span>
            <span id="next-read" className="t-h1 mt-4 block max-w-[20ch]">
              {next.title}
            </span>
            <span className="mt-4 block max-w-[48ch] text-white/80">{next.dek}</span>
            <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium">
              Read next
            </span>
          </span>
        </Link>
      </section>

      <section className="frame my-24" aria-labelledby="more-stories">
        <h2 id="more-stories" className="t-h2 mb-8 border-t border-ink pt-4">
          More editorials
        </h2>
        <ul className="grid gap-8 md:grid-cols-3">
          {more.map((m) => (
            <li key={m.slug}>
              <StoryCard story={m} />
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
