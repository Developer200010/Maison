import { ArrowUpRightIcon } from "./Icons";

interface Props {
  href: string;
  retailer: string;
}

/** Outbound retailer link. rel="sponsored" marks it as a paid/affiliate link. */
export function AffiliateButton({ href, retailer }: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="sponsored noopener noreferrer"
      className="btn w-full"
    >
      View at {retailer}
      <ArrowUpRightIcon />
      <span className="sr-only">(opens the retailer&apos;s site in a new tab)</span>
    </a>
  );
}

export function AffiliateDisclosure({ retailer }: { retailer?: string }) {
  return (
    <p className="text-xs leading-relaxed text-stone">
      {retailer ? `You'll complete your purchase on ${retailer}'s website.` : "Purchases are completed on the retailer's website."}{" "}
      Maison doesn&apos;t sell, ship or handle returns. We may earn a commission if you buy, at no extra cost to you.
    </p>
  );
}
