import Link from "next/link";
import { ImageSlot } from "./ImageSlot";
import type { Audience, Wordmark } from "@/lib/types";

export interface BrandCardData {
  slug: string;
  name: string;
  wordmark: Wordmark;
  focus: string;
  count: number;
  audiences: Audience[];
  src: string | null;
  hover: string | null;
}

/** Type treatment per brand, standing in for a logo. */
export const WORDMARK_CLASS: Record<Wordmark, string> = {
  serif: "font-display",
  "serif-italic": "font-display italic",
  caps: "font-sans font-medium uppercase tracking-[0.22em]",
  bold: "font-sans font-bold tracking-tight",
  sans: "font-sans font-normal tracking-wide",
};

/** Spaced capitals read larger than lowercase, so they're set a step smaller. */
const WORDMARK_SIZE: Record<Wordmark, string> = {
  serif: "text-4xl md:text-5xl",
  "serif-italic": "text-4xl md:text-5xl",
  caps: "text-2xl md:text-3xl",
  bold: "text-4xl md:text-[2.75rem]",
  sans: "text-4xl md:text-5xl",
};

interface Props {
  brand: BrandCardData;
  sizes: string;
  /** Carousel clones are hidden from assistive tech and the tab order. */
  hidden?: boolean;
}

/** Photo card with the brand name set in white over a flat black scrim (phia-style). */
export function BrandCard({ brand, sizes, hidden }: Props) {
  return (
    <Link
      href={`/brands/${brand.slug}`}
      className="group/card relative block"
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      aria-label={hidden ? undefined : `${brand.name}: ${brand.focus}`}
      draggable={false}
    >
      <ImageSlot src={brand.src} hoverSrc={brand.hover} alt="" ratio="4 / 5" sizes={sizes} label={`brand ${brand.slug}`} hoverGroup="card" />
      <span className="pointer-events-none absolute inset-0 bg-black/25 group-hover/card:bg-black/35" aria-hidden="true" />
      <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
        <span title={brand.name} className={`block max-w-full truncate leading-tight ${WORDMARK_SIZE[brand.wordmark]} ${WORDMARK_CLASS[brand.wordmark]}`}>{brand.name}</span>
      </span>
      <span className="t-label pointer-events-none absolute inset-x-0 bottom-0 p-4 text-center text-white">{brand.focus}</span>
    </Link>
  );
}
