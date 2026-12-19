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

/** Small section heading used below the story: a label over a serif title, on a hairline. */
function SectionTitle({ id, label, title }: { id: string; label: string; title: string }) {
  return (
    <div className="mb-10 flex items-end justify-between gap-6 border-t border-ink pt-5">
      <h2 id={id} className="t-h2">
        {title}
      </h2>
      <p className="t-label shrink-0 pb-1 text-stone">{label}</p>
    </div>
  );
}

export default async function StoryPage({ params }: PageProps<"/editorial/[slug]">) {
  const s = getStory((await params).slug);
  if (!s) notFound();

  const products = getProductsByIds(s.productIds);
  const index = STORIES.findIndex((x) => x.slug === s.slug);
  const next = STORIES[(index + 1) % STORIES.length];
  const nextCover = resolveImage(next.cover[0]);
  // Every story on the page appears once: this one, the next read, then the rest.
  const more = STORIES.filter((x) => x.slug !== s.slug && x.slug !== next.slug).slice(0, 3);
  const cover = resolveImage(s.cover[0]);

  type Block = (typeof s.body)[number];
  type TextBlock = Extract<Block, { type: "h" | "p" }>;
  type ImgBlock = Exclude<Block, TextBlock>;

  // The opening paragraph is set large as the standfirst; the rest is split into chapters,
  // each ending in the photo that illustrates it.
  const [first, ...restBody] = s.body;
  const standfirst = first?.type === "p" ? first.text : null;
  const body = standfirst ? restBody : s.body;

  const chapters: { text: TextBlock[]; img?: ImgBlock }[] = [];
  let pending: TextBlock[] = [];
  for (const block of body) {
    if (block.type === "h" || block.type === "p") pending.push(block);
    else {
      chapters.push({ text: pending, img: block });
      pending = [];
    }
  }
  if (pending.length) chapters.push({ text: pending });

  const words = s.body.reduce((n, b) => n + (b.type === "img" ? 0 : b.text.split(/\s+/).length), s.dek.split(/\s+/).length);
  const minutes = Math.max(1, Math.round(words / 200));

  const renderText = (blocks: TextBlock[]) => (
    <div className="space-y-5 text-[1.0625rem] leading-[1.8] text-ink-soft">
      {blocks.map((b, i) =>
        b.type === "h" ? (
          <h2 key={i} className={`font-hero text-[2rem] leading-tight font-medium text-ink ${i === 0 ? "" : "pt-4"}`}>
            {b.text}
          </h2>
        ) : (
          <p key={i}>{b.text}</p>
        ),
      )}
    </div>
  );

  let portrait = 0;

  return (
    <article>
      {/* ── Opening: split screen, photo edge to edge on the left ───────────── */}
      {/* The photo column is sized to the photo's own 4:5 shape (height × 0.8), so the whole
          picture shows instead of a wide crop of the top. */}
      <header className="grid md:h-[calc(100svh-8rem)] md:min-h-140 md:grid-cols-[auto_minmax(0,1fr)]">
        <div className="relative aspect-4/5 bg-paper-deep md:aspect-auto md:h-full md:w-[min(50vw,calc(max(100svh-8rem,35rem)*0.8))]">
          {cover && <Image src={cover} alt={s.title} fill preload sizes="(max-width: 768px) 100vw, 45vw" className="object-cover" />}
        </div>

        <div className="flex flex-col justify-between gap-12 bg-paper-deep px-[clamp(1.25rem,4vw,3.5rem)] py-10 md:py-12">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Editorial", href: "/editorial" }]} />

          <div className="@container min-w-0">
            <p className="t-label text-stone">{s.kicker}</p>
            {/* One line on tablet/desktop: the size follows the column width and the title's length. */}
            <h1
              className="font-hero mt-5 text-[2.5rem] leading-[1.02] font-medium tracking-[-0.015em] md:text-[min(5rem,var(--fit))] md:whitespace-nowrap"
              style={{ "--fit": `calc(100cqi / ${(s.title.length * 0.47).toFixed(2)})` } as React.CSSProperties}
            >
              {s.title}
            </h1>
            <p className="mt-6 max-w-[38ch] text-xl leading-relaxed text-ink-soft">{s.dek}</p>
          </div>

          <dl className="t-label grid grid-cols-3 border-t border-ink pt-5 text-stone">
            <div>
              <dt>By</dt>
              <dd className="mt-1 text-ink">{s.author}</dd>
            </div>
            <div>
              <dt>Published</dt>
              <dd className="mt-1 text-ink">
                <time dateTime={s.date}>{formatDate(s.date)}</time>
              </dd>
            </div>
            <div>
              <dt>Read</dt>
              <dd className="mt-1 text-ink">{minutes} min</dd>
            </div>
          </dl>
        </div>
      </header>

      {/* ── Standfirst: the opening paragraph, large, with a drop cap ──────── */}
      {standfirst && (
        <div className="frame mt-20 md:mt-28">
          <p className="font-hero mx-auto max-w-4xl text-[clamp(1.5rem,2.6vw,2.25rem)] leading-[1.35] font-medium first-letter:float-left first-letter:mt-1 first-letter:mr-3 first-letter:text-[4.5em] first-letter:leading-[0.8]">
            {standfirst}
          </p>
        </div>
      )}

      {/* ── Chapters ─────────────────────────────────────────────────────────
          Portrait photos: asymmetric 12-column spread, photo and text swap sides each time.
          Landscape photos: text centred, then the photo as a wide band across the page. */}
      <div className="frame mt-20 space-y-20 md:mt-28 md:space-y-32">
        {chapters.map((c, n) => {
          if (!c.img) {
            return (
              <div key={n} className="mx-auto max-w-2xl">
                {renderText(c.text)}
              </div>
            );
          }

          const img = c.img;
          const wide = img.ratio === "3 / 2";
          const caption = img.caption && (
            <figcaption className="t-label mt-4 flex items-center gap-3 text-stone">
              <span className="h-px w-8 bg-ink" aria-hidden="true" />
              {img.caption}
            </figcaption>
          );

          if (wide) {
            return (
              <section key={n} className="space-y-12">
                {c.text.length > 0 && <div className="mx-auto max-w-2xl">{renderText(c.text)}</div>}
                <figure className="mx-auto max-w-5xl">
                  <ImageSlot src={resolveImage(img.path)} alt={img.alt} ratio={img.ratio ?? "3 / 2"} sizes="(max-width: 768px) 100vw, 64rem" label={img.path} />
                  {caption}
                </figure>
              </section>
            );
          }

          const flip = portrait++ % 2 === 1;
          return (
            <section key={n} className="grid items-center gap-10 md:grid-cols-12 md:gap-x-8">
              <figure className={`md:col-span-6 md:row-start-1 ${flip ? "md:col-start-7" : "md:col-start-1"}`}>
                <ImageSlot src={resolveImage(img.path)} alt={img.alt} ratio={img.ratio ?? "4 / 5"} sizes="(max-width: 768px) 100vw, 45vw" label={img.path} />
                {caption}
              </figure>
              <div className={`md:col-span-5 md:row-start-1 ${flip ? "md:col-start-1" : "md:col-start-8"}`}>
                {c.text.length > 0 ? renderText(c.text) : null}
              </div>
            </section>
          );
        })}

        {/* End mark */}
        <p className="flex items-center justify-center gap-4 text-stone" aria-hidden="true">
          <span className="h-px w-16 bg-rule" />
          <span className="size-2 rotate-45 bg-ink" />
          <span className="h-px w-16 bg-rule" />
        </p>
      </div>

      {/* ── Shop the story ────────────────────────────────────────────────── */}
      {products.length > 0 && (
        <section className="frame mt-24 md:mt-32" aria-labelledby="shop-title">
          <SectionTitle id="shop-title" title="Shop the editorial" label={`${products.length} pieces`} />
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

      {/* ── Next read: full-bleed banner, text aligned to the page grid ──── */}
      <section className="mt-24 md:mt-32" aria-labelledby="next-read">
        <Link
          href={`/editorial/${next.slug}`}
          className="group relative flex min-h-105 items-end overflow-hidden bg-ink text-white focus-visible:-outline-offset-4 focus-visible:outline-white md:min-h-[70vh]"
        >
          {nextCover && (
            <>
              {/* Mobile: the photo fills the (portrait-shaped) banner. */}
              <Image src={nextCover} alt="" fill sizes="100vw" className="object-cover md:hidden" />
              {/* Desktop: a soft blurred wash of the photo runs edge to edge… */}
              <Image src={nextCover} alt="" fill sizes="50vw" className="hidden scale-110 object-cover opacity-60 blur-2xl md:block" />
              {/* …and the photo itself sits uncropped on the right, at its own 4:5 shape. */}
              <span className="absolute inset-y-10 right-[clamp(1.25rem,4vw,3.5rem)] hidden aspect-4/5 overflow-hidden md:block">
                <Image
                  src={nextCover}
                  alt=""
                  fill
                  sizes="40vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </span>
            </>
          )}
          <span className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-black/10 md:bg-linear-to-r md:from-black/70 md:via-black/30 md:to-transparent" aria-hidden="true" />
          <span className="frame relative block py-10 md:py-16 md:pr-[45%]">
            <span className="t-label block text-white/70">Next read · {next.kicker}</span>
            <span
              id="next-read"
              className="font-hero mt-4 block max-w-[22ch] text-[clamp(2.5rem,5vw,5rem)] leading-none font-medium tracking-[-0.01em]"
            >
              {next.title}
            </span>
            <span className="mt-4 block max-w-[48ch] text-white/80">{next.dek}</span>
            <span className="t-label mt-8 inline-flex border-b border-white/60 pb-1 group-hover:border-white">Read the story</span>
          </span>
        </Link>
      </section>

      {/* ── More editorials ───────────────────────────────────────────────── */}
      {more.length > 0 && (
        <section className="frame my-24 md:my-32" aria-labelledby="more-stories">
          <SectionTitle id="more-stories" title="More editorials" label="Keep reading" />
          <ul className="grid gap-8 md:grid-cols-3">
            {more.map((m) => (
              <li key={m.slug}>
                <StoryCard story={m} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
