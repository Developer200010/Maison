import { BRANDS } from "./brands";
import { formatPrice } from "./format";
import type { Audience, Product } from "./types";

/*
 * The search "brain" shared by the search bar, the AI stylist and photo search.
 * It reads plain language ("camel coats for men under $500") into structured
 * filters. Rule-based for now; a real model can replace parseQuery() later
 * without touching the UI, because everything downstream uses SearchCriteria.
 */

export interface SearchCriteria {
  /** Free-text keywords left over after the structured parts were understood. */
  q?: string;
  audience?: Audience;
  categories?: string[];
  /** Colour family keys from COLOR_FAMILIES. */
  colors?: string[];
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  occasion?: string;
}

export type CriteriaKey = "q" | "audience" | "categories" | "colors" | "brand" | "price" | "occasion";

const AUDIENCE_LABEL: Record<Audience, string> = { women: "Women", men: "Men", kids: "Kids" };

/* ── Colour families ─────────────────────────────────────────────────── */

export const COLOR_FAMILIES: Record<string, { label: string; swatch: string; words: string[]; rgb: [number, number, number][] }> = {
  black: { label: "Black", swatch: "#151515", words: ["black", "charcoal", "noir", "dark"], rgb: [[18, 18, 18], [45, 45, 48]] },
  white: { label: "Cream & white", swatch: "#efe9dc", words: ["white", "cream", "ivory", "off white", "off-white"], rgb: [[240, 236, 226], [225, 215, 195]] },
  beige: { label: "Beige & oat", swatch: "#cdbb9c", words: ["beige", "sand", "oat", "oatmeal", "neutral", "stone", "khaki"], rgb: [[205, 188, 158], [185, 170, 145]] },
  brown: { label: "Camel & brown", swatch: "#9a6a42", words: ["camel", "tan", "brown", "chocolate", "caramel", "cognac", "coffee"], rgb: [[160, 112, 70], [95, 62, 40], [190, 145, 100]] },
  blue: { label: "Blue & navy", swatch: "#2f3f66", words: ["blue", "navy", "indigo", "sky blue"], rgb: [[35, 48, 85], [95, 125, 170], [160, 190, 220]] },
  green: { label: "Green", swatch: "#71805a", words: ["green", "sage", "olive"], rgb: [[110, 128, 90], [70, 90, 55], [150, 165, 130]] },
  red: { label: "Red & rust", swatch: "#8c3a2c", words: ["red", "burgundy", "rust", "wine", "oxblood", "maroon"], rgb: [[140, 40, 40], [100, 30, 40], [170, 80, 45]] },
  pink: { label: "Pink", swatch: "#dca3a8", words: ["pink", "rose", "blush"], rgb: [[220, 160, 165], [235, 190, 195]] },
  yellow: { label: "Yellow", swatch: "#e0bb3a", words: ["yellow", "mustard"], rgb: [[225, 190, 50], [240, 215, 90]] },
};

const PRODUCT_COLOR_FAMILY: Record<string, string> = {
  black: "black", cream: "white", ivory: "white", sand: "beige", oat: "beige", oatmeal: "beige",
  camel: "brown", tan: "brown", chocolate: "brown", navy: "blue", indigo: "blue", "mid wash": "blue",
  "light wash": "blue", "sky blue": "blue", sage: "green", olive: "green", "green stripe": "green",
  burgundy: "red", rust: "red", rose: "pink", yellow: "yellow",
};

export function colorFamiliesOf(p: Product): string[] {
  return [...new Set((p.colors ?? []).map((c) => PRODUCT_COLOR_FAMILY[c.toLowerCase()]).filter(Boolean))];
}

/** Nearest colour family for an RGB pixel (used by photo search). */
export function nearestFamily(r: number, g: number, b: number): string {
  let best = "black";
  let bestD = Infinity;
  for (const [key, fam] of Object.entries(COLOR_FAMILIES)) {
    for (const [fr, fg, fb] of fam.rgb) {
      const d = (r - fr) ** 2 * 0.3 + (g - fg) ** 2 * 0.59 + (b - fb) ** 2 * 0.11;
      if (d < bestD) {
        bestD = d;
        best = key;
      }
    }
  }
  return best;
}

/* ── Vocabulary ──────────────────────────────────────────────────────── */

