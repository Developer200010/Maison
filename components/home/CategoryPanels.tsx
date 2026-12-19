"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export interface CategoryPanel {
  href: string;
  /** Lower-case audience name, e.g. "women". */
  name: string;
  /** One short line shown when the panel is open. */
  tagline: string;
  count: number;
  src: string | null;
  alt: string;
  position?: string;
}

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

/**
 * Expanding accordion gallery. On desktop the panels sit side by side: the active one
 * widens to show its story and button, the others fold into slim strips with a
 * vertical label. Hovering or focusing a strip opens it. On mobile the panels stack,
 * each fully open.
 */
export function CategoryPanels({ panels }: { panels: CategoryPanel[] }) {
  const [active, setActive] = useState(0);

  return (
    <ul className="flex flex-col gap-3 md:h-[78vh] md:max-h-[820px] md:min-h-[540px] md:flex-row" data-reveal-stagger>
      {panels.map((p, i) => {
        const on = i === active;
        const label = p.name.charAt(0).toUpperCase() + p.name.slice(1);
        const stem = label.replace(/s$/, "");

        return (
          <li
            key={p.href}
            data-active={on}
            onMouseEnter={() => setActive(i)}
            className={`group relative h-[460px] overflow-hidden bg-ink transition-[flex-grow] duration-700 md:h-auto md:min-w-0 md:basis-0 ${EASE} ${
              on ? "md:grow-4" : "md:grow"
            }`}
          >
            <Link
              href={p.href}
              onFocus={() => setActive(i)}
              aria-label={`Shop ${p.name}, ${p.count} pieces`}
              className="absolute inset-0 block text-paper focus-visible:outline-offset-[-4px] focus-visible:outline-paper"
            >
              {p.src && (
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 60vw"
                  className={`object-cover transition-transform duration-1000 group-hover:scale-105 ${EASE}`}
                  style={p.position ? { objectPosition: p.position } : undefined}
                />
              )}

              {/* Scrim: light at the top, deep at the bottom; folded strips get a little darker. */}
              <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-black/0" aria-hidden="true" />
              <div
                className="absolute inset-0 hidden bg-black/35 transition-opacity duration-500 md:block md:group-data-[active=true]:opacity-0"
                aria-hidden="true"
              />

              {/* Folded strip: vertical label (desktop only). */}
              <div
                className="absolute inset-0 hidden flex-col items-center justify-between py-8 transition-opacity duration-300 md:flex md:group-data-[active=true]:opacity-0"
                aria-hidden="true"
              >
                <span className="t-label text-paper/70">{p.count}</span>
                <span className="font-display text-3xl tracking-wide [writing-mode:vertical-rl] rotate-180 lg:text-4xl">
                  {stem}
                  <em>swear</em>
                </span>
              </div>

              {/* Open panel: story and button. Fixed width so the text never reflows while the panel grows. */}
              <div
                className={`absolute inset-x-0 bottom-0 p-6 transition-all duration-500 sm:p-8 md:right-auto md:w-[440px] md:max-w-full md:translate-y-6 md:p-10 md:opacity-0 md:group-data-[active=true]:translate-y-0 md:group-data-[active=true]:opacity-100 md:group-data-[active=true]:delay-200 ${EASE}`}
              >
                <p className="t-h1">
                  {stem}
                  <em>swear</em>
                </p>
                {/* Liquid-glass button: frosted, translucent, with a soft top highlight. */}
                <span
                  className={`t-label relative mt-6 inline-flex h-12 items-center overflow-hidden rounded-[5px] border border-white/35 bg-white/15 px-8 text-paper shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-1px_0_rgba(255,255,255,0.1),0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur-md backdrop-saturate-150 transition-all duration-500 group-hover:border-white/60 group-hover:bg-white/25 ${EASE}`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-white/25 to-transparent"
                  />
                  <span className="relative">Explore</span>
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
