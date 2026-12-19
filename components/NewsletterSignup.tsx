"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRightIcon, CheckIcon, MailIcon, UsersIcon } from "@/components/Icons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Newsletter panel: editorial photo beside the sign-up. No backend yet: submission is acknowledged locally. */
export function NewsletterSignup({ image }: { image?: string | null }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState("");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = email.trim();
    if (!value) return setError("Please enter your email address.");
    if (!EMAIL_RE.test(value)) return setError("That doesn't look like a valid email address.");
    setError("");
    setSubmitted(value);
  }

  return (
    <section id="community" className="frame my-20 scroll-mt-28 md:my-28 md:scroll-mt-36" aria-labelledby="letter-title">
      <div className={`grid overflow-hidden border border-ink ${image ? "md:grid-cols-12" : ""}`}>
        {/* Visual */}
        {image && (
          <div className="relative min-h-80 bg-paper-deep md:col-span-5 md:min-h-full">
            <Image
              src={image}
              alt="Two people sharing a moment over a shopping bag in a boutique"
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover object-[50%_35%]"
            />
            <div className="absolute inset-0 bg-linear-to-t from-ink/75 via-ink/10 to-transparent" aria-hidden="true" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-paper sm:p-8">
              <div>
                <p className="t-label opacity-80">Shop together</p>
                <p className="font-display text-4xl leading-none md:text-5xl">
                  Better <span className="italic">together</span>
                </p>
              </div>
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full border border-paper/70 text-2xl backdrop-blur-sm">
                <UsersIcon />
              </span>
            </div>
          </div>
        )}

        {/* Content */}
        <div className={`flex flex-col justify-center p-7 sm:p-10 lg:p-14 ${image ? "md:col-span-7" : ""}`}>
          {submitted ? (
            <div role="status" aria-live="polite" className="py-6">
              <span className="flex size-16 items-center justify-center rounded-full bg-ink text-3xl text-paper">
                <CheckIcon />
              </span>
              <p className="t-h1 mt-8">Welcome to the community.</p>
              <p className="mt-4 max-w-[44ch] text-lg text-ink-soft">
                You&apos;re in. We&apos;ll keep you posted at <span className="break-all font-medium text-ink">{submitted}</span>.
              </p>
              <button
                type="button"
                className="link-rule t-label mt-8"
                onClick={() => {
                  setSubmitted("");
                  setEmail("");
                }}
              >
                Use a different email
              </button>
            </div>
          ) : (
            <>
              <h2 id="letter-title" className="t-h1">
                Join our <span className="italic">community</span>
              </h2>
              <p className="mt-4 max-w-[46ch] text-lg leading-relaxed text-ink-soft">
                Be part of a circle that loves good clothes. First looks, style notes and members-only perks, straight
                to your inbox.
              </p>

              <form noValidate onSubmit={onSubmit} className="mt-8">
                <label htmlFor="letter-email" className="sr-only">
                  Email address
                </label>
                <div className="flex flex-col gap-3 sm:flex-row sm:gap-0">
                  <div className="relative min-w-0 flex-1">
                    <MailIcon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-stone" />
                    <input
                      id="letter-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError("");
                      }}
                      placeholder="Your email address"
                      aria-invalid={!!error}
                      aria-describedby={error ? "letter-error" : "letter-hint"}
                      className={`letter-input h-13 w-full bg-paper pl-12 pr-4 text-base placeholder:text-stone focus-visible:outline-offset-0 sm:border-r-0 ${
                        error ? "border-2 border-ink" : "border border-ink"
                      }`}
                    />
                  </div>
                  <button type="submit" className="btn group shrink-0">
                    Join now
                    <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
                {error ? (
                  <p id="letter-error" role="alert" className="mt-3 text-sm font-medium text-ink">
                    {error}
                  </p>
                ) : (
                  <p id="letter-hint" className="mt-3 text-sm text-stone">
                    No spam. Unsubscribe in one click.
                  </p>
                )}
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
