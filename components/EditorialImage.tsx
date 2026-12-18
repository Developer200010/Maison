import { resolveImage } from "@/lib/images";
import type { ImageSlot as Slot } from "@/lib/types";
import { ImageSlot } from "./ImageSlot";

interface Props {
  slot: Slot;
  alt: string;
  sizes: string;
  preload?: boolean;
  className?: string;
  hoverGroup?: "self" | "card";
}

/** Server component: looks up an editorial slot from lib/image-slots.ts. */
export function EditorialImage({ slot, alt, sizes, preload, className, hoverGroup }: Props) {
  return (
    <ImageSlot
      src={resolveImage(slot.path)}
      hoverSrc={slot.hoverPath ? resolveImage(slot.hoverPath) : null}
      alt={alt}
      ratio={slot.ratio.replace(":", " / ")}
      sizes={sizes}
      preload={preload}
      position={slot.position}
      hoverGroup={hoverGroup}
      label={`${slot.key} · ${slot.ratio}`}
      hint={slot.brief}
      className={className}
    />
  );
}
