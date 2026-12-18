import fs from "node:fs";
import path from "node:path";
import type { Product } from "./types";

// Server-only helper: resolves an extension-less public path to a real file, or null.
const EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];
const PUBLIC_DIR = path.join(process.cwd(), "public");

/**
 * Returns e.g. "/images/home/hero.jpg?v=1734567890123". The ?v= is the file's
 * modified time, so replacing a photo with the same name changes the URL and
 * the browser / image optimiser can never serve the old cached version.
 */
export function resolveImage(publicPath: string | null): string | null {
  if (!publicPath) return null;
  for (const ext of EXTENSIONS) {
    const file = path.join(PUBLIC_DIR, publicPath + ext);
    if (fs.existsSync(file)) return `${publicPath}${ext}?v=${Math.round(fs.statSync(file).mtimeMs)}`;
  }
  return null;
}

/** Same cache-busting for any public file given with its extension (videos, posters). */
export function resolveAsset(publicPath: string): string | null {
  const file = path.join(PUBLIC_DIR, publicPath);
  return fs.existsSync(file) ? `${publicPath}?v=${Math.round(fs.statSync(file).mtimeMs)}` : null;
}

/** Resolves every photo of a product; photos whose file is missing are dropped. */
export function withImages(product: Product): Product {
  return {
    ...product,
    images: product.images.map(resolveImage).filter((src): src is string => src !== null),
  };
}

/** Resolves a [main, hover] pair; the hover is null when either file is missing. */
export function resolvePair(pair: [string, string] | [string]): { src: string | null; hover: string | null } {
  const src = resolveImage(pair[0]);
  const hover = pair[1] ? resolveImage(pair[1]) : null;
  return { src, hover: src ? hover : null };
}
