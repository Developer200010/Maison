import type { Audience, Product } from "./types";
import { withImages } from "./images";

/*
 * DEMO CATALOGUE. Brands and retailers are fictional; affiliate URLs point to
 * example.com. Replace with an authorised affiliate feed (plan.md §6) before launch.
 *
 * Photos: each product uses two frames from ONE Pexels photo series (same garment,
 * different angle) — files at public/images/products/{id}-1.jpg and {id}-2.jpg.
 * `photoIds` records the source Pexels photo for each frame.
 */

type Seed = Omit<Product, "isMock" | "currency" | "images" | "affiliateUrl" | "lastUpdated"> & {
  lastUpdated?: string;
};

const seeds: Seed[] = [
  // ── Women ────────────────────────────────────────────────
  { id: "w-001", audience: "women", category: "Coats & Jackets", brand: "Atelier Nord", title: "Double-faced wool coat", description: "Cut long and easy through the shoulder, with deep patch pockets and a notch lapel. Unlined, so the wool does the structure.", price: 420, colors: ["Cream"], sizes: ["XS", "S", "M", "L"], material: "90% wool, 10% cashmere", retailer: "Northline", isNew: true, photoIds: [5822883, 5822884] },
  { id: "w-002", audience: "women", category: "Coats & Jackets", brand: "Hollis", title: "Belted cotton trench coat", description: "The classic, slightly softened: a deeper storm flap, a longer belt and a hem that hits mid-calf.", price: 295, colors: ["Sand"], sizes: ["XS", "S", "M", "L", "XL"], material: "Water-repellent cotton gabardine", retailer: "Atelier Row", isNew: true, photoIds: [10057716, 10057718] },
  { id: "w-003", audience: "women", category: "Coats & Jackets", brand: "Ostrander", title: "Oversized wool overcoat", description: "A dropped shoulder and a long, straight body that sits easily over a heavy knit.", price: 360, originalPrice: 450, colors: ["Black"], sizes: ["S", "M", "L"], material: "Wool blend", retailer: "The Common Store", photoIds: [19169360, 19169362] },
  { id: "w-004", audience: "women", category: "Dresses", brand: "Solène", title: "Satin slip mini dress", description: "A fluid satin slip cut just above the knee, with fine straps and a straight neckline. Made for evenings out.", price: 210, colors: ["Black"], sizes: ["XS", "S", "M", "L"], material: "100% viscose satin", retailer: "Atelier Row", isNew: true, photoIds: [15025274, 15025276] },
  { id: "w-005", audience: "women", category: "Suits & Tailoring", brand: "Oda Studio", title: "Longline linen blazer", description: "Single-breasted and cut long, to wear open over wide trousers or a slip dress.", price: 245, colors: ["Oat"], sizes: ["XS", "S", "M", "L"], material: "Linen-cotton blend", retailer: "Northline", photoIds: [18173600, 18173603] },
  { id: "w-006", audience: "women", category: "Suits & Tailoring", brand: "Solène", title: "Navy wool trouser suit", description: "A fitted single-button jacket with slim trousers, sold together. Sharp enough for evening.", price: 520, colors: ["Navy"], sizes: ["34", "36", "38", "40", "42"], material: "Wool twill", retailer: "Atelier Row", photoIds: [15666879, 15666876] },
  { id: "w-007", audience: "women", category: "Denim", brand: "Maren & Co.", title: "High-rise straight jean", description: "A high rise, a straight leg and a light vintage wash. Rigid at first; give it a week.", price: 165, colors: ["Light Wash"], sizes: ["24", "25", "26", "27", "28", "29", "30"], material: "100% cotton denim", retailer: "The Common Store", isNew: true, photoIds: [18904215, 18904213] },
  { id: "w-008", audience: "women", category: "Bags", brand: "Verane", title: "Leather flap crossbody bag", description: "Two front pockets, a magnetic flap and an adjustable strap. Holds a small notebook.", price: 340, colors: ["Chocolate"], material: "Smooth calf leather", retailer: "Atelier Row", isNew: true, photoIds: [19354495, 19354533] },
  { id: "w-009", audience: "women", category: "Bags", brand: "Verane", title: "Suede top-handle bag", description: "Structured, with a padlock closure and a single rolled handle.", price: 390, originalPrice: 460, colors: ["Tan"], material: "Suede", retailer: "Northline", photoIds: [1936851, 1936850] },
  { id: "w-010", audience: "women", category: "Shoes", brand: "Ostrander", title: "Block-heel leather ankle boot", description: "A stacked block heel, a lug sole and a side zip. Polished enough for tailoring.", price: 260, colors: ["Black"], sizes: ["36", "37", "38", "39", "40", "41"], material: "Calf leather", retailer: "The Common Store", photoIds: [27256450, 27256449] },
  { id: "w-011", audience: "women", category: "Knitwear", brand: "Aurèle", title: "Oatmeal wool crewneck", description: "A loose, slouchy crew knitted from a soft brushed yarn. Wear it oversized.", price: 165, colors: ["Oatmeal"], sizes: ["XS", "S", "M", "L"], material: "Wool-alpaca blend", retailer: "Northline", isNew: true, photoIds: [7760234, 7760233] },
  { id: "w-012", audience: "women", category: "Knitwear", brand: "Marlowe House", title: "Cotton V-neck cardigan", description: "Light, buttoned and a little roomy, in a soft garment-dyed cotton.", price: 140, colors: ["Sage"], sizes: ["XS", "S", "M", "L"], material: "Organic cotton", retailer: "The Common Store", photoIds: [12811534, 12811535] },
  { id: "w-013", audience: "women", category: "Knitwear", brand: "Marlowe House", title: "Striped wool cardigan", description: "Bold green stripes, a deep V and horn buttons. Built for layering.", price: 155, colors: ["Green Stripe"], sizes: ["S", "M", "L"], material: "Lambswool", retailer: "Atelier Row", photoIds: [15052342, 15052341] },
  { id: "w-014", audience: "women", category: "Knitwear", brand: "Aurèle", title: "Bobble-knit cardigan", description: "Hand-knitted in an exaggerated bobble stitch. A statement over a simple white dress.", price: 310, colors: ["Camel"], sizes: ["One size"], material: "Hand-knitted wool", retailer: "Northline", isNew: true, photoIds: [18851699, 18851697] },

  // ── Men ──────────────────────────────────────────────────
  { id: "m-001", audience: "men", category: "Coats & Jackets", brand: "Atelier Nord", title: "Belted camel overcoat", description: "Long, with a wide collar and a tie belt. Fits comfortably over a jacket.", price: 495, colors: ["Camel"], sizes: ["S", "M", "L", "XL"], material: "Wool-cashmere blend", retailer: "Northline", isNew: true, photoIds: [19454629, 19454627] },
  { id: "m-002", audience: "men", category: "Coats & Jackets", brand: "Hollis", title: "Wool car coat", description: "Hip length, single-breasted, with a clean back. Easy over a shirt or a knit.", price: 380, colors: ["Chocolate"], sizes: ["S", "M", "L", "XL"], material: "Wool melton", retailer: "Atelier Row", photoIds: [18726872, 18726868] },
  { id: "m-003", audience: "men", category: "Suits & Tailoring", brand: "Corin & Ash", title: "Unstructured rust blazer", description: "No padding, soft shoulders and patch pockets. Wear it like a cardigan.", price: 320, colors: ["Rust"], sizes: ["46", "48", "50", "52", "54"], material: "Wool flannel", retailer: "The Common Store", isNew: true, photoIds: [18726870, 18726873] },
  { id: "m-004", audience: "men", category: "Suits & Tailoring", brand: "Oda Studio", title: "Olive check sport coat", description: "A subtle check in a heavy tweed. Two buttons, three patch pockets.", price: 345, originalPrice: 410, colors: ["Olive"], sizes: ["46", "48", "50", "52", "54"], material: "Wool tweed", retailer: "Northline", photoIds: [9464630, 9464631] },
  { id: "m-005", audience: "men", category: "Denim", brand: "Maren & Co.", title: "Trucker denim jacket", description: "The four-pocket classic in a mid wash, cut a little roomier through the body.", price: 150, colors: ["Mid Wash"], sizes: ["S", "M", "L", "XL"], material: "100% cotton denim", retailer: "The Common Store", photoIds: [6764725, 6764728] },
  { id: "m-006", audience: "men", category: "Coats & Jackets", brand: "Maren & Co.", title: "Denim puffer jacket", description: "Quilted indigo denim with a stand collar. Warm without the bulk.", price: 220, colors: ["Indigo"], sizes: ["S", "M", "L", "XL"], material: "Cotton denim, recycled fill", retailer: "Atelier Row", isNew: true, photoIds: [6764036, 6764040] },
  { id: "m-007", audience: "men", category: "Knitwear", brand: "Corin & Ash", title: "Merino crew sweater", description: "Fine-gauge merino with a ribbed collar. Smart under a blazer, easy with jeans.", price: 135, colors: ["Burgundy"], sizes: ["S", "M", "L", "XL", "XXL"], material: "100% extra-fine merino", retailer: "Northline", photoIds: [26761836, 26761840] },

  // ── Kids ─────────────────────────────────────────────────
  { id: "k-001", audience: "kids", category: "Knitwear", brand: "Little Oak", title: "Ribbed knit sweater", description: "A chunky rib with a roomy fit, knitted from a soft non-itchy blend.", price: 58, colors: ["Sage"], sizes: ["3Y", "4Y", "6Y", "8Y"], material: "Cotton-wool blend", retailer: "Northline", isNew: true, photoIds: [5559989, 5559993] },
  { id: "k-002", audience: "kids", category: "Knitwear", brand: "Little Oak", title: "Soft knit pullover", description: "A brushed, cosy pullover in a gentle rose. Machine-washable.", price: 58, colors: ["Rose"], sizes: ["3Y", "4Y", "6Y", "8Y"], material: "Cotton-wool blend", retailer: "Northline", photoIds: [5559988, 5559987] },
  { id: "k-003", audience: "kids", category: "Coats & Jackets", brand: "Tidewell", title: "Hooded raincoat", description: "Fully waterproof, with taped seams, a peaked hood and easy snaps.", price: 64, colors: ["Yellow"], sizes: ["2Y", "3Y", "4Y", "6Y"], material: "Waterproof recycled polyester", retailer: "The Common Store", isNew: true, photoIds: [14753847, 14753849] },
  { id: "k-004", audience: "kids", category: "Dresses", brand: "Tidewell", title: "Tulle party dress", description: "Layers of soft tulle under a smooth satin bodice. Made for twirling.", price: 85, colors: ["Sky Blue"], sizes: ["2Y", "3Y", "4Y", "6Y"], material: "Tulle, satin lining", retailer: "Atelier Row", photoIds: [19646911, 19646913] },
  { id: "k-005", audience: "kids", category: "Dresses", brand: "Little Oak", title: "Corduroy pinafore dress", description: "A roomy pinafore to layer over tees and tights, with big front pockets.", price: 48, colors: ["Tan"], sizes: ["2Y", "3Y", "4Y", "6Y"], material: "Cotton corduroy", retailer: "The Common Store", photoIds: [6334325, 6334327] },
];