const CATEGORY_TERMS: [string, string][] = [
  ["sport coat", "Suits & Tailoring"], ["trouser suit", "Suits & Tailoring"], ["blazer", "Suits & Tailoring"],
  ["suit", "Suits & Tailoring"], ["tailoring", "Suits & Tailoring"], ["tailored", "Suits & Tailoring"],
  ["raincoat", "Coats & Jackets"], ["overcoat", "Coats & Jackets"], ["trench", "Coats & Jackets"],
  ["coat", "Coats & Jackets"], ["jacket", "Coats & Jackets"], ["outerwear", "Coats & Jackets"], ["puffer", "Coats & Jackets"],
  ["dress", "Dresses"], ["pinafore", "Dresses"], ["gown", "Dresses"],
  ["denim", "Denim"], ["jean", "Denim"],
  ["handbag", "Bags"], ["crossbody", "Bags"], ["bag", "Bags"], ["tote", "Bags"], ["purse", "Bags"],
  ["boot", "Shoes"], ["shoe", "Shoes"], ["heel", "Shoes"], ["footwear", "Shoes"],
  ["knitwear", "Knitwear"], ["knit", "Knitwear"], ["sweater", "Knitwear"], ["jumper", "Knitwear"],
  ["cardigan", "Knitwear"], ["crewneck", "Knitwear"], ["pullover", "Knitwear"],
];

