import type { ReactNode } from "react";
import { Breadcrumbs } from "../Breadcrumbs";
import { LEGAL, formatLegalDate } from "@/lib/legal";

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

/** Shared shell for legal pages: title, summary box, sticky contents list and numbered-free sections. */
export function LegalPage({
  title,
  intro,
  summary,
  sections,
}: {
  title: string;
  intro: ReactNode;
  summary?: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <>
      <div className="frame pt-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: title }]} />
      </div>

      <header className="frame pb-12 pt-8 md:pb-16">
        <p className="t-label text-stone">Legal · Last updated {formatLegalDate(LEGAL.updated)}</p>
        <h1 className="t-display mt-4">{title}</h1>
        <div className="mt-6 max-w-[60ch] text-lg leading-relaxed text-ink-soft">{intro}</div>
      </header>

      <div className="frame grid gap-12 border-t border-ink pb-28 pt-12 lg:grid-cols-12 lg:gap-16">
        <nav aria-label="On this page" className="lg:col-span-3">
          <div className="lg:sticky lg:top-8">
            <p className="t-label text-stone">On this page</p>
            <ul className="mt-4 space-y-2 text-sm">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="link-rule text-ink-soft hover:text-ink">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="lg:col-span-8 lg:col-start-5">
          {summary && (
            <aside className="mb-14 bg-paper-deep p-6 md:p-8">
              <p className="t-label">In short</p>
              <div className="mt-4 space-y-3 leading-relaxed [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">{summary}</div>
            </aside>
          )}

          <div className="space-y-14">
            {sections.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-8" aria-labelledby={`${s.id}-title`}>
                <h2 id={`${s.id}-title`} className="t-h2">
                  {s.title}
                </h2>
                <div className="mt-5 max-w-[68ch] space-y-4 text-[1.0625rem] leading-[1.75] text-ink-soft [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4 [&_h3]:pt-2 [&_h3]:font-display [&_h3]:text-[1.375rem] [&_h3]:leading-snug [&_h3]:font-medium [&_h3]:text-ink [&_li]:pl-1 [&_strong]:font-medium [&_strong]:text-ink [&_table]:w-full [&_table]:text-left [&_table]:text-sm [&_td]:border-t [&_td]:border-rule [&_td]:py-3 [&_td]:pr-4 [&_td]:align-top [&_th]:pb-2 [&_th]:pr-4 [&_th]:font-medium [&_th]:text-ink [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                  {s.body}
                </div>
              </section>
            ))}
          </div>

          <p className="mt-16 border-t border-rule pt-6 text-sm text-stone">
            Questions about this page? Write to <a href={`mailto:${LEGAL.email}`} className="link-rule text-ink">{LEGAL.email}</a>.
          </p>
        </div>
      </div>
    </>
  );
}
