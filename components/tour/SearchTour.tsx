"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { CONSENT_EVENT, readConsent } from "@/lib/consent";
import { AiIcon, CameraIcon, CheckIcon, CloseIcon, PlayIcon, SearchIcon } from "../Icons";

export const TOUR_KEY = "maison:tour";
export const TOUR_EVENT = "maison:tour-start";

type Demo = "welcome" | "search" | "photo" | "stylist" | "done";

interface Step {
  /** data-tour value of the element to spotlight; none = centred card. */
  target?: string;
  kicker: string;
  icon: ReactNode;
  title: string;
  body: string;
  demo: Demo;
}

const STEPS: Step[] = [
  {
    kicker: "Welcome",
    icon: <AiIcon />,
    title: "Three ways to find the right piece",
    body: "Type it, show it, or ask for it. A quick look at each, in under a minute.",
    demo: "welcome",
  },
  {
    target: "search",
    kicker: "Search",
    icon: <SearchIcon />,
    title: "Search the way you talk",
    body: "Type in plain words. We pick out department, colour, category, brand, price and occasion as you type.",
    demo: "search",
  },
  {
    target: "photo",
    kicker: "Search by photo",
    icon: <CameraIcon />,
    title: "Show us a photo",
    body: "Tap the camera and upload a picture you like. We read its colours and find matching pieces. Your photo stays in your browser.",
    demo: "photo",
  },
  {
    target: "stylist",
    kicker: "AI stylist",
    icon: <AiIcon />,
    title: "Ask the stylist",
    body: "Tap the coloured dots and say what you need, like a budget or an occasion. The stylist answers with pieces and a link to every match.",
    demo: "stylist",
  },
  {
    kicker: "All set",
    icon: <CheckIcon />,
    title: "Ready when you are",
    body: "Replay this tour any time with the How it works button next to the search bar.",
    demo: "done",
  },
];

const PAD = 8;
const GAP = 16;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── Animated demos: each loops a short GSAP timeline; static when motion is reduced ── */

function useLoop(build: (tl: gsap.core.Timeline, q: (s: string) => Element[]) => void) {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (reduced()) return;
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6, delay: 0.5 });
      build(tl, gsap.utils.selector(scope));
    },
    { scope },
  );
  return scope;
}

const Tile = ({ icon, label }: { icon: ReactNode; label: string }) => (
  <div data-tile className="flex flex-col items-center gap-2 border border-rule px-2 py-4 text-center">
    <span className="grid size-9 place-items-center bg-paper-deep text-lg">{icon}</span>
    <span className="text-xs font-medium">{label}</span>
  </div>
);

function WelcomeDemo() {
  const scope = useLoop((tl, q) => {
    tl.from(q("[data-tile]"), { autoAlpha: 0, y: 14, scale: 0.94, stagger: 0.12, duration: 0.5, ease: "back.out(1.8)" })
      .to(q("[data-tile]"), { borderColor: "#141210", stagger: 0.35, duration: 0.25, yoyo: true, repeat: 1 }, "+=0.3")
      .to({}, { duration: 1.6 });
  });
  return (
    <div ref={scope} className="grid grid-cols-3 gap-2">
      <Tile icon={<SearchIcon />} label="Type it" />
      <Tile icon={<CameraIcon />} label="Show it" />
      <Tile icon={<AiIcon />} label="Ask for it" />
    </div>
  );
}

const PHRASES = [
  { text: "camel coat for men", chips: ["Men", "Camel", "Coats"] },
  { text: "black boots under $300", chips: ["Black", "Shoes", "Under $300"] },
];

