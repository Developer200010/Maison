"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { COLOR_FAMILIES, colorFamiliesOf, criteriaToHref, nearestFamily } from "@/lib/search";
import type { Product } from "@/lib/types";
import { CameraIcon, CheckIcon, UploadIcon } from "../Icons";
import { MiniProduct } from "./MiniProduct";
import { Overlay } from "./Overlay";

gsap.registerPlugin(useGSAP);

type Stage = "idle" | "analyzing" | "done";
interface Shot {
  src: string;
  /** Set when the shopper picked one of our sample photos. */
  sample?: Product;
}
interface Detection {
  families: string[];
  category?: string;
}

const MAX_BYTES = 15 * 1024 * 1024;
const STEP_SECONDS = 0.85;

/**
 * Reads the main colours from the middle of the photo (where the garment usually is)
 * and maps them to our colour families. Real pixels, simple maths: no AI yet.
 */
async function readColours(src: string): Promise<string[]> {
  const img = new window.Image();
  img.src = src;
  await img.decode();
  const size = 48;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  const sx = img.naturalWidth * 0.2;
  const sy = img.naturalHeight * 0.2;
  ctx.drawImage(img, sx, sy, img.naturalWidth * 0.6, img.naturalHeight * 0.65, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);

  const counts: Record<string, number> = {};
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    if (r > 242 && g > 242 && b > 242) continue; // plain white backdrop
    const fam = nearestFamily(r, g, b);
    counts[fam] = (counts[fam] ?? 0) + 1;
    total++;
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .filter(([, n], i) => i === 0 || n / total > 0.14)
    .slice(0, 2)
    .map(([k]) => k);
}

function rankMatches(products: Product[], shot: Shot, det: Detection): Product[] {
  return products
    .map((p) => {
      const fams = colorFamiliesOf(p);
      let score = 0;
      det.families.forEach((f, i) => fams.includes(f) && (score += i === 0 ? 3 : 2));
      if (det.category && p.category === det.category) score += 3;
      if (shot.sample && p.audience === shot.sample.audience) score += 1;
      if (shot.sample?.id === p.id) score += 10;
      return { p, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ p }) => p);
}

