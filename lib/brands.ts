import type { Brand } from "./types";

/*
 * DEMO BRANDS — all fictional. `name` must match Product.brand in lib/products.ts.
 * Covers are their own frames (public/images/brands/{slug}-1/-2) from the shoot of one of
 * the brand's pieces. They are never product photos, so no image repeats across the site.
 */
export const BRANDS: Brand[] = [
  {
    slug: "atelier-nord",
    name: "Atelier Nord",
    wordmark: "caps",
    tagline: "Long coats, cut in Copenhagen.",
    story: "Atelier Nord makes outerwear and nothing else: double-faced wool, cashmere blends and belted overcoats, all unlined so the cloth does the work.",
    origin: "Copenhagen",
    founded: 2011,
    focus: "Outerwear",
    cover: ["/images/brands/atelier-nord-1", "/images/brands/atelier-nord-2"],
  },
  {
    slug: "hollis",
    name: "Hollis",
    wordmark: "serif",
    tagline: "The trench, and everything after it.",
    story: "Hollis started with one water-repellent trench coat and grew slowly into a small wardrobe of honest, hard-wearing coats for men and women.",
    origin: "London",
    founded: 2006,
    focus: "Coats & trench coats",
    cover: ["/images/brands/hollis-1", "/images/brands/hollis-2"],
  },
  {
    slug: "maren-and-co",
    name: "Maren & Co.",
    wordmark: "serif-italic",
    tagline: "Denim, washed by hand.",
    story: "A denim house that still finishes every wash by hand. Straight jeans, a four-pocket jacket and a quilted denim puffer.",
    origin: "Porto",
    founded: 2014,
    focus: "Denim",
    cover: ["/images/brands/maren-and-co-1", "/images/brands/maren-and-co-2"],
  },
  {
    slug: "oda-studio",
    name: "Oda Studio",
    wordmark: "sans",
    tagline: "Soft tailoring for every day.",
    story: "Oda Studio cuts blazers with no padding and a little room, in linen and tweed, so tailoring feels as easy as a cardigan.",
    origin: "Oslo",
    founded: 2017,
    focus: "Tailoring",
    cover: ["/images/brands/oda-studio-1", "/images/brands/oda-studio-2"],
  },
  {
    slug: "solene",
    name: "Solène",
    wordmark: "serif-italic",
    tagline: "Satin and sharp suiting, after dark.",
    story: "Eveningwear without the fuss: bias-cut satin, single-button navy suits, and pieces that move with you through a long dinner.",
    origin: "Paris",
    founded: 2012,
    focus: "Eveningwear",
    cover: ["/images/brands/solene-1", "/images/brands/solene-2"],
  },
  {
    slug: "verane",
    name: "Verane",
    wordmark: "bold",
    tagline: "Leather that gets better with every scuff.",
    story: "Small-batch bags in vegetable-tanned leather and soft suede, stitched by a family workshop that has made bags for three generations.",
    origin: "Florence",
    founded: 1998,
    focus: "Leather bags",
    cover: ["/images/brands/verane-1", "/images/brands/verane-2"],
  },
  {
    slug: "ostrander",
    name: "Ostrander",
    wordmark: "caps",
    tagline: "Black wool, black leather.",
    story: "A tight wardrobe in black: an oversized wool overcoat and a heeled ankle boot built on a proper lug sole.",
    origin: "Antwerp",
    founded: 2015,
    focus: "Coats & boots",
    cover: ["/images/brands/ostrander-1", "/images/brands/ostrander-2"],
  },
  {
    slug: "corin-and-ash",
    name: "Corin & Ash",
    wordmark: "serif",
    tagline: "Menswear in warm colours.",
    story: "Corin & Ash dresses men in rust, burgundy and tobacco: unstructured blazers and fine merino that look better the more they're worn.",
    origin: "Glasgow",
    founded: 2016,
    focus: "Menswear",
    cover: ["/images/brands/corin-and-ash-1", "/images/brands/corin-and-ash-2"],
  },
  {
    slug: "marlowe-house",
    name: "Marlowe House",
    wordmark: "bold",
    tagline: "Cardigans, mostly.",
    story: "A knitwear label devoted to the cardigan: garment-dyed cotton for spring, lambswool stripes for winter.",
    origin: "Edinburgh",
    founded: 2009,
    focus: "Knitwear",
    cover: ["/images/brands/marlowe-house-1", "/images/brands/marlowe-house-2"],
  },
  {
    slug: "aurele",
    name: "Aurèle",
    wordmark: "serif-italic",
    tagline: "Hand-knitted, slowly.",
    story: "Aurèle works with hand-knitters in the Auvergne on brushed crews and sculptural bobble cardigans. Each piece takes days, not minutes.",
    origin: "Lyon",
    founded: 2019,
    focus: "Artisan knits",
    cover: ["/images/brands/aurele-1", "/images/brands/aurele-2"],
  },
  {
    slug: "little-oak",
    name: "Little Oak",
    wordmark: "sans",
    tagline: "Knits for climbing trees in.",
    story: "Soft, washable knitwear and pinafores for children, made to survive the playground and be handed down.",
    origin: "Bristol",
    founded: 2013,
    focus: "Kidswear",
    cover: ["/images/brands/little-oak-1", "/images/brands/little-oak-2"],
  },
  {
    slug: "tidewell",
    name: "Tidewell",
    wordmark: "caps",
    tagline: "Rain days and party days.",
    story: "Tidewell makes the two things children wear on their best days: a fully waterproof raincoat and a tulle dress made for twirling.",
    origin: "Amsterdam",
    founded: 2018,
    focus: "Kids' outerwear & occasion",
    cover: ["/images/brands/tidewell-1", "/images/brands/tidewell-2"],
  },
];

export function getBrand(slug: string) {
  return BRANDS.find((b) => b.slug === slug);
}

export function getBrandByName(name: string) {
  return BRANDS.find((b) => b.name === name);
}
