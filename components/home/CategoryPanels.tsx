"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export interface CategoryPanel {
  href: string;
  /** Lower-case audience name shown as "/men". */
  name: string;
  count: number;
  src: string | null;
  alt: string;
  position?: string;
}

/**
 * Three full-height photo panels side by side, the name set large in the bottom-left.
 * The whole panel is the link. The photo does NOT swap on hover; instead a
 * short GSAP tween slowly zooms it, deepens the shade and lifts the type.
 */
export function CategoryPanels({ panels }: { panels: CategoryPanel[] }) {
  const scope = useRef<HTMLUListElement>(null);
  const { contextSafe } = useGSAP({ scope });

  const animate = contextSafe((panel: HTMLElement, on: boolean) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const q = gsap.utils.selector(panel);
    const base = { duration: reduce ? 0 : 0.7, ease: "power3.out", overwrite: "auto" as const };

    gsap.to(q("[data-img]"), { ...base, duration: reduce ? 0 : 1.4, scale: on ? 1.06 : 1 });
    gsap.to(q("[data-shade]"), { ...base, opacity: on ? 1 : 0 });
    gsap.to(q("[data-copy]"), { ...base, y: on ? -8 : 0 });
  });

  return (
    <ul ref={scope} className="grid gap-4 md:grid-cols-3 md:gap-5 xl:gap-6" data-reveal-stagger>
      {panels.map((p) => (
        <li key={p.href}>
          <Link
            href={p.href}
            aria-label={`Shop ${p.name}, ${p.count} pieces`}
            className="relative block h-[78vh] max-h-[880px] min-h-[520px] overflow-hidden bg-ink text-white"
            onMouseEnter={(e) => animate(e.currentTarget, true)}
            onMouseLeave={(e) => animate(e.currentTarget, false)}
            onFocus={(e) => animate(e.currentTarget, true)}
            onBlur={(e) => animate(e.currentTarget, false)}
          >
            <div data-img className="absolute inset-0 will-change-transform">
              {p.src && (
                <Image src={p.src} alt={p.alt} fill sizes="(max-width: 768px) 100vw, 34vw" className="object-cover" style={p.position ? { objectPosition: p.position } : undefined} />
              )}
            </div>
            {/* Permanent scrim so the white type always reads, plus a hover-only deepening. */}
            <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/15 to-black/5" aria-hidden="true" />
            <div data-shade className="absolute inset-0 bg-black/20 opacity-0" aria-hidden="true" />

            <div className="absolute inset-x-0 bottom-0 p-6 md:p-6 xl:p-10">
              <div data-copy>
                <p className="text-center font-sans text-4xl font-normal leading-none tracking-tight md:text-2xl lg:text-3xl xl:text-4xl 2xl:text-5xl">
                  {p.name.replace(/s$/, "")}swear
                </p>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
