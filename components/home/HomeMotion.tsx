"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Scroll animations for the homepage only. Mark elements inside it with:
 *   data-reveal          fades and rises into place when it scrolls into view
 *   data-reveal-stagger  its direct children do the same, one after another
 *
 * globals.css hides the marked elements before paint (only when JS runs and the
 * user hasn't asked for reduced motion), so nothing flashes before it animates.
 * With reduced motion, nothing is hidden and nothing moves.
 */
export function HomeMotion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const from = { autoAlpha: 0, y: 48 };
        const to = { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out" };

        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.fromTo(el, from, { ...to, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
        });

        gsap.utils.toArray<HTMLElement>("[data-reveal-stagger]").forEach((group) => {
          gsap.fromTo(group.children, from, { ...to, stagger: 0.12, scrollTrigger: { trigger: group, start: "top 85%", once: true } });
        });      });
    },
    { scope },
  );

  return (
    <div ref={scope} className="reveal-scope">
      {children}
    </div>
  );
}
