"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import {
  CATEGORIES,
  OPEN_SETTINGS_EVENT,
  gpcEnabled,
  readConsent,
  resetConsent,
  writeConsent,
  type Consent,
  type OptionalCategory,
} from "@/lib/consent";
import { Overlay } from "../search/Overlay";

type Draft = Record<OptionalCategory, boolean>;
const NONE: Draft = { preferences: false, analytics: false, marketing: false };
const ALL: Draft = { preferences: true, analytics: true, marketing: true };

/**
 * First-visit cookie banner, fixed to the bottom of the screen, plus the settings panel.
 * "Reject all" and "Accept all" are the same size and style, side by side, as EU regulators
 * expect. Optional categories start switched off. The panel reopens from the footer.
 */
export function CookieConsent() {
  const [ready, setReady] = useState(false);
  const [consent, setConsent] = useState<Consent | null>(null);
  const [banner, setBanner] = useState(false);
  const [settings, setSettings] = useState(false);
  const [draft, setDraft] = useState<Draft>(NONE);
  const [gpc, setGpc] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = readConsent();
    setConsent(saved);
    setBanner(!saved);
    setGpc(gpcEnabled());
    setReady(true);

    const open = () => {
      const current = readConsent();
      setDraft(current ? { preferences: current.preferences, analytics: current.analytics, marketing: current.marketing } : NONE);
      setSettings(true);
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, open);
  }, []);

  useLayoutEffect(() => {
    if (!banner || !bar.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(bar.current, { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.4, ease: "power3.out" });
  }, [banner]);

  const save = useCallback((choice: Draft) => {
    setConsent(writeConsent(choice));
    setSettings(false);
    const el = bar.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setBanner(false);
    gsap.to(el, { autoAlpha: 0, y: 32, duration: 0.35, ease: "power2.in", onComplete: () => setBanner(false) });
  }, []);

  const reset = () => {
    resetConsent();
    setConsent(null);
    setDraft(NONE);
    setSettings(false);
    setBanner(true);
  };

  const customise = () => {
    setDraft(NONE);
    setSettings(true);
  };

  if (!ready) return null;

  return (
    <>
      {banner && (
        <div
          ref={bar}
          role="region"
          aria-label="Cookie consent"
          className="fixed inset-x-0 bottom-0 z-[55] w-full border-t border-ink bg-paper"
        >
          <div className="frame flex flex-col gap-5 py-5 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:py-6">
            <div className="max-w-[80ch]">
              <p className="t-h3">We use cookies</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Strictly necessary cookies keep this site working. With your permission we would also use optional
                cookies for preferences, analytics and marketing. You can change your choice at any time from{" "}
                <span className="text-ink">Cookie settings</span> at the bottom of every page.{" "}
                <Link href="/cookies" className="link-rule text-ink">
                  Read our cookie policy
                </Link>
                .
              </p>
              {gpc && (
                <p className="mt-3 text-xs text-stone">
                  Your browser sends a Global Privacy Control signal, so analytics and marketing stay off whatever you
                  choose.
                </p>
              )}
            </div>
            <div className="grid shrink-0 grid-cols-3 gap-2 sm:gap-3 lg:flex">
              <button type="button" onClick={customise} className="btn-outline !min-h-11 !px-2 sm:!px-6">
                Customise
              </button>
              <button type="button" onClick={() => save(NONE)} className="btn !min-h-11 !px-2 sm:!px-6">
                Reject all
              </button>
              <button type="button" onClick={() => save(ALL)} className="btn !min-h-11 !px-2 sm:!px-6">
                Accept all
              </button>
            </div>
          </div>
        </div>
      )}

      <Overlay
        open={settings}
        onClose={() => setSettings(false)}
        title="Cookie settings"
        subtitle="Choose which optional cookies we may use. You can change this at any time."
      >
        <div className="min-h-0 overflow-y-auto px-6">
          <ul className="divide-y divide-rule">
            {CATEGORIES.map((c) => {
              const on = c.locked ? true : draft[c.key as OptionalCategory];
              const blocked = gpc && (c.key === "analytics" || c.key === "marketing");
              const labelId = `cookie-${c.key}`;
              return (
                <li key={c.key} className="flex items-start justify-between gap-6 py-5">
                  <div>
                    <p id={labelId} className="font-medium">
                      {c.title}
                    </p>
                    <p className="mt-1 max-w-[56ch] text-sm leading-relaxed text-ink-soft">{c.body}</p>
                    {blocked && <p className="mt-2 text-xs text-stone">Off because your browser sends Global Privacy Control.</p>}
                  </div>
                  {c.locked ? (
                    <span className="t-label shrink-0 pt-1 text-stone">Always on</span>
                  ) : (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on && !blocked}
                      aria-labelledby={labelId}
                      disabled={blocked}
                      data-autofocus={c.key === "preferences" ? true : undefined}
                      onClick={() => setDraft((d) => ({ ...d, [c.key]: !d[c.key as OptionalCategory] }))}
                      className={`relative mt-1 h-6 w-11 shrink-0 border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                        on && !blocked ? "border-ink bg-ink" : "border-stone bg-paper"
                      }`}
                    >
                      <span
                        className={`absolute top-[2px] left-0 size-[18px] transition-transform duration-200 ${
                          on && !blocked ? "translate-x-[21px] bg-paper" : "translate-x-0.5 bg-stone"
                        }`}
                      />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="grid gap-3 border-t border-rule px-6 py-5 sm:grid-cols-3">
          <button type="button" onClick={() => save(NONE)} className="btn !px-4">
            Reject all
          </button>
          <button type="button" onClick={() => save(ALL)} className="btn !px-4">
            Accept all
          </button>
          <button type="button" onClick={() => save(draft)} className="btn-outline !px-4">
            Save choices
          </button>
        </div>
        {consent && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule px-6 py-4 text-xs text-stone">
            <span>
              Choice saved on{" "}
              {new Date(consent.at).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })}.
            </span>
            <button type="button" onClick={reset} className="link-rule text-ink">
              Reset my choices
            </button>
          </div>
        )}
      </Overlay>
    </>
  );
}

/** Footer link that reopens the settings panel. */
export function CookieSettingsLink({ className = "", children = "Cookie settings" }: { className?: string; children?: ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT))}
      className={className}
    >
      {children}
    </button>
  );
}
