import type { Collection } from "./types";

/**
 * Curated edits. Each cover pair is its own pair of frames from the shoot of a piece in the
 * collection, never a product photo, so no image repeats elsewhere on the site.
 */
export const COLLECTIONS: Collection[] = [
  {
    slug: "the-coat-edit",
    title: "The Coat Edit",
    dek: "Wool, gabardine and one very good raincoat.",
    intro:
      "A good coat is the one thing everyone sees all winter. Here are the ones worth the money: long wool overcoats, a trench that will outlast trends, and a raincoat for the smallest people in the house.",
    cover: ["/images/collections/the-coat-edit-1", "/images/collections/the-coat-edit-2"],
    productIds: ["w-002", "w-001", "m-001", "w-003", "m-002", "m-006", "k-003"],
  },
  {
    slug: "quiet-tailoring",
    title: "Quiet Tailoring",
    dek: "Blazers and suits with soft shoulders and room to move.",
    intro:
      "Tailoring that doesn't shout. Unstructured jackets, an oat linen blazer, a navy suit for evenings, all cut to be worn often rather than saved for best.",
    cover: ["/images/collections/quiet-tailoring-1", "/images/collections/quiet-tailoring-2"],
    productIds: ["w-005", "w-006", "m-003", "m-004", "w-010"],
  },
  {
    slug: "soft-knits",
    title: "Soft Knits",
    dek: "Cardigans, crews and one statement bobble knit.",
    intro:
      "The pieces you reach for first on a cold morning. Brushed wool, organic cotton and hand-knitted textures, for every age.",
    cover: ["/images/collections/soft-knits-1", "/images/collections/soft-knits-2"],
    productIds: ["w-011", "w-014", "w-012", "w-013", "m-007", "k-001", "k-002"],
  },
  {
    slug: "denim-days",
    title: "Denim Days",
    dek: "Straight jeans, a trucker jacket and a quilted denim puffer.",
    intro:
      "Denim in its three most useful forms. A high-rise straight jean, the four-pocket jacket, and a puffer that trades nylon for indigo.",
    cover: ["/images/collections/denim-days-1", "/images/collections/denim-days-2"],
    productIds: ["w-007", "m-005", "m-006"],
  },
  {
    slug: "leather-goods",
    title: "Leather Goods",
    dek: "Bags and boots that get better with every scuff.",
    intro:
      "Smooth calf, soft suede and a heeled boot built on a proper sole. Buy once, wear for a decade.",
    cover: ["/images/collections/leather-goods-1", "/images/collections/leather-goods-2"],
    productIds: ["w-008", "w-009", "w-010"],
  },
  {
    slug: "after-dark",
    title: "After Dark",
    dek: "Satin, sharp suiting and a dress made for twirling.",
    intro:
      "For dinners, parties and the occasional wedding: a bias-cut slip, a navy suit, a rust blazer, and a tulle dress for the youngest guest.",
    cover: ["/images/collections/after-dark-1", "/images/collections/after-dark-2"],
    productIds: ["w-004", "w-006", "m-003", "w-009", "k-004"],
  },
];

export function getCollection(slug: string) {
  return COLLECTIONS.find((c) => c.slug === slug);
}
