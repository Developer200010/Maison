import Image from "next/image";
import { HoverSwap } from "./HoverSwap";

interface Props {
  src: string | null;
  /** Second photo of the same subject, shown while the pointer is over the image. */
  hoverSrc?: string | null;
  alt: string;
  /** CSS aspect-ratio, e.g. "4 / 5" */
  ratio: string;
  sizes: string;
  /** Shown on the placeholder so the team knows which file belongs here. */
  label: string;
  hint?: string;
  preload?: boolean;
  className?: string;
  /** CSS object-position for the crop, e.g. "top". */
  position?: string;
  /**
   * Name of the hover group that triggers the swap. Defaults to the image itself;
   * pass "card" when an ancestor has the `group/card` class so hovering the whole
   * card (image + caption) swaps the photo.
   */
  hoverGroup?: "self" | "card";
}

/**
 * A photo, or — until the photo is supplied — an "FPO" (for placement only)
 * block in the print-layout tradition, labelled with the file it expects.
 *
 * The hover photo is stacked on top, hidden, so it loads with the card; HoverSwap
 * crossfades to it with GSAP on hover or keyboard focus.
 */
export function ImageSlot({ src, hoverSrc, alt, ratio, sizes, label, hint, preload, className = "", position, hoverGroup = "self" }: Props) {
  const style = position ? { objectPosition: position } : undefined;

  return (
    <div className={`relative overflow-hidden bg-paper-deep ${className}`} style={{ aspectRatio: ratio }}>
      {src && hoverSrc ? (
        <HoverSwap src={src} hoverSrc={hoverSrc} alt={alt} sizes={sizes} preload={preload} style={style} group={hoverGroup} />
      ) : src ? (
        <Image src={src} alt={alt} fill sizes={sizes} preload={preload} className="object-cover" style={style} />
      ) : (
        <div className="absolute inset-0 flex flex-col justify-between border border-rule p-4 text-stone" role="img" aria-label={alt}>
          <span className="t-label">FPO</span>
          <span className="block">
            <span className="t-label block text-ink-soft">{label}</span>
            {hint && <span className="mt-1 block max-w-[34ch] text-xs leading-snug">{hint}</span>}
          </span>
        </div>
      )}
    </div>
  );
}