function SearchDemo() {
  const scope = useLoop((tl, q) => {
    const out = q("[data-text]")[0] as HTMLElement;
    gsap.to(q("[data-caret]"), { autoAlpha: 0, repeat: -1, yoyo: true, duration: 0.45, ease: "steps(1)" });
    PHRASES.forEach((p, i) => {
      const group = q(`[data-group="${i}"] [data-chip]`);
      const typed = { n: 0 };
      tl.set(out, { textContent: "" })
        .set(q(`[data-group]`), { autoAlpha: 0 })
        .set(q(`[data-group="${i}"]`), { autoAlpha: 1 })
        .set(group, { autoAlpha: 0, y: 8 })
        .to(typed, {
          n: p.text.length,
          duration: p.text.length * 0.055,
          ease: "none",
          onUpdate: () => {
            out.textContent = p.text.slice(0, Math.round(typed.n));
          },
        })
        .to(group, { autoAlpha: 1, y: 0, stagger: 0.12, duration: 0.35, ease: "back.out(2)" }, "+=0.15")
        .to({}, { duration: 1.5 })
        .to(group, { autoAlpha: 0, y: -6, stagger: 0.05, duration: 0.2 });
    });
  });
  return (
    <div ref={scope}>
      <div className="flex h-11 items-center gap-2 rounded-full border border-ink px-4 text-sm">
        <SearchIcon className="shrink-0 text-stone" />
        <span data-text>{PHRASES[0].text}</span>
        <span data-caret className="-ml-1.5 h-4 w-px bg-ink" />
      </div>
      <p className="t-label mt-3 text-stone">Understood as</p>
      <div className="mt-2 grid">
        {PHRASES.map((p, i) => (
          <div key={p.text} data-group={i} className={`flex flex-wrap gap-2 [grid-area:1/1] ${i ? "invisible" : ""}`}>
            {p.chips.map((c) => (
              <span key={c} data-chip className="border border-ink bg-ink px-2.5 py-1 text-xs text-paper">
                {c}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const SWATCHES = [
  { name: "Camel", rgb: "#b98a5e" },
  { name: "Cream", rgb: "#e8dcc6" },
  { name: "Black", rgb: "#1d1b19" },
];

function PhotoDemo() {
  const scope = useLoop((tl, q) => {
    tl.set(q("[data-swatch], [data-result]"), { autoAlpha: 0 })
      .set(q("[data-status]"), { textContent: "Reading colours" })
      .from(q("[data-photo]"), { autoAlpha: 0, scale: 0.9, duration: 0.45, ease: "power3.out" })
      .fromTo(q("[data-scan]"), { yPercent: 0, autoAlpha: 1 }, { yPercent: 2700, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: 1 })
      .set(q("[data-scan]"), { autoAlpha: 0 })
      .to(q("[data-swatch]"), { autoAlpha: 1, x: 0, stagger: 0.15, duration: 0.35, ease: "back.out(2)", startAt: { x: -8 } })
      .set(q("[data-status]"), { textContent: "Colours found" })
      .to(q("[data-result]"), { autoAlpha: 1, y: 0, duration: 0.35, startAt: { y: 6 } }, "+=0.2")
      .to({}, { duration: 1.6 });
  });
  return (
    <div ref={scope} className="flex gap-4">
      <div data-photo className="relative h-28 w-24 shrink-0 overflow-hidden bg-[#d9cdb8]" aria-hidden="true">
        <span className="absolute inset-x-5 bottom-0 top-6 bg-[#b98a5e]" />
        <span className="absolute inset-x-9 bottom-0 top-6 bg-[#e8dcc6]" />
        <span className="absolute left-1/2 top-2 size-6 -translate-x-1/2 rounded-full bg-[#1d1b19]" />
        <span data-scan className="absolute inset-x-0 top-0 h-1 bg-white/90 opacity-0 shadow-[0_0_12px_white]" />
      </div>
      <div className="min-w-0">
        <p data-status className="t-label text-stone">
          Colours found
        </p>
        <ul className="mt-2 space-y-1.5">
          {SWATCHES.map((s) => (
            <li key={s.name} data-swatch className="flex items-center gap-2 text-sm">
              <span className="size-3.5 border border-rule" style={{ background: s.rgb }} />
              {s.name}
            </li>
          ))}
        </ul>
        <p data-result className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium">
          Matching pieces
        </p>
      </div>
    </div>
  );
}

function StylistDemo() {
  const scope = useLoop((tl, q) => {
    tl.set(q("[data-q], [data-a], [data-dots]"), { autoAlpha: 0 })
      .to(q("[data-q]"), { autoAlpha: 1, x: 0, duration: 0.4, ease: "power3.out", startAt: { x: 16 } })
      .to(q("[data-dots]"), { autoAlpha: 1, duration: 0.2 }, "+=0.2")
      .to(q("[data-dot]"), { y: -4, stagger: { each: 0.12, repeat: 3, yoyo: true }, duration: 0.2, ease: "sine.inOut" })
      .to(q("[data-dots]"), { autoAlpha: 0, duration: 0.15 })
      .to(q("[data-a]"), { autoAlpha: 1, x: 0, duration: 0.45, ease: "power3.out", startAt: { x: -16 } })
      .to({}, { duration: 1.8 });
  });
  return (
    <div ref={scope} className="space-y-2 text-sm">
      <div className="flex justify-end">
        <p data-q className="bg-ink px-3 py-2 text-paper">Coats under $500</p>
      </div>
      <div className="relative min-h-[4.5rem]">
        <div data-dots className="absolute left-0 top-0 flex gap-1 border border-rule px-3 py-3 opacity-0" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span key={i} data-dot className="size-1.5 rounded-full bg-stone" />
          ))}
        </div>
        <div data-a className="max-w-[85%] border border-rule px-3 py-2">
          <p className="flex items-center gap-1.5 text-xs text-stone">
            <AiIcon /> Stylist
          </p>
          <p className="mt-1">Here are the coats under $500.</p>
          <p className="mt-1.5 inline-flex items-center gap-1.5 font-medium">
            Take me to them
          </p>
        </div>
      </div>
    </div>
  );
}

function DoneDemo() {
  const scope = useLoop((tl, q) => {
    tl.from(q("[data-check]"), { scale: 0, rotate: -90, duration: 0.55, ease: "back.out(2.2)" })
      .fromTo(q("[data-halo]"), { scale: 1, autoAlpha: 0.6 }, { scale: 1.8, autoAlpha: 0, duration: 0.9, ease: "power2.out" }, "-=0.2")
      .to({}, { duration: 2 });
  });
  return (
    <div ref={scope} className="flex items-center gap-4">
      <span className="relative grid size-12 place-items-center">
        <span data-halo className="absolute inset-0 border border-ink opacity-0" />
        <span data-check className="grid size-12 place-items-center bg-ink text-xl text-paper">
          <CheckIcon />
        </span>
      </span>
      <p className="text-sm text-ink-soft">Search, photo search and the stylist are in the bar at the top of every page.</p>
    </div>
  );
}

const DEMOS: Record<Demo, () => ReactNode> = {
  welcome: WelcomeDemo,
  search: SearchDemo,
  photo: PhotoDemo,
  stylist: StylistDemo,
  done: DoneDemo,
};

/* ── The tour ─────────────────────────────────────────────────────────── */

/**
 * First-visit guided tour of the search features. Starts once the cookie choice is made,
 * so it never stacks on the banner. Skip, Back and Next; Escape skips, arrow keys move.
 * Finishing or skipping is remembered on this device; the How it works button replays it.
 */
export function SearchTour() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const backdrop = useRef<HTMLDivElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const first = useRef(true);
  const prev = useRef(0);

  const start = useCallback(() => {
    trigger.current = document.activeElement as HTMLElement | null;
    window.scrollTo({ top: 0, behavior: "auto" });
    first.current = true;
    prev.current = 0;
    setStep(0);
    setOpen(true);
  }, []);

  // First visit: wait for the cookie choice, then begin. The button replays at any time.
  useEffect(() => {
    let timer = 0;
    const replay = () => start();
    window.addEventListener(TOUR_EVENT, replay);

    let seen = false;
    try {
      seen = localStorage.getItem(TOUR_KEY) === "done";
    } catch {}

    const onConsent = (e: Event) => {
      if ((e as CustomEvent).detail) timer = window.setTimeout(start, 700);
    };
    if (!seen) {
      if (readConsent()) timer = window.setTimeout(start, 900);
      else window.addEventListener(CONSENT_EVENT, onConsent, { once: true });
    }
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(TOUR_EVENT, replay);
      window.removeEventListener(CONSENT_EVENT, onConsent);
    };
  }, [start]);

  const close = useCallback((focusSearch = false) => {
    try {
      localStorage.setItem(TOUR_KEY, "done");
    } catch {}
    const done = () => {
      setOpen(false);
      const input = document.querySelector<HTMLInputElement>('[data-tour="search"] input');
      if (focusSearch && input) input.focus();
      else trigger.current?.focus?.();
    };
    if (reduced()) return done();
    gsap
      .timeline({ onComplete: done })
      .to(card.current, { autoAlpha: 0, y: 10, scale: 0.97, duration: 0.25, ease: "power2.in" })
      .to([spot.current, backdrop.current], { autoAlpha: 0, duration: 0.25 }, "-=0.1");
  }, []);

  const go = useCallback((next: number) => {
    setStep((s) => {
      prev.current = s;
      return Math.max(0, Math.min(STEPS.length - 1, next));
    });
  }, []);

  // Place spotlight and card for the current step; animate between steps.
  const place = useCallback(
    (animate: boolean) => {
      const s = STEPS[step];
      const el = s.target ? document.querySelector<HTMLElement>(`[data-tour="${s.target}"]`) : null;
      const r = el?.getBoundingClientRect();
      const visible = !!r && r.width > 0 && r.height > 0;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const reduce = reduced();
      const d = animate && !reduce ? 0.6 : 0;

      const round = el ? parseFloat(getComputedStyle(el).borderRadius) > 0 : false;
      const box = visible
        ? { left: r.left - PAD, top: r.top - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2, borderRadius: round ? 9999 : 0 }
        : { left: vw / 2, top: vh / 2, width: 0, height: 0, borderRadius: 0 };
      gsap.to(spot.current, { ...box, duration: d, ease: "power3.inOut", overwrite: "auto" });
      gsap.to(ring.current, { autoAlpha: visible ? 1 : 0, duration: d ? 0.3 : 0, delay: d * 0.8 });

      const c = card.current;
      if (!c) return;
      const cw = c.offsetWidth;
      const ch = c.offsetHeight;
      let left = (vw - cw) / 2;
      let top = (vh - ch) / 2;
      if (visible) {
        left = Math.min(Math.max(GAP, r.left + r.width / 2 - cw / 2), vw - cw - GAP);
        const below = r.bottom + PAD + GAP;
        top = below + ch < vh - GAP ? below : Math.max(GAP, r.top - PAD - GAP - ch);
      }

      if (first.current) {
        first.current = false;
        gsap.set(c, { left, top });
        if (reduce) return gsap.set([c, backdrop.current], { autoAlpha: 1 });
        gsap
          .timeline()
          .fromTo(backdrop.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 })
          .fromTo(c, { autoAlpha: 0, y: 24, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: "power3.out" }, "-=0.1")
          .from(c.querySelectorAll("[data-anim]"), { autoAlpha: 0, y: 12, stagger: 0.07, duration: 0.4, ease: "power2.out" }, "-=0.3");
        return;
      }

      gsap.to(c, { left, top, duration: d, ease: "power3.inOut", overwrite: "auto" });
      if (!reduce) {
        const dir = step >= prev.current ? 1 : -1;
        gsap.fromTo(
          c.querySelectorAll("[data-anim]"),
          { autoAlpha: 0, x: 28 * dir },
          { autoAlpha: 1, x: 0, stagger: 0.06, duration: 0.45, ease: "power3.out", delay: d * 0.35 },
        );
      }
    },
    [step],
  );

  // Progress bar: fills smoothly up to the current step.
  useLayoutEffect(() => {
    if (!open || !card.current) return;
    const fills = card.current.querySelectorAll<HTMLElement>("[data-fill]");
    fills.forEach((f, i) =>
      gsap.to(f, { scaleX: i <= step ? 1 : 0, duration: reduced() ? 0 : 0.5, ease: "power2.out", delay: i === step ? 0.15 : 0 }),
    );
  }, [open, step]);

  useLayoutEffect(() => {
    if (!open) return;
    gsap.set(spot.current, { autoAlpha: 1 });
    place(!first.current);
    primary.current?.focus({ preventScroll: true });
  }, [open, step, place]);

  // Pulsing ring around the highlighted control.
  useEffect(() => {
    if (!open || reduced() || !ring.current) return;
    const tween = gsap.fromTo(ring.current, { scale: 1, opacity: 0.9 }, { scale: 1.18, opacity: 0, duration: 1.4, ease: "power2.out", repeat: -1 });
    return () => {
      tween.kill();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onResize = () => place(false);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(step + 1);
      else if (e.key === "ArrowLeft") go(step - 1);
      else if (e.key === "Tab" && card.current) {
        const items = [...card.current.querySelectorAll<HTMLElement>("button")];
        const i = items.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          items[items.length - 1]?.focus();
        } else if (!e.shiftKey && i === items.length - 1) {
          e.preventDefault();
          items[0]?.focus();
        }
      }
    };
    window.addEventListener("resize", onResize);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", onResize);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, step, place, close, go]);

  if (!open) return null;

  const s = STEPS[step];
  const last = step === STEPS.length - 1;
  const DemoView = DEMOS[s.demo];

  return createPortal(
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-body">
      {/* Click-catcher: the page is paused while the tour runs */}
      <div ref={backdrop} className="absolute inset-0 opacity-0" onClick={() => close()} aria-hidden="true" />
      <div
        ref={spot}
        aria-hidden="true"
        className="pointer-events-none fixed outline-2 outline-white"
        style={{ boxShadow: "0 0 0 9999px rgba(0,0,0,0.64)", left: "50%", top: "50%", width: 0, height: 0 }}
      >
        <span ref={ring} className="absolute -inset-1 rounded-[inherit] border-2 border-white opacity-0" />
      </div>

      <div ref={card} className="fixed w-[min(26rem,calc(100vw-2rem))] border border-ink bg-paper opacity-0">
        {/* Progress */}
        <div className="flex gap-1 px-5 pt-4" aria-label={`Step ${step + 1} of ${STEPS.length}`} role="img">
          {STEPS.map((x, i) => (
            <span key={x.kicker} className="relative h-0.5 flex-1 overflow-hidden bg-rule">
              <span data-fill className="absolute inset-0 origin-left bg-ink" style={{ transform: "scaleX(0)" }} />
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between px-5 pt-3">
          <span data-anim className="t-label inline-flex items-center gap-2 text-stone">
            <span className="text-sm text-ink">{s.icon}</span>
            {s.kicker}
          </span>
          {!last && (
            <button type="button" onClick={() => close()} className="t-label inline-flex items-center gap-1.5 text-stone transition-colors hover:text-ink">
              Skip <CloseIcon />
            </button>
          )}
        </div>

        <div className="px-5 pb-5 pt-3">
          <h2 id="tour-title" data-anim className="t-h3">
            {s.title}
          </h2>
          <p id="tour-body" data-anim className="mt-2 text-sm leading-relaxed text-ink-soft">
            {s.body}
          </p>
          <div data-anim className="mt-5 border-t border-rule pt-5">
            <DemoView key={s.demo} />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-rule px-5 py-4">
          {step > 0 && !last ? (
            <button
              type="button"
              onClick={() => go(step - 1)}
              className="t-label inline-flex items-center gap-2 text-ink-soft transition-colors hover:text-ink"
            >
              Back
            </button>
          ) : (
            <span />
          )}
          {last ? (
            <div className="flex gap-2">
              <button type="button" onClick={() => close()} className="btn-outline !min-h-10 !px-4">
                Browse
              </button>
              <button ref={primary} type="button" onClick={() => close(true)} className="btn !min-h-10 !px-4">
                Try a search
              </button>
            </div>
          ) : (
            <button ref={primary} type="button" onClick={() => go(step + 1)} className="btn group !min-h-10 !px-5">
              {step === 0 ? "Show me" : "Next"}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Always-visible button beside the search bar that replays the tour. */
export function TourButton() {
  const root = useRef<HTMLButtonElement>(null);
  const { contextSafe } = useGSAP({ scope: root });

  const enter = contextSafe(() => {
    if (reduced()) return;
    gsap.to("[data-icon]", { scale: 1.12, rotate: 90, duration: 0.35, ease: "back.out(2)" });
    gsap.to("[data-label]", { x: 2, duration: 0.3, ease: "power2.out" });
  });
  const leave = contextSafe(() => {
    gsap.to("[data-icon]", { scale: 1, rotate: 0, duration: 0.3, ease: "power2.out" });
    gsap.to("[data-label]", { x: 0, duration: 0.3, ease: "power2.out" });
  });

  return (
    <button
      ref={root}
      type="button"
      onClick={() => window.dispatchEvent(new Event(TOUR_EVENT))}
      onPointerEnter={enter}
      onPointerLeave={leave}
      onFocus={enter}
      onBlur={leave}
      title="How search works"
      className="inline-flex h-12 shrink-0 items-center gap-2.5 border border-rule bg-paper px-3 text-sm transition-colors hover:border-ink sm:pr-4"
    >
      <span data-icon className="grid size-6 place-items-center bg-ink text-[0.7rem] text-paper">
        <PlayIcon />
      </span>
      <span data-label className="hidden whitespace-nowrap sm:inline">
        How it works
      </span>
      <span className="sr-only sm:hidden">How it works</span>
    </button>
  );
}

/** Footer link that replays the tour. */
export function TourLink({ className = "" }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(TOUR_EVENT))} className={className}>
      How search works
    </button>
  );
}
