import { ProductCard } from "@/components/ProductCard";
import { SectionHeading } from "@/components/SectionHeading";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { CollectionCard } from "@/components/CollectionCard";
import { BrandCarousel } from "@/components/BrandCarousel";
import { CategoryPanels, type CategoryPanel } from "@/components/home/CategoryPanels";
import { HeroCarousel, type HeroSlide } from "@/components/home/HeroCarousel";
import { HomeMotion } from "@/components/home/HomeMotion";
import { EditorialRow, type EditorialCardData } from "@/components/home/EditorialRow";
import { getBrandCards } from "@/lib/brand-cards";
import { COLLECTIONS } from "@/lib/collections";
import { STORIES } from "@/lib/editorial";
import { IMAGE_SLOTS } from "@/lib/image-slots";
import { resolveAsset, resolveImage } from "@/lib/images";
import { formatPrice } from "@/lib/format";
import { getProducts, getProductsByIds } from "@/lib/products";
import type { Audience, ImageSlot } from "@/lib/types";

function panel(audience: Audience, slot: ImageSlot, alt: string, tagline: string): CategoryPanel {
  return {
    href: `/${audience}`,
    name: audience,
    tagline,
    count: getProducts(audience).length,
    src: resolveImage(slot.path),
    alt,
    position: "center 25%",
  };
}

/** Three pieces from a cover story, for its "Shop the look" strip. */
function heroLook(ids: string[]): HeroSlide["look"] {
  return getProductsByIds(ids).map((p) => ({
    id: p.id,
    href: `/product/${p.id}`,
    brand: p.brand,
    title: p.title,
    price: formatPrice(p.price),
    src: p.images[0] ?? null,
  }));
}

/** Short looping clip for a cover story (public/videos), versioned for long caching. */
function heroVideo(audience: Audience): HeroSlide["video"] {
  const src = resolveAsset(`/videos/hero-${audience}.mp4`);
  return src ? { src, poster: resolveAsset(`/videos/hero-${audience}-poster.jpg`) } : undefined;
}

export default function HomePage() {
  const newArrivals = getProducts().filter((p) => p.isNew).slice(0, 4);
  const collections = COLLECTIONS.slice(0, 3);
  const editorials: EditorialCardData[] = STORIES.map((s) => ({
    slug: s.slug,
    kicker: s.kicker,
    title: s.title,
    src: resolveImage(s.cover[0]),
  }));
  const brandCards = getBrandCards();

  const slides: HeroSlide[] = [
    {
      key: "women",
      label: "Women",
      kicker: "Women · Winter 2026",
      title: ["The quiet", "wardrobe"],
      copy: "Pieces that outlast the season: heavy wool, soft leather, and tailoring with room to move. Chosen by our editors, sold by the retailers we trust.",
      src: resolveImage(IMAGE_SLOTS.homeHero.path),
      alt: "A woman in a long black wool coat against a clear autumn sky",
      position: "top",
      primary: { href: "/women", label: "Shop womenswear" },
      secondary: { href: "/editorial/the-trench-rules", label: "Read the story" },
      look: heroLook(["w-003", "w-005", "w-012"]),
      video: heroVideo("women"),
    },
    {
      key: "men",
      label: "Men",
      kicker: "Men · Winter 2026",
      title: ["Easy", "tailoring"],
      copy: "Soft blazers worn over a t-shirt, overcoats with real weight, and jeans that age well. Fewer pieces, better ones.",
      src: resolveImage("/images/home/hero-men"),
      alt: "A man in a dark wool coat over a white shirt and cream trousers, walking down a city street",
      position: "center 30%",
      primary: { href: "/men", label: "Shop menswear" },
      secondary: { href: "/editorial/the-quiet-suit", label: "Read the story" },
      look: heroLook(["m-004", "m-002", "m-007"]),
      video: heroVideo("men"),
    },
    {
      key: "kids",
      label: "Kids",
      kicker: "Kids · Winter 2026",
      title: ["Made for", "playing"],
      copy: "Soft knits, roomy pinafores and raincoats that keep them dry. Clothes made to be climbed in, washed often and handed down.",
      src: resolveImage("/images/home/hero-kids"),
      alt: "A child in a knitted beret and a brown corduroy pinafore over a green top, arms stretched out",
      position: "center",
      primary: { href: "/kids", label: "Shop kidswear" },
      secondary: { href: "/editorial/rain-gloriously", label: "Read the story" },
      look: heroLook(["k-002", "k-003", "k-004"]),
      video: heroVideo("kids"),
    },
  ];

  const panels = [
    panel("women", IMAGE_SLOTS.homeWomen, "A woman in a camel trench coat walking past a stone colonnade", "Trench coats, soft knits and pieces that last"),
    panel("men", IMAGE_SLOTS.homeMen, "A man in a camel overcoat and sunglasses over a black hoodie", "Overcoats, easy tailoring and everyday staples"),
    panel("kids", IMAGE_SLOTS.homeKids, "A little girl in a navy wool coat and pink knit bonnet under blossoming trees", "Cosy knits and clothes made for playing"),
  ];

  return (
    <HomeMotion>
      {/* ── Cover: rotating stories for women, men and kids ── */}
      {/* Not wrapped in data-reveal: the cover is above the fold and must paint with the HTML,
          not wait for JavaScript to load and fade it in. */}
      <HeroCarousel slides={slides} />


      {/* ── Shop by category: three tall panels ─────────── */}
      <section className="frame mt-12 md:mt-36" aria-labelledby="cat-title">
        <div data-reveal>
          <SectionHeading title="Shop by category" id="cat-title" />
        </div>
        <CategoryPanels panels={panels} />
      </section>

      {/* ── New arrivals ──────────────────────────────────── */}
      <section className="frame mt-24 md:mt-36" aria-labelledby="new-title">
        <div data-reveal>
          <SectionHeading title="New this week" id="new-title" link={{ href: "/women", label: "See all" }} />
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6" data-reveal-stagger>
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* ── Explore brands: endless carousel ──────────────── */}
      <div data-reveal>
        <BrandCarousel brands={brandCards} />
      </div>

      {/* ── Collections ───────────────────────────────────── */}
      <section className="frame mt-24 md:mt-36" aria-labelledby="collections-title">
        <div data-reveal>
          <SectionHeading title="Collections" id="collections-title" link={{ href: "/collections", label: "All collections" }} />
        </div>
        <ul className="grid gap-8 md:grid-cols-3" data-reveal-stagger>
          {collections.map((c) => (
            <li key={c.slug}>
              <CollectionCard collection={c} />
            </li>
          ))}
        </ul>
      </section>

      {/* ── Editorial: stories with the pieces in them ────── */}
      <section className="frame mt-24 md:mt-36" aria-labelledby="editorial-title">
        <div data-reveal>
          <SectionHeading title="Editorial" id="editorial-title" link={{ href: "/editorial", label: "All editorials" }} />
        </div>
        <EditorialRow stories={editorials} />
      </section>

      <div data-reveal>
        <NewsletterSignup image={resolveImage("/images/about/retailer")} />
      </div>
    </HomeMotion>
  );
}
