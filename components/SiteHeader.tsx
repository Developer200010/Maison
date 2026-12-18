import Link from "next/link";
import { PRIMARY_NAV, SECONDARY_NAV } from "@/lib/nav";
import { getProducts, getProductsByIds } from "@/lib/products";
import { SearchBar } from "./search/SearchBar";
import { TourButton } from "./tour/SearchTour";
import { MobileNavigation } from "./MobileNavigation";
import { WishlistCount } from "./WishlistCount";

export function SiteHeader() {
  return (
    <header className="relative border-b border-ink">
      {/* Masthead strip of a printed magazine. */}
      <div className="bg-ink text-paper">
        <div className="frame t-label flex h-9 items-center justify-between text-paper/80">
          <span className="text-paper">The Winter Issue</span>
          <span className="hidden sm:inline">We link to retailers. You buy from them.</span>
          <span>Prices in USD</span>
        </div>
      </div>

      <div className="frame grid h-20 grid-cols-[1fr_auto_1fr] items-center md:h-24">
        <nav aria-label="Primary" className="hidden md:block">
          <ul className="t-label flex gap-7">
            {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link-rule">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:hidden">
          <MobileNavigation />
        </div>

        <Link href="/" className="font-display text-[2rem] leading-none tracking-[0.18em] md:text-[2.75rem]" aria-label="Maison home">
          MAISON
        </Link>

        <div className="t-label flex items-center justify-end gap-6">
          <Link href="/wishlist" className="link-rule">
            Wishlist <WishlistCount />
          </Link>
        </div>
      </div>

      {/* Search: text, photo and the AI stylist. */}
      <div className="frame flex items-center justify-center gap-2 pb-5 sm:gap-3">
        <div className="w-full max-w-2xl">
          <SearchBar products={getProducts()} photoSamples={getProductsByIds(["m-001", "w-008", "w-012", "k-003"])} />
        </div>
        <TourButton />
      </div>
    </header>
  );
}
