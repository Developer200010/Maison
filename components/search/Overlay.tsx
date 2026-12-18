"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { CloseIcon } from "../Icons";

interface Props {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  /** "center" = modal card; "right" = full-height side panel (chat). */
  variant?: "center" | "right";
  children: ReactNode;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])';

/** Accessible modal shell: focus trap, Escape to close, scroll lock, short GSAP entrance. */
export function Overlay({ open, onClose, title, subtitle, variant = "center", children }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  const titleId = useId();

  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = reduce ? 0 : 1;
    gsap.fromTo(backdrop.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 * d });
    gsap.fromTo(
      panel.current,
      variant === "right" ? { autoAlpha: 0, x: 40 } : { autoAlpha: 0, y: 20 },
      { autoAlpha: 1, x: 0, y: 0, duration: 0.4 * d, ease: "power3.out" },
    );
    (panel.current?.querySelector<HTMLElement>("[data-autofocus]") ?? panel.current)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close.current();
      if (e.key !== "Tab" || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      trigger?.focus();
    };
  }, [open, variant]);

  if (!open) return null;

  const panelClass =
    variant === "right"
      ? "fixed inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper"
      : "relative mx-auto mt-[6vh] flex max-h-[88vh] w-[calc(100%-2rem)] max-w-3xl flex-col bg-paper";

  return createPortal(
    <div className="fixed inset-0 z-[60]">
      <div ref={backdrop} className="absolute inset-0 bg-black/50" onClick={() => close.current()} aria-hidden="true" />
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className={`${panelClass} outline-none`}>
        <div className="flex items-start justify-between gap-6 border-b border-rule px-6 py-5">
          <div>
            <h2 id={titleId} className="t-h3 flex items-center gap-2">
              {title}
            </h2>
            {subtitle && <p className="mt-1 text-sm text-stone">{subtitle}</p>}
          </div>
          <button type="button" onClick={() => close.current()} aria-label="Close" className="grid size-9 shrink-0 place-items-center border border-rule hover:border-ink">
            <CloseIcon />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
