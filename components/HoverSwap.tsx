"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

interface Props {
  src: string;
  hoverSrc: string;
  alt: string;
  sizes: string;
  preload?: boolean;
  style?: CSSProperties;
  /** "card": the nearest `group/card` ancestor triggers the swap; "self": the image itself. */
  group: "self" | "card";
}

/**
 * Two stacked photos of the same subject. On hover (or keyboard focus) of the trigger,
 * GSAP crossfades to the second photo: it fades in while settling from a slight zoom,
 * and the first photo eases back. Instant when the user prefers reduced motion.
 */
export function HoverSwap({ src, hoverSrc, alt, sizes, preload, style, group }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLImageElement>(null);
  const top = useRef<HTMLImageElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const trigger = (group === "card" ? el.closest<HTMLElement>('[class~="group/card"]') : null) ?? el;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      gsap.set(top.current, { autoAlpha: 0, scale: 1.06 });

      const show = () => {
        if (reduce) return gsap.set(top.current, { autoAlpha: 1, scale: 1 });
        gsap.to(top.current, { autoAlpha: 1, scale: 1, duration: 0.7, ease: "power2.out", overwrite: true });
        gsap.to(base.current, { scale: 1.04, duration: 0.7, ease: "power2.out", overwrite: true });
      };
      const hide = () => {
        if (reduce) return gsap.set(top.current, { autoAlpha: 0 });
        gsap.to(top.current, { autoAlpha: 0, scale: 1.06, duration: 0.55, ease: "power2.inOut", overwrite: true });
        gsap.to(base.current, { scale: 1, duration: 0.55, ease: "power2.inOut", overwrite: true });
      };
      const onFocusOut = (e: FocusEvent) => {
        if (!trigger.contains(e.relatedTarget as Node | null)) hide();
      };

      trigger.addEventListener("pointerenter", show);
      trigger.addEventListener("pointerleave", hide);
      trigger.addEventListener("focusin", show);
      trigger.addEventListener("focusout", onFocusOut);
      return () => {
        trigger.removeEventListener("pointerenter", show);
        trigger.removeEventListener("pointerleave", hide);
        trigger.removeEventListener("focusin", show);
        trigger.removeEventListener("focusout", onFocusOut);
      };
    },
    { scope: root, dependencies: [group] },
  );

  return (
    <div ref={root} className="absolute inset-0">
      <Image ref={base} src={src} alt={alt} fill sizes={sizes} preload={preload} className="object-cover will-change-transform" style={style} />
      <Image
        ref={top}
        src={hoverSrc}
        alt=""
        aria-hidden="true"
        fill
        sizes={sizes}
        className="invisible object-cover opacity-0 will-change-transform"
        style={style}
      />
    </div>
  );
}
