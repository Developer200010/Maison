import Link from "next/link";

export default function NotFound() {
  return (
    <section className="frame grid gap-10 py-24 md:grid-cols-12 md:py-36">
      <p className="t-label text-ink md:col-span-3">Coming in a later issue</p>
      <div className="min-w-0 md:col-span-8">
        <h1 className="t-display">
          Not on <em>this</em> page.
        </h1>
        <p className="mt-8 max-w-[44ch] text-lg leading-relaxed text-ink-soft">
          This section isn&apos;t published yet, or the link has moved. In the meantime, the current issue is
          waiting for you.
        </p>
        <div className="t-label mt-10 flex flex-wrap items-center gap-8">
          <Link href="/" className="btn">
            Back to the cover
          </Link>
          <Link href="/women" className="link-rule pb-1">
            Women
          </Link>
          <Link href="/men" className="link-rule pb-1">
            Men
          </Link>
          <Link href="/kids" className="link-rule pb-1">
            Kids
          </Link>
        </div>
      </div>
    </section>
  );
}
