"use client";

import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import gsap from "gsap";
import type { Product } from "@/lib/types";
import { AiIcon } from "../Icons";
import { AiAssistant } from "./AiAssistant";

/**
 * Floating "Ask the stylist" button on every page except the homepage (which has the
 * stylist in its search bar). Hover lifts it slightly and slides its label out (GSAP).
 */
export function FloatingStylist({ products }: { products: Product[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const icon = useRef<HTMLSpanElement>(null);

  if (pathname === "/") return null;

  const hover = (on: boolean) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = reduce ? 0 : 1;
    gsap.to(button.current, { y: on ? -4 : 0, duration: 0.35 * d, ease: "power2.out", overwrite: "auto" });
    gsap.to(label.current, { width: on ? "auto" : 0, autoAlpha: on ? 1 : 0, marginLeft: on ? 10 : 0, duration: 0.4 * d, ease: "power3.out", overwrite: "auto" });
    gsap.to(icon.current, { rotation: on ? 90 : 0, duration: 0.6 * d, ease: "power2.out", overwrite: "auto" });
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={() => {
          hover(false);
          setOpen(true);
        }}
        onMouseEnter={() => hover(true)}
        onMouseLeave={() => hover(false)}
        onFocus={() => hover(true)}
        onBlur={() => hover(false)}
        aria-label="Ask the stylist"
        aria-haspopup="dialog"
        className="fixed bottom-5 right-5 z-40 flex h-14 items-center rounded-full bg-ink pl-2 pr-2 text-paper md:bottom-8 md:right-8"
      >
        <span ref={icon} className="grid size-10 place-items-center rounded-full bg-paper">
          <AiIcon className="size-6" />
        </span>
        <span ref={label} className="t-label invisible block w-0 overflow-hidden whitespace-nowrap pr-2 opacity-0" aria-hidden="true">
          Ask the stylist
        </span>
      </button>
      <AiAssistant open={open} onClose={() => setOpen(false)} products={products} />
    </>
  );
}
