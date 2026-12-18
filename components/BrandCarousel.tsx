"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { BrandCard, type BrandCardData } from "./BrandCard";
import { ArrowLeftIcon, ArrowRightIcon } from "./Icons";

/** The list is rendered 3×; the visible position always stays inside the middle copy. */
const COPIES = 3;
const MIDDLE = 1;
/** Auto-scroll speed in pixels per second. */
const SPEED = 40;
/** After a touch, wait this long before gliding again. */
const TOUCH_RESUME_MS = 2500;

interface Props {
  brands: BrandCardData[];
}

/**
 * Endless horizontal brand carousel that glides on its own.
 *
 * - Auto-scrolls continuously (GSAP ticker) and pauses while the pointer is over the
 *   cards, while a card has keyboard focus, or while a finger is on it.
 * - The arrows move one card at a time; trackpad and swipe work too.
 * - The loop: whenever the position drifts into the first or last copy it is moved by
 *   exactly one set width. The copies are identical, so the jump is invisible.
 * - With reduced motion requested, it doesn't auto-scroll.
 */
export function BrandCarousel({ brands }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const metrics = useRef({ set: 0, step: 0 });
  const pos = useRef(0);
  const hovered = useRef(false);
  const focused = useRef(false);
  const touching = useRef(false);
  const busy = useRef(false);
  const arrowTween = useRef<gsap.core.Tween | null>(null);
  const settle = useRef<number | undefined>(undefined);
  const touchTimer = useRef<number | undefined>(undefined);
  const n = brands.length;

  /** Re-measure one set's width and one card step (they change with the breakpoint). */
  const measure = useCallback(() => {
    const el = track.current;
    if (!el || el.children.length < n * COPIES || n < 2) return false;
    const items = el.children as HTMLCollectionOf<HTMLElement>;
    metrics.current = { set: items[n].offsetLeft - items[0].offsetLeft, step: items[1].offsetLeft - items[0].offsetLeft };
    return true;
  }, [n]);

  /** Keep a position inside the middle copy. */
  const wrapped = (x: number) => {
    const { set } = metrics.current;
    if (!set) return x;
    if (x < set * 0.5) return x + set;
    if (x > set * 1.5) return x - set;
    return x;
  };

  useEffect(() => {
    const el = track.current;
    if (!el || !measure()) return;
    el.scrollLeft = pos.current = metrics.current.set;

    const ro = new ResizeObserver(() => {
      if (measure()) el.scrollLeft = pos.current = metrics.current.set;
    });
    ro.observe(el);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (_time: number, deltaMs: number) => {
      if (hovered.current || focused.current || touching.current || busy.current) return;
      pos.current = wrapped(pos.current + (SPEED * Math.min(deltaMs, 50)) / 1000);
      el.scrollLeft = pos.current;
    };
    if (!reduce) gsap.ticker.add(tick);

    return () => {
      ro.disconnect();
      gsap.ticker.remove(tick);
      arrowTween.current?.kill();
      window.clearTimeout(settle.current);
      window.clearTimeout(touchTimer.current);
    };
  }, [measure]);

  /** Pick up from wherever the user left the track (they may have scrolled it by hand). */
  const syncFromTrack = () => {
    const el = track.current;
    if (!el) return;
    el.scrollLeft = pos.current = wrapped(el.scrollLeft);
  };

  // Manual scrolling (trackpad / swipe) also wraps once it settles.
  const onScroll = () => {
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      if (hovered.current || focused.current || touching.current) syncFromTrack();
    }, 140);
  };

  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    arrowTween.current?.kill();
    busy.current = true;
    const from = wrapped(el.scrollLeft);
    el.scrollLeft = from;
    const proxy = { x: from };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    arrowTween.current = gsap.to(proxy, {
      x: from + dir * metrics.current.step,
      duration: reduce ? 0 : 0.6,
      ease: "power2.out",
      onUpdate: () => {
        el.scrollLeft = proxy.x;
      },
      onComplete: () => {
        syncFromTrack();
        busy.current = false;
      },
    });
  };

  const copies = Array.from({ length: COPIES }, (_, c) => c);

  return (
    <section className="frame mt-24 md:mt-36" aria-labelledby="brands-title" aria-roledescription="carousel">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6 border-t border-ink pt-4 md:mb-10">
        <div>
          <h2 id="brands-title" className="t-h2">
            Explore <em>brands</em>
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <Link href="/brands" className="t-label link-rule mr-3 inline-flex items-center gap-2 pb-1">
            See all
          </Link>
          <ArrowButton dir={-1} onClick={() => go(-1)} />
          <ArrowButton dir={1} onClick={() => go(1)} />
        </div>
      </div>

      <ul
        ref={track}
        onScroll={onScroll}
        onMouseEnter={() => {
          hovered.current = true;
        }}
        onMouseLeave={() => {
          hovered.current = false;
          syncFromTrack();
        }}
        onFocus={() => {
          focused.current = true;
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            focused.current = false;
            syncFromTrack();
          }
        }}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") return;
          window.clearTimeout(touchTimer.current);
          touching.current = true;
        }}
        onPointerUp={(e) => {
          if (e.pointerType === "mouse") return;
          window.clearTimeout(touchTimer.current);
          touchTimer.current = window.setTimeout(() => {
            touching.current = false;
            syncFromTrack();
          }, TOUCH_RESUME_MS);
        }}
        onPointerCancel={() => {
          window.clearTimeout(touchTimer.current);
          touchTimer.current = window.setTimeout(() => {
            touching.current = false;
            syncFromTrack();
          }, TOUCH_RESUME_MS);
        }}
        className="flex gap-4 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {copies.map((c) =>
          brands.map((b) => (
            <li
              key={`${c}-${b.slug}`}
              className="w-[78%] shrink-0 sm:w-[calc((100%-1rem)/2.2)] lg:w-[calc((100%-4rem)/4.4)]"
              aria-hidden={c !== MIDDLE || undefined}
            >
              <BrandCard brand={b} hidden={c !== MIDDLE} sizes="(max-width: 640px) 78vw, (max-width: 1024px) 45vw, 23vw" />
            </li>
          )),
        )}
      </ul>
    </section>
  );
}

function ArrowButton({ dir, onClick }: { dir: 1 | -1; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === 1 ? "Next brands" : "Previous brands"}
      className="grid size-10 place-items-center border border-ink bg-paper text-ink hover:bg-ink hover:text-paper"
    >
      {dir === 1 ? <ArrowRightIcon className="size-5" /> : <ArrowLeftIcon className="size-5" />}
    </button>
  );
}
