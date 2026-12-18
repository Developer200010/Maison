import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { HomeMotion } from "@/components/home/HomeMotion";
import { BRANDS } from "@/lib/brands";
import { CONTACT_EMAIL, gmailComposeUrl } from "@/lib/contact";
import { resolveImage } from "@/lib/images";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "About us",
  description: "Who we are, how we choose every piece, and why you always buy from the retailer that sells it.",
};

type Photo = { path: string; alt: string; ratio: string };

const FEATURES: { title: string; body: string; photo: Photo }[] = [
  {
    title: "Chosen by hand",
    body: "Every piece on the site is picked by an editor. If we would not wear it for years, it does not make the list.",
    photo: { path: "/images/about/curated", alt: "A hand choosing a shirt from a rail of neutral clothes", ratio: "aspect-[3/2]" },
  },
  {
    title: "Bought where it is sold",
    body: "We do not sell anything ourselves. Each piece links straight to the retailer that stocks it, and you check out with them.",
    photo: { path: "/images/about/retailer", alt: "A shopper handed her bag in a small clothing boutique", ratio: "aspect-[4/5]" },
  },
  {
    title: "Kept for seasons",
    body: "Fewer, better things. We favour knits, coats and tailoring that outlast a trend and look better with wear.",
    photo: { path: "/images/about/knitwear", alt: "A stack of three folded knit sweaters in oat and camel", ratio: "aspect-[4/5]" },
  },
  {
    title: "Cloth before logos",
    body: "We read the label before the price tag: the fibre, the weave and the cut. The material is listed on every piece.",
    photo: { path: "/images/about/tailoring", alt: "A tailor measuring striped cloth with a tape", ratio: "aspect-[3/2]" },
  },
];

const VALUES = [
  { title: "Honest prices", body: "The price you see is the retailer's price, with the date we last checked it." },
  { title: "Open about money", body: "We may earn a commission when you buy. It never decides what we list." },
  { title: "Built to last", body: "We would rather show you one good coat than ten that will not see a second winter." },
];

const TEAM = [
  { name: "Clara Whitfield", role: "Editor in chief", path: "/images/about/team-1" },
  { name: "Julien Mercer", role: "Menswear editor", path: "/images/about/team-2" },
  { name: "Elena Vargas", role: "Womenswear buyer", path: "/images/about/team-3" },
  { name: "Daniel Cho", role: "Head of partnerships", path: "/images/about/team-4" },
];

function Picture({ photo, sizes, className = "" }: { photo: Photo; sizes: string; className?: string }) {
  const src = resolveImage(photo.path);
  return (
    <div className={`relative overflow-hidden bg-paper-deep ${photo.ratio} ${className}`}>
      {src && <Image src={src} alt={photo.alt} fill sizes={sizes} className="object-cover" />}
    </div>
  );
}

function Feature({ feature }: { feature: (typeof FEATURES)[number] }) {
  return (
    <article className="border-b border-rule pb-10" data-reveal>
      <Picture photo={feature.photo} sizes="(max-width: 768px) 100vw, 45vw" />
      <h3 className="t-h2 mt-8">{feature.title}</h3>
      <p className="mt-4 max-w-[46ch] leading-relaxed text-ink-soft">{feature.body}</p>
    </article>
  );
}