const CATALOGUE: Product[] = seeds.map((s) => ({
  ...s,
  isMock: true,
  currency: "USD",
  affiliateUrl: `https://example.com/go/${s.id}`,
  lastUpdated: s.lastUpdated ?? "2026-12-15T09:00:00Z",
  images: [`/images/products/${s.id}-1`, `/images/products/${s.id}-2`],
}));

export const AUDIENCES: Record<Audience, { title: string; dek: string }> = {
  women: {
    title: "Women",
    dek: "Coats with weight, knits that last, and tailoring cut with a little room. Chosen from the retailers we trust.",
  },
  men: {
    title: "Men",
    dek: "Overcoats, heavy knits and jackets worth keeping for years. Fewer pieces, better ones.",
  },
  kids: {
    title: "Kids",
    dek: "Clothes made to be climbed in, washed often and handed down. For toddlers to eight-year-olds.",
  },
};

export function isAudience(value: string): value is Audience {
  return value in AUDIENCES;
}

export function getProducts(audience?: Audience): Product[] {
  return CATALOGUE.filter((p) => !audience || p.audience === audience).map(withImages);
}

export function getProduct(id: string): Product | undefined {
  const p = CATALOGUE.find((x) => x.id === id);
  return p && withImages(p);
}

export function getProductsByIds(ids: string[]): Product[] {
  return ids.map(getProduct).filter((p): p is Product => Boolean(p));
}

export function getSimilar(product: Product, limit = 4): Product[] {
  const pool = getProducts(product.audience).filter((p) => p.id !== product.id);
  const sameCategory = pool.filter((p) => p.category === product.category);
  return [...sameCategory, ...pool.filter((p) => p.category !== product.category)].slice(0, limit);
}

export function getAllIds(): string[] {
  return CATALOGUE.map((p) => p.id);
}

export function getProductsByBrand(brandName: string): Product[] {
  return CATALOGUE.filter((p) => p.brand === brandName).map(withImages);
}

export function getBrands(): string[] {
  return [...new Set(CATALOGUE.map((p) => p.brand))].sort();
}
