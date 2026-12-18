import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { WishlistGrid } from "@/components/WishlistGrid";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return (
    <>
      <div className="frame pt-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Wishlist" }]} />
      </div>
      <header className="frame pb-10 pt-8">
        <h1 className="t-display">Wishlist</h1>
        <p className="mt-4 text-ink-soft">Saved on this device. Prices and availability are set by each retailer.</p>
      </header>
      <section className="frame mb-24">
        <WishlistGrid products={getProducts()} />
      </section>
    </>
  );
}