export function PhotoSearch({ open, onClose, products, samples }: { open: boolean; onClose: () => void; products: Product[]; samples: Product[] }) {
  const [stage, setStage] = useState<Stage>("idle");
  const [shot, setShot] = useState<Shot | null>(null);
  const [det, setDet] = useState<Detection | null>(null);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [refine, setRefine] = useState<string>("all");
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const scope = useRef<HTMLDivElement>(null);
  const objectUrl = useRef<string | null>(null);
  const run = useRef(0);
  const timeline = useRef<gsap.core.Timeline | null>(null);

  const steps = ["Reading your photo", "Finding the main piece", "Picking out the colours", `Comparing with ${products.length} pieces`];

  const reset = useCallback(() => {
    run.current++; // abandons any analysis still in flight
    timeline.current?.kill();
    setStage("idle");
    setShot(null);
    setDet(null);
    setStep(0);
    setError("");
    setRefine("all");
  }, []);

  useEffect(() => {
    if (!open) reset();
  }, [open, reset]);

  useEffect(() => () => {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
  }, []);

  const analyse = async (next: Shot) => {
    const id = ++run.current;
    timeline.current?.kill();
    setShot(next);
    setDet(null);
    setStep(0);
    setRefine("all");
    setStage("analyzing");

    // The step-by-step progress is paced by a GSAP timeline; colour reading runs alongside it.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pace = reduce ? 0.35 : STEP_SECONDS;
    const tl = gsap.timeline();
    timeline.current = tl;
    steps.forEach((_, i) => tl.call(() => setStep(i), [], i * pace));
    tl.to({}, { duration: pace });
    const paced = new Promise<void>((resolve) => tl.eventCallback("onComplete", () => resolve()));

    const reading: Promise<Detection> = next.sample
      ? Promise.resolve({ families: colorFamiliesOf(next.sample), category: next.sample.category })
      : readColours(next.src).then((families) => ({ families })).catch(() => ({ families: [] }));

    const [detection] = await Promise.all([reading, paced]);
    if (id !== run.current) return;
    setDet(detection);
    setStep(steps.length);
    setStage("done");
  };

  const onFile = (file: File | undefined) => {
    setError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("That file isn't a photo. Try a JPG, PNG or WebP.");
    if (file.size > MAX_BYTES) return setError("That photo is over 15 MB. Try a smaller one.");
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = URL.createObjectURL(file);
    analyse({ src: objectUrl.current });
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    onFile(e.dataTransfer.files?.[0]);
  };

  // Scan line while analysing; results rise in once done.
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (stage === "analyzing") {
        gsap.fromTo("[data-scan]", { top: "0%" }, { top: "100%", duration: 1.3, ease: "sine.inOut", repeat: -1, yoyo: true });
      }
      if (stage === "done") {
        gsap.from("[data-result]", { autoAlpha: 0, y: 16, duration: 0.45, ease: "power3.out", stagger: 0.07 });
      }
    },
    { scope, dependencies: [stage], revertOnUpdate: true },
  );

  // The current step's marker pulses gently.
  useGSAP(
    () => {
      if (stage !== "analyzing" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.to("[data-pulse]", { opacity: 0.25, duration: 0.5, repeat: -1, yoyo: true });
    },
    { scope, dependencies: [stage, step], revertOnUpdate: true },
  );

  const matches = useMemo(() => (shot && det ? rankMatches(products, shot, det) : []), [products, shot, det]);
  const refineOptions = useMemo(() => [...new Set(matches.map((p) => p.category))], [matches]);
  const shown = refine === "all" ? matches : matches.filter((p) => p.category === refine);
  const seeAllHref = det ? criteriaToHref({ colors: det.families, categories: refine !== "all" ? [refine] : det.category ? [det.category] : undefined }) : "/search";

  return (
    <Overlay
      open={open}
      onClose={onClose}
      title={
        <>
          <CameraIcon /> Search by photo
        </>
      }
      subtitle="Upload a photo of something you like and we'll find pieces that look like it."
    >
      <div ref={scope} className="flex-1 overflow-y-auto px-6 py-6">
        {stage === "idle" && (
          <>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`flex flex-col items-center justify-center border border-dashed px-6 py-14 text-center ${dragging ? "border-ink bg-paper-deep" : "border-stone"}`}
            >
              <UploadIcon className="size-8" />
              <p className="t-h3 mt-4">Upload a photo</p>
              <p className="mt-2 text-sm text-stone">Drag it here, or choose one from your device. JPG, PNG or WebP, up to 15 MB.</p>
              <button type="button" data-autofocus onClick={() => fileInput.current?.click()} className="btn mt-6">
                Choose a photo
              </button>
              <input ref={fileInput} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => onFile(e.target.files?.[0])} />
            </div>
            {error && (
              <p role="alert" className="mt-3 text-sm text-ink">
                {error}
              </p>
            )}

            <p className="t-label mt-8 text-stone">No photo to hand? Try one of ours</p>
            <ul className="mt-3 grid grid-cols-4 gap-3">
              {samples.map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => analyse({ src: s.images[0], sample: s })} className="block w-full outline-offset-2 hover:opacity-80" aria-label={`Search with a photo of the ${s.title}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.images[0]} alt="" className="aspect-[3/4] w-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {stage !== "idle" && shot && (
          <div className="grid gap-8 sm:grid-cols-[200px_1fr]">
            <div>
              <div className="relative overflow-hidden bg-paper-deep">
                {/* Uploaded photos are local blob: URLs, which the image optimiser can't fetch. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={shot.src} alt="Your photo" className="aspect-[3/4] w-full object-cover" />
                {stage === "analyzing" && (
                  <>
                    <span className="absolute inset-0 bg-black/20" aria-hidden="true" />
                    <span data-scan className="absolute inset-x-0 h-0.5 bg-white" aria-hidden="true" />
                  </>
                )}
              </div>
              {stage === "done" && (
                <button type="button" onClick={reset} className="btn-outline mt-3 w-full">
                  Try another photo
                </button>
              )}
            </div>

            <div>
              {stage === "analyzing" && (
                <>
                  <p className="t-h3">Looking at your photo</p>
                  <ol className="mt-6 space-y-4" aria-live="polite">
                    {steps.map((label, i) => (
                      <li key={label} className={`flex items-center gap-3 ${i > step ? "text-stone" : "text-ink"}`}>
                        <span className={`grid size-6 place-items-center border ${i < step ? "border-ink bg-ink text-paper" : "border-rule"}`}>
                          {i < step ? <CheckIcon className="size-4" /> : i === step ? <span data-pulse className="size-2 bg-ink" /> : null}
                        </span>
                        {label}
                      </li>
                    ))}
                  </ol>
                </>
              )}

              {stage === "done" && det && (
                <>
                  <div data-result>
                    <p className="t-label text-stone">What we see</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {det.category && <li className="border border-ink px-3 py-1.5 text-sm">{det.category}</li>}
                      {det.families.map((f) => (
                        <li key={f} className="flex items-center gap-2 border border-ink px-3 py-1.5 text-sm">
                          <span className="size-3 border border-black/10" style={{ background: COLOR_FAMILIES[f].swatch }} aria-hidden="true" />
                          {COLOR_FAMILIES[f].label}
                        </li>
                      ))}
                      {!det.category && !det.families.length && <li className="text-sm text-stone">We couldn&apos;t read this photo clearly.</li>}
                    </ul>
                  </div>

                  {refineOptions.length > 1 && (
                    <div data-result className="mt-6">
                      <p className="t-label text-stone">Narrow it down</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {["all", ...refineOptions].map((o) => (
                          <button
                            key={o}
                            type="button"
                            aria-pressed={refine === o}
                            onClick={() => setRefine(o)}
                            className={`t-label border px-3 py-1.5 ${refine === o ? "border-ink bg-ink text-paper" : "border-rule hover:border-ink"}`}
                          >
                            {o === "all" ? "Everything" : o}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <p data-result className="t-h3 mt-8">
                    {shown.length ? `${shown.length} similar ${shown.length === 1 ? "piece" : "pieces"}` : "No close matches yet"}
                  </p>
                  <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3">
                    {shown.slice(0, 6).map((p) => (
                      <li key={p.id} data-result>
                        <MiniProduct product={p} onNavigate={onClose} tag={shot.sample?.id === p.id ? "Exact match" : undefined} />
                      </li>
                    ))}
                  </ul>
                  {shown.length > 0 && (
                    <Link data-result href={seeAllHref} onClick={onClose} className="btn mt-6">
                      See all matches
                    </Link>
                  )}
                  <p data-result className="mt-6 text-xs leading-relaxed text-stone">
                    Matches are based on the colours in your photo{shot.sample ? " and the type of piece" : ""}. Your photo stays on your device.
                  </p>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </Overlay>
  );
}
