"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ChevronDownIcon } from "./Icons";

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
  defaultOpen?: boolean;
}

/**
 * Ruled accordion. Each panel eases open to its natural height with GSAP while its
 * content fades in; the chevron turns. Several panels can be open at once.
 */
export function Accordion({ items, className = "" }: { items: AccordionItem[]; className?: string }) {
  const [open, setOpen] = useState<Set<string>>(() => new Set(items.filter((i) => i.defaultOpen).map((i) => i.id)));
  const panels = useRef<Record<string, HTMLDivElement | null>>({});
  const icons = useRef<Record<string, HTMLSpanElement | null>>({});
  const baseId = useId();

  const toggle = (id: string) => {
    const willOpen = !open.has(id);
    setOpen((prev) => {
      const next = new Set(prev);
      if (willOpen) next.add(id);
      else next.delete(id);
      return next;
    });

    const panel = panels.current[id];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = reduce ? 0 : 1;
    if (panel) {
      gsap.to(panel, { height: willOpen ? "auto" : 0, duration: 0.5 * d, ease: "power3.inOut", overwrite: "auto" });
      const inner = panel.firstElementChild;
      if (willOpen && inner) gsap.fromTo(inner, { autoAlpha: 0, y: -8 }, { autoAlpha: 1, y: 0, duration: 0.4 * d, delay: 0.1 * d, ease: "power2.out" });
    }
    gsap.to(icons.current[id], { rotation: willOpen ? 180 : 0, duration: 0.4 * d, ease: "power2.inOut" });
  };

  return (
    <div className={`border-t border-ink ${className}`}>
      {items.map((item) => {
        const isOpen = open.has(item.id);
        const buttonId = `${baseId}-${item.id}-btn`;
        const panelId = `${baseId}-${item.id}-panel`;
        return (
          <div key={item.id} className="border-b border-rule">
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left"
              >
                <span className="t-label text-ink">{item.title}</span>
                <span
                  ref={(el) => {
                    icons.current[item.id] = el;
                  }}
                  className="inline-flex"
                  style={item.defaultOpen ? { transform: "rotate(180deg)" } : undefined}
                >
                  <ChevronDownIcon className="size-5" />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              inert={!isOpen}
              ref={(el) => {
                panels.current[item.id] = el;
              }}
              className="overflow-hidden"
              style={{ height: item.defaultOpen ? "auto" : 0 }}
            >
              <div className="pb-6">{item.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
