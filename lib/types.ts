export type Audience = "women" | "men" | "kids";

/** Mirrors the feed fields in plan.md §6.1. Optional fields are only shown when supplied. */
export interface Product {
  id: string;
  /** True for placeholder catalogue data, to be replaced by the live feed. */
  isMock: boolean;
  audience: Audience;
  category: string;
  brand: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  currency: "USD";
  retailer: string;
  affiliateUrl: string;
  /**
   * Ordered photos of the SAME item: [0] is the card image, [1] is shown on hover
   * (a different angle from the same shoot), the rest appear in the PDP gallery.
   * Server code resolves these to real files with a cache-busting ?v= before render;
   * missing files are dropped.
   */
  images: string[];
  /** Pexels photo IDs the images came from, in the same order (attribution / traceability). */
  photoIds?: number[];
  colors?: string[];
  sizes?: string[];
  material?: string;
  lastUpdated: string;
  isNew?: boolean;
}

export interface ImageSlot {
  key: string;
  /** Path under /public without extension, e.g. /images/home/hero */
  path: string;
  /** Optional second photo of the same subject, swapped in on hover. */
  hoverPath?: string;
  ratio: string;
  brief: string;
  /** CSS object-position used when the photo is cropped to the slot ratio. Default "center". */
  position?: string;
}

export interface Collection {
  slug: string;
  title: string;
  /** One-line summary for cards. */
  dek: string;
  /** Longer intro shown on the collection page. */
  intro: string;
  /** Cover photo + hover photo (paths under /public without extension). */
  cover: [string, string];
  productIds: string[];
}

/** Typographic treatment for a brand's name on its cards, standing in for a logo. */
export type Wordmark = "serif" | "serif-italic" | "caps" | "bold" | "sans";

export interface Brand {
  slug: string;
  /** Must match Product.brand exactly. */
  name: string;
  wordmark: Wordmark;
  tagline: string;
  story: string;
  origin: string;
  founded: number;
  focus: string;
  /** Card photo + hover photo (paths under /public without extension). */
  cover: [string, string];
}

export interface Story {
  slug: string;
  title: string;
  dek: string;
  kicker: string;
  date: string;
  author: string;
  /** Hero photo + hover photo for cards. */
  cover: [string, string];
  /** Body: paragraphs and inline photos, in reading order. */
  body: ({ type: "p"; text: string } | { type: "h"; text: string } | { type: "img"; path: string; alt: string; caption?: string; ratio?: string })[];
  productIds: string[];
}
