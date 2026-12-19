"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeftIcon, ArrowRightIcon, CollapseIcon, ExpandIcon, ImageIcon, PauseIcon, PlayIcon, VideoIcon } from "../Icons";
import { HeroVideo } from "./HeroVideo";

gsap.registerPlugin(useGSAP);

/** Seconds each cover story stays before the next one fades in. */
const DURATION = 6.5;

export interface HeroSlide {
  key: string;
  /** Tab label, e.g. "Women". */
  label: string;
  kicker: string;
  /** Headline: plain part, then the part set in italics. */
  title: [string, string];
  copy: string;
  src: string | null;
  alt: string;
  position?: string;
  primary: { href: string; label: string };
  secondary: { href: string; label: string };
  /** Three pieces from the story, shown under the copy. */
  look: { id: string; href: string; brand: string; title: string; price: string; src: string | null }[];
  /** Optional short looping clip for video mode. */
  video?: { src: string; poster: string | null };
}

type Mode = "photo" | "video";

/**
 * Homepage cover: three rotating cover stories (Women, Men, Kids).
 * GSAP crossfades the photos and lifts each story's text in; a line under the active
 * tab fills while the story plays. It keeps rotating on hover and focus; only the
 * pause button stops it. With reduced motion requested it doesn't rotate on its own.
 */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  // Photo is the default; videos are only downloaded once the visitor picks Video.
  const [mode, setMode] = useState<Mode>("photo");
  // Indexes of slides whose photo / video has loaded; drives the skeleton.
  const [loaded, setLoaded] = useState<number[]>([]);
  const [videoReady, setVideoReady] = useState<number[]>([]);
  const toggle = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);

  // Keep the button's icon in step with the browser (Esc also leaves full screen).
  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === media.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const toggleFullscreen = () => {
    const el = media.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    } else {
      // iPhone Safari has no element full screen; it can still open the playing video full screen.
      const v = el.querySelector<HTMLVideoElement & { webkitEnterFullscreen?: () => void }>(`[data-img="${index}"] video`);
      if (v?.currentSrc) v.webkitEnterFullscreen?.();
    }
  };
  const root = useRef<HTMLElement>(null);
  const prev = useRef(0);
  const progress = useRef<gsap.core.Tween | null>(null);

  const next = useCallback(() => setIndex((i) => (i + 1) % slides.length), [slides.length]);
  const previous = useCallback(() => setIndex((i) => (i - 1 + slides.length) % slides.length), [slides.length]);

  // In full screen, the keyboard arrows move between stories too.
  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") previous();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen, next, previous]);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const d = reduce ? 0 : 1;
      const q = gsap.utils.selector(root);
      const from = prev.current;
      const to = index;

      if (from !== to) {
        gsap.to(q(`[data-img="${from}"]`), { autoAlpha: 0, duration: 0.9 * d, ease: "power2.out" });
        gsap.fromTo(q(`[data-img="${to}"]`), { autoAlpha: 0, scale: 1.05 }, { autoAlpha: 1, scale: 1, duration: 1.3 * d, ease: "power2.out" });
        gsap.to(q(`[data-copy="${from}"]`), { autoAlpha: 0, duration: 0.3 * d });
        gsap.set(q(`[data-copy="${to}"]`), { autoAlpha: 1 });
        gsap.fromTo(
          q(`[data-copy="${to}"] [data-line]`),
          { autoAlpha: 0, y: 18 },
          { autoAlpha: 1, y: 0, duration: 0.6 * d, delay: 0.15 * d, stagger: 0.07 * d, ease: "power3.out" },
        );
        prev.current = to;
      }

      // Progress line under the active tab doubles as the timer.
      progress.current?.kill();
      gsap.set(q("[data-bar]"), { scaleX: 0 });
      if (reduce) {
        gsap.set(q(`[data-bar="${to}"]`), { scaleX: 1 });
        progress.current = null;
        return;
      }
      progress.current = gsap.fromTo(q(`[data-bar="${to}"]`), { scaleX: 0 }, { scaleX: 1, duration: DURATION, ease: "none", onComplete: next });
      if (userPaused) progress.current.pause();
    },
    { scope: root, dependencies: [index] },
  );

  // Sliding highlight behind the active toggle option.
  useGSAP(
    () => {
      const box = toggle.current;
      const btn = box?.querySelector<HTMLElement>(`[data-mode="${mode}"]`);
      if (!box || !btn) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      gsap.to(box.querySelector("[data-pill]"), {
        x: btn.offsetLeft,
        width: btn.offsetWidth,
        duration: reduce ? 0 : 0.4,
        ease: "power3.out",
      });
    },
    { dependencies: [mode], scope: toggle },
  );

  useEffect(() => {
    if (userPaused) progress.current?.pause();
    else progress.current?.resume();
  }, [userPaused]);

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="Cover stories"
      className="frame grid gap-8 pt-8 md:h-svh md:min-h-150 md:grid-cols-12 md:gap-10 md:py-8"
    >
      <h1 className="sr-only">Maison: an edited guide to clothes for women, men and kids</h1>

      {/* Photos, stacked; only the active one is visible. */}
      <div
        ref={media}
        className="relative aspect-[4/5] overflow-hidden bg-paper-deep md:col-span-7 md:aspect-auto md:h-full [&:fullscreen]:bg-black [&:fullscreen_img]:!object-contain [&:fullscreen_video]:!object-contain"
      >
        {/* Skeleton: sweeps until the active slide's photo has really loaded, then fades out. */}
        {(slides[index].src || slides[index].video) && (
          <div
            aria-hidden="true"
            className={`skeleton pointer-events-none absolute inset-0 transition-opacity duration-500 ${
              (mode === "video" && slides[index].video ? videoReady : loaded).includes(index) ? "opacity-0 [animation-play-state:paused]" : ""
            }`}
          />
        )}

        {slides.map((s, i) => (
          <div key={s.key} data-img={i} className={`absolute inset-0 ${i === 0 ? "" : "invisible opacity-0"}`} aria-hidden={i !== index}>
            {s.src && !(mode === "video" && s.video) && (
              <Image
                src={s.src}
                alt={s.alt}
                fill
                preload={i === 0}
                sizes="(max-width: 768px) 100vw, 58vw"
                onLoad={() => setLoaded((l) => (l.includes(i) ? l : [...l, i]))}
                onError={() => setLoaded((l) => (l.includes(i) ? l : [...l, i]))}
                className="object-cover"
                style={s.position ? { objectPosition: s.position } : undefined}
              />
            )}
            {s.video && mode === "video" && (
              <HeroVideo
                src={s.video.src}
                poster={s.video.poster}
                active={i === index}
                // Pausing stops the carousel, not the clip: the visitor pauses to watch it.
                paused={false}
                onReady={() => setVideoReady((l) => (l.includes(i) ? l : [...l, i]))}
              />
            )}
          </div>
        ))}

        {/* Photo / video toggle */}
        {slides.some((s) => s.video) && (
          <div
            ref={toggle}
            role="group"
            aria-label="Cover media"
            className="absolute bottom-4 left-4 z-10 flex border border-ink/10 bg-paper/90 p-1 backdrop-blur-sm"
          >
            <span data-pill className="absolute inset-y-1 left-0 bg-ink" aria-hidden="true" />
            {(["photo", "video"] as const).map((m) => (
              <button
                key={m}
                type="button"
                data-mode={m}
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className={`t-label relative z-10 inline-flex items-center gap-2 px-3 py-2 transition-colors duration-300 ${
                  mode === m ? "text-paper" : "text-ink-soft hover:text-ink"
                }`}
              >
                {m === "photo" ? <ImageIcon /> : <VideoIcon />}
                {m === "photo" ? "Photo" : "Video"}
              </button>
            ))}
          </div>
        )}

        {/* Previous / next story, shown in full screen */}
        {fullscreen && slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={previous}
              aria-label="Previous cover story"
              className="absolute top-1/2 left-4 z-10 grid size-12 -translate-y-1/2 place-items-center border border-ink/10 bg-paper/90 text-ink backdrop-blur-sm transition-colors duration-300 hover:bg-ink hover:text-paper md:left-8"
            >
              <ArrowLeftIcon className="size-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next cover story"
              className="absolute top-1/2 right-4 z-10 grid size-12 -translate-y-1/2 place-items-center border border-ink/10 bg-paper/90 text-ink backdrop-blur-sm transition-colors duration-300 hover:bg-ink hover:text-paper md:right-8"
            >
              <ArrowRightIcon className="size-5" />
            </button>
            <p className="t-label absolute top-4 left-1/2 z-10 -translate-x-1/2 bg-paper/90 px-3 py-2 text-ink backdrop-blur-sm" aria-live="polite">
              {slides[index].label}
            </p>
          </>
        )}

        <div className="absolute right-4 bottom-4 z-10 flex items-stretch gap-2">
          {/* Pause / play the carousel. When paused it turns solid black so it's obvious. */}
          {slides.length > 1 && (
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-pressed={userPaused}
              aria-label={userPaused ? "Resume cover stories" : "Pause cover stories"}
              className={`t-label inline-flex h-10 items-center gap-2 border px-3 backdrop-blur-sm transition-colors duration-300 ${
                userPaused
                  ? "border-ink bg-ink text-paper hover:bg-ink-soft"
                  : "border-ink/10 bg-paper/90 text-ink hover:bg-ink hover:text-paper"
              }`}
            >
              {userPaused ? (
                <>
                  <span className="relative flex size-2" aria-hidden="true">
                    <span className="absolute inset-0 animate-ping rounded-full bg-paper opacity-75" />
                    <span className="relative size-2 rounded-full bg-paper" />
                  </span>
                  <span className="hidden sm:inline">Paused</span>
                  <PlayIcon className="size-4" />
                </>
              ) : (
                <>
                  <PauseIcon className="size-4" />
                  <span className="hidden sm:inline">Pause</span>
                </>
              )}
            </button>
          )}

          {/* Full screen */}
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={fullscreen ? "Exit full screen" : "View full screen"}
            aria-pressed={fullscreen}
            className="grid size-10 place-items-center border border-ink/10 bg-paper/90 text-ink backdrop-blur-sm transition-colors duration-300 hover:bg-ink hover:text-paper"
          >
            {fullscreen ? <CollapseIcon className="size-5" /> : <ExpandIcon className="size-5" />}
          </button>
        </div>
      </div>

      <div className="flex flex-col md:col-span-5 md:min-h-0 md:py-2">
        {/* Story text, stacked in one grid cell so the height never jumps. */}
        <div className="grid flex-1 md:min-h-0">
          {slides.map((s, i) => (
            <div
              key={s.key}
              data-copy={i}
              role="group"
              aria-roledescription="slide"
              aria-label={s.label}
              inert={i !== index}
              className={`flex flex-col [grid-area:1/1] ${i === 0 ? "" : "invisible opacity-0"}`}
            >
              {/* Centred in the space above "Shop the look", so the column has no dead gap. */}
              <div className="md:my-auto md:py-8">
                {/* One line at every width: the size scales with the viewport and never wraps. */}
                <h2
                  data-line
                  className="font-hero text-[clamp(2.25rem,4.2vw,4.25rem)] leading-none font-medium tracking-[-0.01em] whitespace-nowrap"
                >
                  {s.title[0]} <em>{s.title[1]}</em>
                </h2>
                <p data-line className="mt-8 max-w-[36ch] text-lg leading-relaxed text-ink-soft">
                  {s.copy}
                </p>
                <div data-line className="mt-8 grid grid-cols-2 gap-3 md:mt-10 md:flex md:flex-wrap">
                  <Link href={s.primary.href} className="btn px-3 text-center whitespace-nowrap sm:px-8">
                    {s.primary.label}
                  </Link>
                  <Link href={s.secondary.href} className="btn-outline px-3 text-center whitespace-nowrap sm:px-8">
                    {s.secondary.label}
                  </Link>
                </div>
              </div>
              {s.look.length > 0 && (
                <div data-line className="hidden border-t border-rule pt-4 md:block [@media(min-width:768px)_and_(max-height:860px)]:hidden">
                  <p className="t-label text-stone">Shop the look</p>
                  <ul className="mt-4 grid grid-cols-3 gap-3">
                    {s.look.map((item) => (
                      <li key={item.id}>
                        <Link href={item.href} className="group block" aria-label={`${item.brand} ${item.title}, ${item.price}`}>
                          <span className="relative block aspect-[3/4] overflow-hidden bg-paper-deep">
                            {item.src && (
                              <Image
                                src={item.src}
                                alt=""
                                fill
                                sizes="(max-width: 768px) 30vw, 12vw"
                                className="object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none"
                              />
                            )}
                          </span>
                          <span className="mt-2 flex items-baseline justify-between gap-2">
                            <span className="t-label min-w-0 truncate text-stone group-hover:text-ink">{item.brand}</span>
                            <span className="shrink-0 text-sm">{item.price}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Story tabs with a progress line, plus pause/play. */}
        <div className="mt-8 hidden items-stretch gap-4">
          {slides.map((s, i) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show the ${s.label.toLowerCase()} cover story`}
              aria-current={i === index ? "true" : undefined}
              className={`t-label relative flex-1 pt-3 text-left ${i === index ? "text-ink" : "text-stone hover:text-ink"}`}
            >
              <span className="absolute inset-x-0 top-0 h-px bg-rule" aria-hidden="true" />
              <span data-bar={i} className="absolute inset-x-0 top-0 h-0.5 origin-left bg-ink" style={{ transform: "scaleX(0)" }} aria-hidden="true" />
              {s.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={userPaused ? "Play cover stories" : "Pause cover stories"}
            className="grid size-9 shrink-0 place-items-center self-end border border-rule hover:border-ink"
          >
            {userPaused ? <PlayIcon /> : <PauseIcon />}
          </button>
        </div>
      </div>
    </section>
  );
}
