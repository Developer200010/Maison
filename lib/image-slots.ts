import type { ImageSlot } from "./types";

/**
 * Every editorial photo the design needs. Drop a file at `public{path}.jpg`
 * (.jpeg, .png and .webp also work) and it replaces the placeholder on reload.
 *
 * Shared art direction for ALL photos, so the site reads as one shoot:
 * full-colour photography in natural, true-to-life tones (camel, cream,
 * black, denim), soft natural light, uncluttered backdrop. The UI stays
 * black and white so the colour comes only from the photos.
 *
 * Credits (licence allows free commercial use; attribution not required but kept here):
 * RULE: every photo is used once. Covers, panels, banners and hero slides never reuse a
 * product photo or each other; they use other frames from the same Pexels shoots.
 * - home/hero 5822887 · home/hero-men 18726867 · home/hero-kids 6334321
 * - videos/hero-*.mp4 (Pexels videos, cropped to 4:5, 1080x1350 from 4K sources, no audio):
 *   women 3888260, men 6766764, kids 34104734
 * - home/category-women 30056441 · category-men 15396621 · category-kids 12054101
 * - home/edit 19354496 (bags editorial cover) · home/look 10057714 (unused)
 * - women/banner 5822881 · men/banner 9464628 · kids/banner 6334328
 * - brands/{slug}-1/-2: atelier-nord 5822889/90, hollis 10057711/21, maren-and-co 18904209/11,
 *   oda-studio 9464635/32, solene 15025275 + 15666873, verane 19354538/29, ostrander 19169359/61,
 *   corin-and-ash 26761835/41, marlowe-house 15052338/39, aurele 18851700/01,
 *   little-oak 6334323/24, tidewell 19646912 + 14753846
 * - collections/{slug}-1/-2: the-coat-edit 19454625/32, quiet-tailoring 9464633/34,
 *   soft-knits 7760236/32, denim-days 6764727 + 6764033, leather-goods 19354535/37,
 *   after-dark 26761834/39
 * - editorial/*: trench 10057713/14/17/19, suit 18173602/04/05, knit 7760229/30 + 12811533
 *   + 18851696/702, rain 14753788/844/845/848, bags 19354531/36 + 1936854
 */
export const IMAGE_SLOTS = {
  homeHero: {
    key: "home/hero",
    path: "/images/home/hero",
    ratio: "4:5",
    position: "top",
    brief: "Woman in a long light-coloured coat, three-quarter or full length, soft natural light. Calm, unposed.",
  },
  homeWomen: {
    key: "home/category-women",
    path: "/images/home/category-women",
    ratio: "3:4",
    brief: "Woman, waist-up or three-quarter, tailored knit or blouse. Neutral backdrop.",
  },
  homeMen: {
    key: "home/category-men",
    path: "/images/home/category-men",
    ratio: "3:4",
    brief: "Man in an overcoat or relaxed tailoring, three-quarter length. Same light as the hero.",
  },
  homeKids: {
    key: "home/category-kids",
    path: "/images/home/category-kids",
    ratio: "3:4",
    brief: "Child in everyday knitwear or outerwear, natural and age-appropriate, outdoors or a plain room.",
  },
  homeEdit: {
    key: "home/edit",
    path: "/images/home/edit",
    ratio: "4:5",
    brief: "Still life: folded knitwear, a leather bag and loafers on linen or stone. Top-down or 45°.",
  },
  homeLook: {
    key: "home/look",
    path: "/images/home/look",
    ratio: "4:5",
    brief: "One complete outfit on a model, head to toe, with each piece clearly visible.",
  },
  womenBanner: {
    key: "women/banner",
    path: "/images/women/banner",
    ratio: "21:9",
    position: "center 15%",
    brief: "Wide crop, woman walking or seated, lots of negative space on one side.",
  },
  menBanner: {
    key: "men/banner",
    path: "/images/men/banner",
    ratio: "21:9",
    brief: "Wide crop, man in outerwear, architectural setting, negative space on one side.",
  },
  kidsBanner: {
    key: "kids/banner",
    path: "/images/kids/banner",
    ratio: "21:9",
    position: "center 15%",
    brief: "Wide crop, two children playing outdoors in muted colours. Age-appropriate.",
  },
} satisfies Record<string, ImageSlot>;

/**
 * Product photos follow a naming rule rather than a manifest entry:
 * public/images/products/{id}-1.jpg — main card image (3:4 crop)
 * public/images/products/{id}-2.jpg — the SAME item from another angle, shown on hover
 * Source Pexels IDs are recorded per product in lib/products.ts (photoIds).
 */