export default function AboutPage() {
  const products = getProducts();
  const hero = resolveImage("/images/about/hero");

  const stats = [
    { value: BRANDS.length, label: "Brands" },
    { value: new Set(products.map((p) => p.retailer)).size, label: "Retail partners" },
    { value: new Set(products.map((p) => p.category)).size, label: "Categories" },
  ];

  return (
    <HomeMotion>
      <div className="frame pt-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About us" }]} />
      </div>

      {/* Hero */}
      <section className="frame pt-8" data-reveal>
        <div className="relative flex h-[62vh] min-h-[420px] items-center max-md:-mx-[clamp(1.25rem,4vw,3.5rem)] justify-center overflow-hidden bg-ink text-white">
          {hero && (
            <Image
              src={hero}
              alt="A bright boutique with rails of neutral clothing and a long table"
              fill
              preload
              sizes="100vw"
              className="object-cover"
            />
          )}
          <span className="absolute inset-0 bg-black/40" aria-hidden="true" />
          <div className="relative px-6 text-center">
            <h1 className="t-display">
              About <em>us</em>
            </h1>
            <p className="mx-auto mt-6 max-w-[42ch] text-lg leading-relaxed text-white/85">
              An edited guide to clothes worth keeping, and the retailers who sell them.
            </p>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="frame grid gap-10 py-20 md:grid-cols-12 md:py-28" data-reveal>
        <h2 className="t-h1 md:col-span-7">
          Edited, <em>not endless</em>
        </h2>
        <div className="md:col-span-5 md:pt-3">
          <p className="text-lg leading-relaxed text-ink-soft">
            Most shops show you everything. We show you less: a short, considered edit of women&apos;s, men&apos;s
            and children&apos;s clothing, each piece chosen for how it is made and how long it will last.
          </p>
          <Link href="#contact" className="btn mt-8">
            Get in touch
          </Link>
        </div>
      </section>

      {/* Staggered features */}
      <section className="frame pb-24 md:pb-32" aria-label="How we work">
        <div className="grid gap-12 md:grid-cols-2 md:gap-x-16 lg:gap-x-24">
          <div className="space-y-12 md:space-y-20">
            <Feature feature={FEATURES[0]} />
            <Feature feature={FEATURES[2]} />
          </div>
          <div className="space-y-12 md:mt-40 md:space-y-20">
            <Feature feature={FEATURES[1]} />
            <Feature feature={FEATURES[3]} />
          </div>
        </div>
      </section>

      {/* Figures band */}
      <section className="bg-ink text-paper" data-reveal>
        <div className="frame py-20 md:py-28">
          <div className="grid gap-10 md:grid-cols-12 md:items-end">
            <h2 className="t-h1 md:col-span-7">
              Made for <em>how you shop</em>
            </h2>
            <div className="md:col-span-5">
              <p className="leading-relaxed text-paper/70">
                Search by text, by photo or by asking the stylist. Every result is a real piece you can buy today from
                a retailer we trust.
              </p>
              <Link href="/search" className="btn-outline mt-8">
                Shop now
              </Link>
            </div>
          </div>

          <dl className="mt-16 grid grid-cols-3 border-t border-paper/20 md:mt-24" data-reveal-stagger>
            {stats.map((s, i) => (
              <div
                key={s.label}
                className={`px-3 pb-2 pt-10 first:pl-0 md:px-8 ${i > 0 ? "border-l border-paper/20" : ""}`}
              >
                <dd className="font-display text-6xl leading-none md:text-7xl lg:text-8xl">{s.value}</dd>
                <dt className="t-label mt-4 text-paper/60">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Values */}
      <section className="frame grid gap-12 py-24 md:grid-cols-12 md:py-32">
        <div className="md:col-span-5" data-reveal>
          <h2 className="t-h1">
            Our <em>values</em>
          </h2>
          <ul className="mt-10">
            {VALUES.map((v) => (
              <li key={v.title} className="border-t border-rule py-6">
                <h3 className="t-h3">{v.title}</h3>
                <p className="mt-2 max-w-[44ch] leading-relaxed text-ink-soft">{v.body}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-4 md:col-span-7 md:gap-6" data-reveal-stagger>
          <Picture
            photo={{ path: "/images/about/values-board", alt: "A designer pinning photographs to a mood board", ratio: "aspect-[3/4]" }}
            sizes="(max-width: 768px) 50vw, 30vw"
          />
          <Picture
            photo={{ path: "/images/about/values-rail", alt: "A brown coat on a minimal black clothing rail", ratio: "aspect-[3/4]" }}
            sizes="(max-width: 768px) 50vw, 30vw"
            className="mt-16 md:mt-24"
          />
        </div>
      </section>

      {/* Team */}
      <section className="frame border-t border-rule py-24 md:py-32">
        <h2 className="t-h1" data-reveal>
          Our <em>team</em>
        </h2>
        <ul className="mt-12 grid grid-cols-2 gap-4 md:mt-16 md:gap-6 lg:grid-cols-4" data-reveal-stagger>
          {TEAM.map((m) => (
            <li key={m.name}>
              <Picture
                photo={{ path: m.path, alt: `Portrait of ${m.name}`, ratio: "aspect-[3/4]" }}
                sizes="(max-width: 1024px) 50vw, 25vw"
              />
              <p className="t-h3 mt-5">{m.name}</p>
              <p className="t-label mt-2 text-stone">{m.role}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Contact */}
      <section id="contact" className="frame scroll-mt-24 pb-24 md:pb-32" data-reveal>
        <div className="grid gap-8 border-t border-ink pt-12 md:grid-cols-12">
          <h2 className="t-h2 md:col-span-5">Get in touch</h2>
          <div className="md:col-span-7">
            <p className="max-w-[52ch] leading-relaxed text-ink-soft">
              Questions about a piece, a retailer or a partnership? Write to us and an editor will reply.
            </p>
            <a
              href={gmailComposeUrl("Question for the Maison team")}
              target="_blank"
              rel="noopener noreferrer"
              className="link-rule mt-6 inline-block break-all font-display text-3xl"
            >
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      </section>
    </HomeMotion>
  );
}
