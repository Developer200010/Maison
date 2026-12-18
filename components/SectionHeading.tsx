import Link from "next/link";

interface Props {
  title: string;
  link?: { href: string; label: string };
  id?: string;
}

/** Section title with a hairline rule above it, like a magazine section opener. */
export function SectionHeading({ title, link, id }: Props) {
  return (
    <div className="mb-8 flex items-end justify-between gap-6 border-t border-ink pt-4 md:mb-10">
      <h2 id={id} className="t-h2">
        {title}
      </h2>
      {link && (
        <Link href={link.href} className="t-label link-rule inline-flex shrink-0 items-center gap-2 pb-1">
          {link.label}
        </Link>
      )}
    </div>
  );
}
