"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { criteriaToHref, describe, findWithFallback, isEmpty, parseQuery } from "@/lib/search";
import type { Product } from "@/lib/types";
import { AiIcon, SendIcon } from "../Icons";
import { MiniProduct } from "./MiniProduct";
import { Overlay } from "./Overlay";

gsap.registerPlugin(useGSAP);

interface Message {
  id: number;
  from: "you" | "stylist";
  text: string;
  /** How the request was understood, shown as tags above the results. */
  tags?: string[];
  products?: Product[];
  link?: { href: string; label: string };
  chips?: string[];
}

/** Predefined prompts, grouped by what they show off. Tapping one sends it as if typed. */
const PROMPTS = [
  { theme: "Budget", text: "Everything under $2,000" },
  { theme: "Outerwear", text: "Coats under $500" },
  { theme: "Gifting", text: "A gift for a kid under $100" },
  { theme: "Occasion", text: "Something for a winter wedding" },
  { theme: "Colour", text: "Camel pieces for men" },
  { theme: "Accessories", text: "Leather bags" },
];
export const STYLIST_PROMPTS = PROMPTS.map((p) => p.text);

const UNDERSTANDS = ["Budget", "Who it's for", "Colour", "Category", "Brand", "Occasion"];

/** Builds the stylist's answer from the same search engine the site uses. */
function answer(text: string, products: Product[], id: number): Message {
  const criteria = parseQuery(text);
  if (isEmpty(criteria)) {
    return {
      id,
      from: "stylist",
      text: "I didn't quite catch that. I work best with a budget, who it's for, a colour, a type of piece, a brand or an occasion. Try one of these:",
      chips: STYLIST_PROMPTS.slice(1, 5),
    };
  }

  const { results, criteria: used, dropped } = findWithFallback(products, criteria);
  const tags = describe(criteria).map((d) => d.label);
  const n = results.length;
  const pieces = `${n} ${n === 1 ? "piece" : "pieces"}`;
  const reply = dropped.length
    ? `Nothing matches all of that right now, so I left out ${dropped.join(" and ")}. Here is the closest I have.`
    : n > 4
      ? `Good choice. I found ${pieces}; these are my top four.`
      : `Good choice. Here ${n === 1 ? "is the one piece" : `are the ${pieces}`} that fit.`;

  return {
    id,
    from: "stylist",
    text: reply,
    tags,
    products: results.slice(0, 4),
    link: { href: criteriaToHref(used), label: `See all ${pieces}` },
  };
}

