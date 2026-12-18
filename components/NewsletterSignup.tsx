"use client";

import { useState } from "react";

/** A single ruled line, like a subscription slip. No backend yet: submission is acknowledged locally. */
export function NewsletterSignup() {
  const [done, setDone] = useState(false);

  return (
    <section className="frame my-24 md:my-36" aria-labelledby="letter-title">
      <div className="grid gap-8 border-t border-ink pt-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-5">
          <h2 id="letter-title" className="t-h2">
            The Sunday letter
          </h2>
          <p className="mt-3 text-ink-soft">One email a week. What&apos;s new, what&apos;s worth it, nothing else.</p>
        </div>
        <div className="md:col-span-6 md:col-start-7">
          {done ? (
            <p className="t-label border-b border-ink py-4" role="status">
              Thank you for signing up.
            </p>
          ) : (
            <form
              className="flex items-end gap-4 border-b border-ink"
              onSubmit={(e) => {
                e.preventDefault();
                setDone(true);
              }}
            >
              <label className="flex-1">
                <span className="sr-only">Email address</span>
                <input
                  type="email"
                  required
                  placeholder="Your email address"
                  className="w-full bg-transparent py-4 text-lg placeholder:text-stone"
                />
              </label>
              <button type="submit" className="btn mb-3">
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