const AUDIENCE_TERMS: [Audience, RegExp][] = [
  ["kids", /\b(kids?|kidswear|child|children'?s?|boys?|girls?|toddlers?|baby|son|daughter|nephew|niece)\b/g],
  ["women", /\b(women'?s?|woman|womenswear|ladies|lady|her|she|wife|girlfriend|mum|mom|sister)\b/g],
  ["men", /\b(men'?s?|man|menswear|gents?|him|he|husband|boyfriend|dad|brother)\b/g],
];

export const OCCASIONS: Record<string, { label: string; re: RegExp; categories: string[] }> = {
  evening: { label: "Evening & occasions", re: /\b(wedding|evening|party|gala|formal|dinner|date night|cocktail|occasion)\b/g, categories: ["Dresses", "Suits & Tailoring"] },
  work: { label: "For work", re: /\b(work|office|meeting|interview|business)\b/g, categories: ["Suits & Tailoring", "Knitwear", "Coats & Jackets"] },
  rain: { label: "Rainy days", re: /\b(rain|rainy|wet|waterproof|storm)\b/g, categories: ["Coats & Jackets"] },
  winter: { label: "Cold weather", re: /\b(winter|cold|warm|snow|cosy|cozy|chilly)\b/g, categories: ["Coats & Jackets", "Knitwear"] },
  weekend: { label: "Weekend", re: /\b(weekend|casual|everyday|relaxed)\b/g, categories: ["Denim", "Knitwear"] },
  gift: { label: "Gift ideas", re: /\b(gifts?|presents?)\b/g, categories: [] },
};

const STOP = new Set(
  "i im i'm want wanted need needs looking look for a an the some something anything show me find get buy give please can could you with and or in on of to my our your product products piece pieces item items thing things clothes clothing wear outfit new nice good best dollars dollar usd price priced cost costs around about that this is are be have has like would love just also what which any all everything stuff shop one ones few size cheap under below over above less more than up".split(" "),
);

/* ── Helpers ─────────────────────────────────────────────────────────── */

export function norm(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘]/g, "'");
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function toNumber(raw: string) {
  const s = raw.replace(/,/g, "").trim();
  const n = parseFloat(s);
  return /k$/.test(s) ? n * 1000 : n;
}

function stem(w: string) {
  return w.length > 4 ? w.replace(/(es|s)$/, "") : w;
}

function brandAliases() {
  return BRANDS.map((b) => {
    const full = norm(b.name);
    const first = full.split(" ")[0];
    const aliases = [full];
    if (first.length > 3 && !["little", "atelier"].includes(first)) aliases.push(first);
    return { name: b.name, aliases };
  });
}

/* ── Parse ───────────────────────────────────────────────────────────── */

export function parseQuery(input: string): SearchCriteria {
  let text = ` ${norm(input)} `;
  const c: SearchCriteria = {};
  const take = (re: RegExp) => {
    const m = text.match(re);
    if (m) text = text.replace(m[0], " ");
    return m;
  };
  const NUM = "(\\d[\\d,]*(?:\\.\\d+)?k?)";

  // Price
  const range = take(new RegExp(`between \\$? ?${NUM} (?:and|to) \\$? ?${NUM}`)) ?? take(new RegExp(`\\$ ?${NUM} ?(?:-|to) ?\\$? ?${NUM}`));
  if (range) {
    c.minPrice = toNumber(range[1]);
    c.maxPrice = toNumber(range[2]);
  }
  const max = take(new RegExp(`(?:under|below|less than|cheaper than|up to|within|no more than|max(?:imum)?|budget(?: of| is)?|<) ?\\$? ?${NUM}`));
  if (max) c.maxPrice = toNumber(max[1]);
  const min = take(new RegExp(`(?:over|above|more than|at least|min(?:imum)?|>) ?\\$? ?${NUM}`));
  if (min) c.minPrice = toNumber(min[1]);
  const bare = take(new RegExp(`\\$ ?${NUM}`));
  if (bare && c.maxPrice === undefined) c.maxPrice = toNumber(bare[1]);

  // Brand
  for (const b of brandAliases()) {
    const hit = b.aliases.find((a) => new RegExp(`(^|\\s)${esc(a)}(?=\\s|$)`).test(text));
    if (hit) {
      c.brand = b.name;
      text = text.replace(hit, " ");
      break;
    }
  }

  // Audience: first family that matches, then strip every audience word.
  for (const [aud, re] of AUDIENCE_TERMS) {
    if (!c.audience && new RegExp(re.source).test(text)) c.audience = aud;
  }
  if (c.audience) for (const [, re] of AUDIENCE_TERMS) text = text.replace(re, " ");

  // Occasion
  for (const [key, occ] of Object.entries(OCCASIONS)) {
    if (new RegExp(occ.re.source).test(text)) {
      c.occasion ??= key;
      text = text.replace(occ.re, " ");
    }
  }

  // Colours
  const colors: string[] = [];
  for (const [key, fam] of Object.entries(COLOR_FAMILIES)) {
    for (const w of fam.words) {
      const re = new RegExp(`\\b${esc(w)}\\b`, "g");
      if (re.test(text)) {
        if (!colors.includes(key)) colors.push(key);
        text = text.replace(re, " ");
      }
    }
  }
  if (colors.length) c.colors = colors;

  // Category: one clear category becomes a filter; several stay as ranked keywords.
  const found = new Map<string, string[]>();
  for (const [term, cat] of CATEGORY_TERMS) {
    const re = new RegExp(`\\b${esc(term)}(?:e?s)?\\b`, "g");
    const hits = text.match(re);
    if (hits) {
      found.set(cat, [...(found.get(cat) ?? []), ...hits]);
      if (found.size === 1) text = text.replace(re, ` §${cat}§ `);
    }
  }
  if (found.size === 1) {
    c.categories = [...found.keys()];
    text = text.replace(/§[^§]*§/g, " ");
  } else {
    text = text.replace(/§([^§]*)§/g, (_, cat: string) => ` ${found.get(cat)?.[0] ?? ""} `);
  }

  // Leftover keywords
  const words = text.split(/[^a-z0-9']+/).filter((w) => w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w));
  if (words.length) c.q = [...new Set(words)].join(" ");

  return c;
}

/* ── Filter ──────────────────────────────────────────────────────────── */

function haystack(p: Product) {
  return norm([p.title, p.description, p.material, p.brand, p.category, ...(p.colors ?? [])].join(" "));
}

export function filterProducts(products: Product[], c: SearchCriteria): Product[] {
  const cats = c.categories?.length ? c.categories : c.occasion ? OCCASIONS[c.occasion]?.categories ?? [] : [];
  const keywords = (c.q ?? "").split(" ").filter(Boolean).map(stem);

  return products
    .filter(
      (p) =>
        (!c.audience || p.audience === c.audience) &&
        (!cats.length || cats.includes(p.category)) &&
        (!c.colors?.length || colorFamiliesOf(p).some((f) => c.colors!.includes(f))) &&
        (!c.brand || p.brand === c.brand) &&
        (c.maxPrice === undefined || p.price <= c.maxPrice) &&
        (c.minPrice === undefined || p.price >= c.minPrice),
    )
    .map((p) => {
      const hay = haystack(p);
      return { p, score: keywords.filter((k) => hay.includes(k)).length };
    })
    .filter(({ score }) => !keywords.length || score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ p }) => p);
}

/** Tries the full query; if nothing matches, drops the least important parts one at a time. */
export function findWithFallback(products: Product[], c: SearchCriteria) {
  const exact = filterProducts(products, c);
  if (exact.length || isEmpty(c)) return { results: exact, criteria: c, dropped: [] as string[] };

  const order: CriteriaKey[] = ["q", "colors", "occasion", "brand", "categories", "price", "audience"];
  let current = c;
  const dropped: string[] = [];
  for (const key of order) {
    const part = describe(current).find((d) => d.key === key);
    if (!part) continue;
    current = without(current, key);
    dropped.push(part.label);
    const results = filterProducts(products, current);
    if (results.length) return { results, criteria: current, dropped };
  }
  return { results: products, criteria: {}, dropped };
}

/* ── Describe / serialise ────────────────────────────────────────────── */

export function isEmpty(c: SearchCriteria) {
  return describe(c).length === 0;
}

export function describe(c: SearchCriteria): { key: CriteriaKey; label: string }[] {
  const parts: { key: CriteriaKey; label: string }[] = [];
  if (c.audience) parts.push({ key: "audience", label: AUDIENCE_LABEL[c.audience] });
  if (c.occasion && OCCASIONS[c.occasion]) parts.push({ key: "occasion", label: OCCASIONS[c.occasion].label });
  if (c.categories?.length) parts.push({ key: "categories", label: c.categories.join(", ") });
  if (c.colors?.length) parts.push({ key: "colors", label: c.colors.map((k) => COLOR_FAMILIES[k]?.label ?? k).join(", ") });
  if (c.brand) parts.push({ key: "brand", label: c.brand });
  if (c.minPrice !== undefined && c.maxPrice !== undefined) parts.push({ key: "price", label: `${formatPrice(c.minPrice)} to ${formatPrice(c.maxPrice)}` });
  else if (c.maxPrice !== undefined) parts.push({ key: "price", label: `Under ${formatPrice(c.maxPrice)}` });
  else if (c.minPrice !== undefined) parts.push({ key: "price", label: `Over ${formatPrice(c.minPrice)}` });
  if (c.q) parts.push({ key: "q", label: `“${c.q}”` });
  return parts;
}

export function without(c: SearchCriteria, key: CriteriaKey): SearchCriteria {
  const next = { ...c };
  if (key === "price") {
    delete next.minPrice;
    delete next.maxPrice;
  } else delete next[key];
  return next;
}

export function criteriaToHref(c: SearchCriteria) {
  const sp = new URLSearchParams();
  if (c.q) sp.set("q", c.q);
  if (c.audience) sp.set("for", c.audience);
  if (c.categories?.length) sp.set("cat", c.categories.join("|"));
  if (c.colors?.length) sp.set("color", c.colors.join(","));
  if (c.brand) sp.set("brand", c.brand);
  if (c.minPrice !== undefined) sp.set("min", String(c.minPrice));
  if (c.maxPrice !== undefined) sp.set("max", String(c.maxPrice));
  if (c.occasion) sp.set("occasion", c.occasion);
  const qs = sp.toString();
  return qs ? `/search?${qs}` : "/search";
}

export function paramsToCriteria(sp: URLSearchParams): SearchCriteria {
  // A hand-typed ?q=coats under 500 is understood too.
  const c = parseQuery(sp.get("q") ?? "");
  const aud = sp.get("for");
  if (aud === "women" || aud === "men" || aud === "kids") c.audience = aud;
  const cat = sp.get("cat");
  if (cat) c.categories = cat.split("|").filter(Boolean);
  const color = sp.get("color");
  if (color) c.colors = color.split(",").filter((k) => k in COLOR_FAMILIES);
  const brand = sp.get("brand");
  if (brand && BRANDS.some((b) => b.name === brand)) c.brand = brand;
  const min = Number(sp.get("min"));
  if (sp.get("min") && Number.isFinite(min)) c.minPrice = min;
  const max = Number(sp.get("max"));
  if (sp.get("max") && Number.isFinite(max)) c.maxPrice = max;
  const occ = sp.get("occasion");
  if (occ && occ in OCCASIONS) c.occasion = occ;
  return c;
}