export function AiAssistant({ open, onClose, products }: { open: boolean; onClose: () => void; products: Product[] }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const pending = useRef<number | undefined>(undefined);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => () => window.clearTimeout(pending.current), []);

  const send = (text: string) => {
    const t = text.trim();
    if (!t || typing) return;
    setDraft("");
    setMessages((m) => [...m, { id: nextId.current++, from: "you", text: t }]);
    setTyping(true);
    // A short, natural pause before the reply (the "thinking" moment).
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 300 : 900 + Math.random() * 600;
    pending.current = window.setTimeout(() => {
      setMessages((m) => [...m, answer(t, products, nextId.current++)]);
      setTyping(false);
    }, delay);
  };

  const reset = () => {
    window.clearTimeout(pending.current);
    setTyping(false);
    setMessages([]);
    setDraft("");
    input.current?.focus();
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
  };

  const asked = new Set(messages.filter((m) => m.from === "you").map((m) => m.text));
  const followUps = STYLIST_PROMPTS.filter((p) => !asked.has(p)).slice(0, 4);
  const started = messages.length > 0;

  // Keep the newest message in view.
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  // Welcome screen: heading, then prompt cards one by one.
  useGSAP(
    () => {
      if (started || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap
        .timeline({ delay: 0.15 })
        .from("[data-hello]", { autoAlpha: 0, y: 16, duration: 0.5, ease: "power3.out", stagger: 0.08 })
        .from("[data-prompt]", { autoAlpha: 0, y: 14, duration: 0.4, ease: "power2.out", stagger: 0.06 }, "-=0.25")
        .from("[data-know]", { autoAlpha: 0, scale: 0.9, duration: 0.3, ease: "back.out(2)", stagger: 0.04 }, "-=0.2");
    },
    { scope: list, dependencies: [started, open], revertOnUpdate: true },
  );

  // Newest message rises in; its tags pop and product cards follow one by one.
  useGSAP(
    () => {
      if (!started || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const all = list.current?.querySelectorAll("[data-msg]");
      const last = all?.[all.length - 1];
      if (!last) return;
      const mine = last.getAttribute("data-msg") === "you";
      gsap.from(last, { autoAlpha: 0, x: mine ? 16 : -16, duration: 0.4, ease: "power3.out" });
      gsap.from(last.querySelectorAll("[data-tag]"), { autoAlpha: 0, scale: 0.85, duration: 0.3, delay: 0.2, stagger: 0.06, ease: "back.out(2)" });
      gsap.from(last.querySelectorAll("[data-card]"), { autoAlpha: 0, y: 14, duration: 0.4, delay: 0.3, stagger: 0.08, ease: "power2.out" });
      gsap.from(last.querySelectorAll("[data-after]"), { autoAlpha: 0, y: 8, duration: 0.35, delay: 0.55 });
    },
    { scope: list, dependencies: [messages.length] },
  );

  // Three dots bounce while the stylist is "typing".
  useGSAP(
    () => {
      if (!typing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.to("[data-dot]", { y: -4, duration: 0.32, repeat: -1, yoyo: true, ease: "sine.inOut", stagger: 0.12 });
    },
    { scope: list, dependencies: [typing], revertOnUpdate: true },
  );

  return (
    <Overlay
      open={open}
      onClose={onClose}
      variant="right"
      title={
        <>
          <AiIcon /> Ask the stylist
        </>
      }
      subtitle="Personal styling, in your own words."
    >
      <div ref={list} className="flex-1 overflow-y-auto" aria-live="polite">
        {!started ? (
          /* ── Welcome ───────────────────────────────── */
          <div className="px-6 pb-8 pt-8">
            <span data-hello className="grid size-12 place-items-center border border-rule text-2xl">
              <AiIcon />
            </span>
            <h3 data-hello className="mt-6 font-display text-[2rem] leading-[1.08]">
              Hello. What are we <em>looking for</em> today?
            </h3>
            <p data-hello className="mt-3 max-w-[38ch] text-sm leading-relaxed text-ink-soft">
              Tell me a budget, who it&apos;s for or the occasion, and I&apos;ll pull the right pieces from the edit.
            </p>

            <p data-hello className="t-label mt-8 text-stone">
              Try asking
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-2">
              {PROMPTS.map((p) => (
                <li key={p.text} data-prompt>
                  <button
                    type="button"
                    onClick={() => send(p.text)}
                    className="group flex h-full w-full flex-col justify-between gap-3 border border-rule p-3.5 text-left transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                  >
                    <span className="t-label text-stone transition-colors group-hover:text-paper/60">{p.theme}</span>
                    <span className="flex items-end justify-between gap-2 text-sm leading-snug">
                      {p.text}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-8 border-t border-rule pt-5">
              <p data-hello className="t-label text-stone">
                I understand
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {UNDERSTANDS.map((u) => (
                  <span key={u} data-know className="bg-paper-deep px-2.5 py-1 text-xs text-ink-soft">
                    {u}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* ── Conversation ──────────────────────────── */
          <div className="space-y-6 px-6 py-6">
            {messages.map((m) =>
              m.from === "you" ? (
                <div key={m.id} data-msg="you" className="flex flex-col items-end">
                  <span className="t-label mb-1.5 text-stone">You</span>
                  <p className="max-w-[85%] bg-ink px-4 py-2.5 text-sm text-paper">{m.text}</p>
                </div>
              ) : (
                <div key={m.id} data-msg="stylist">
                  <span className="t-label mb-1.5 flex items-center gap-1.5 text-stone">
                    <AiIcon /> Stylist
                  </span>
                  <p className="border-l-2 border-ink pl-4 text-[0.9375rem] leading-relaxed">{m.text}</p>

                  {m.tags && m.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5 pl-4">
                      <span className="t-label mr-1 text-stone">Understood as</span>
                      {m.tags.map((t) => (
                        <span key={t} data-tag className="border border-ink px-2 py-0.5 text-xs">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}

                  {m.products && m.products.length > 0 && (
                    <ul className="mt-4 grid grid-cols-2 gap-3">
                      {m.products.map((p) => (
                        <li key={p.id} data-card>
                          <MiniProduct product={p} onNavigate={onClose} />
                        </li>
                      ))}
                    </ul>
                  )}

                  {m.link && (
                    <Link
                      href={m.link.href}
                      onClick={onClose}
                      data-after
                      className="group mt-4 flex items-center justify-between border border-ink px-4 py-3 text-sm font-medium transition-colors hover:bg-ink hover:text-paper"
                    >
                      {m.link.label}
                    </Link>
                  )}

                  {m.chips && (
                    <div data-after className="mt-3 flex flex-wrap gap-2">
                      {m.chips.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => send(c)}
                          disabled={typing}
                          className="border border-rule px-3 py-1.5 text-left text-sm transition-colors hover:border-ink disabled:opacity-40"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ),
            )}

            {typing && (
              <div aria-label="The stylist is typing">
                <span className="t-label mb-1.5 flex items-center gap-1.5 text-stone">
                  <AiIcon /> Stylist
                </span>
                <span className="inline-flex items-center gap-1.5 border-l-2 border-ink py-2 pl-4">
                  {[0, 1, 2].map((i) => (
                    <span key={i} data-dot className="size-1.5 rounded-full bg-ink" />
                  ))}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Composer ──────────────────────────────────── */}
      <div className="border-t border-rule">
        {started && followUps.length > 0 && (
          <div className="flex gap-2 overflow-x-auto px-6 pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {followUps.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => send(c)}
                disabled={typing}
                className="shrink-0 border border-rule px-3 py-1.5 text-xs transition-colors hover:border-ink disabled:opacity-40"
              >
                {c}
              </button>
            ))}
          </div>
        )}
        <form onSubmit={onSubmit} className="px-6 pb-5 pt-4">
          <label className="flex items-center gap-2 border border-ink bg-paper pl-4 pr-1.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink">
            <span className="sr-only">Message the stylist</span>
            <input
              ref={input}
              data-autofocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="e.g. a navy suit under $600"
              className="h-13 flex-1 bg-transparent text-sm outline-none placeholder:text-stone"
            />
            <button
              type="submit"
              disabled={!draft.trim() || typing}
              aria-label="Send"
              className="grid size-10 place-items-center bg-ink text-paper transition-opacity disabled:opacity-25"
            >
              <SendIcon className="size-4" />
            </button>
          </label>
          <div className="mt-2.5 flex items-center justify-between text-xs text-stone">
            <span>Press Enter to send</span>
            {started && (
              <button type="button" onClick={reset} className="link-rule text-ink-soft hover:text-ink">
                Start over
              </button>
            )}
          </div>
        </form>
      </div>
    </Overlay>
  );
}
