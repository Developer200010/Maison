"use client";

import Link from "next/link";
import { PRIMARY_NAV, SECONDARY_NAV } from "@/lib/nav";

/** Native <details> disclosure: keyboard accessible, no animation. Closes after a link is chosen. */
export function MobileNavigation() {
  return (
    <details className="group">
      <summary className="t-label cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Menu</span>
        <span className="hidden group-open:inline">Close</span>
      </summary>
      <nav
        aria-label="Mobile"
        className="absolute inset-x-0 top-29 z-40 border-y border-ink bg-paper"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) e.currentTarget.closest("details")?.removeAttribute("open");
        }}
      >
        <ul className="frame py-6">
          {PRIMARY_NAV.map((item) => (
            <li key={item.href} className="border-b border-rule">
              <Link href={item.href} className="t-h2 block py-3">
                {item.label}
              </Link>
            </li>
          ))}
          {[...SECONDARY_NAV, { href: "/search", label: "Search" }].map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="t-label block py-3">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </details>
  );
}
