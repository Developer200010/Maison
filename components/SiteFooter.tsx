import Image from "next/image";
import Link from "next/link";
import { CookieSettingsLink } from "./consent/CookieConsent";
import { TourLink } from "./tour/SearchTour";

const GROUPS = [
  { title: "Explore", links: [["Home", "/"], ["Women", "/women"], ["Men", "/men"], ["Kids", "/kids"]] },
  { title: "Discover", links: [["Collections", "/collections"], ["Brands", "/brands"], ["Editorial", "/editorial"]] },
  { title: "Account", links: [["Wishlist", "/wishlist"]] },
  { title: "Information", links: [["About", "/about"], ["Contact", "/contact"], ["FAQs", "/faq"]] },
  { title: "Legal", links: [["Privacy policy", "/privacy"], ["Terms of use", "/terms"], ["Cookie policy", "/cookies"], ["Affiliate disclosure", "/affiliate-disclosure"]] },
] as const;

/** The back page: ink ground, paper type. */
export function SiteFooter() {
  return (
    <footer className="mt-auto bg-ink text-paper">
      <div className="frame pt-16 md:pt-24">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="font-display text-5xl tracking-[0.18em]">MAISON</p>
            <p className="mt-6 max-w-[38ch] text-sm leading-relaxed text-paper/70">
              An edited guide to clothes worth buying. We don&apos;t sell anything ourselves: every piece links to
              the retailer that does, and we may earn a commission when you buy.
            </p>
            <Link
              href="/#community"
              className="t-label relative z-10 mt-8 inline-flex h-12 items-center border border-paper bg-paper px-6 text-ink transition-colors hover:bg-paper-deep focus-visible:outline-paper"
            >
              Join our community
            </Link>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8 md:grid-cols-5">
            {GROUPS.map((g) => (
              <div key={g.title}>
                <h2 className="t-label text-paper/50">{g.title}</h2>
                <ul className="mt-4 space-y-2 text-sm">
                  {g.links.map(([label, href]) => (
                    <li key={href}>
                      <Link href={href} className="link-rule">
                        {label}
                      </Link>
                    </li>
                  ))}
                  {g.title === "Information" && (
                    <li>
                      <TourLink className="link-rule cursor-pointer text-left" />
                    </li>
                  )}
                  {g.title === "Legal" && (
                    <li>
                      <CookieSettingsLink className="link-rule cursor-pointer text-left" />
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="t-label mt-16 flex flex-col gap-2 border-t border-paper/20 py-6 text-paper/50 sm:flex-row sm:justify-between">
          <span>© 2026 Maison. Prices and availability are set by retailers and may change.</span>
        </div>

        {/* Digital Heroes credit */}
        <div className="flex flex-col items-center justify-center gap-3 border-t border-paper/20 py-6 text-xs text-paper/70 sm:flex-row">
          <span>
            Made with ❤️ by{" "}
            <a href="https://digitalheroesco.com/" target="_blank" rel="noopener" className="link-rule text-paper">
              Digital Heroes
            </a>
          </span>
          <a href="https://digitalheroesco.com/" target="_blank" rel="noopener" aria-label="Digital Heroes website">
            <Image src="/brand/digital-heroes-logo.webp" alt="Digital Heroes" width={300} height={112} className="h-9 w-auto" />
          </a>
        </div>
      </div>
    </footer>
  );
}
