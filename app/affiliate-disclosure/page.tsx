import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Affiliate disclosure",
  description: "How Maison earns money: commission from retailers when you buy through our links, at no extra cost to you.",
};

const sections: LegalSection[] = [
  {
    id: "how-it-works",
    title: "How it works",
    body: (
      <ul>
        <li>You click a product button, such as &ldquo;View at Northline&rdquo;.</li>
        <li>You go to the retailer&apos;s website, which records that you came from us.</li>
        <li>If you buy within the retailer&apos;s tracking window, the retailer pays us a percentage of the sale.</li>
        <li>You pay the retailer&apos;s normal price. The commission comes out of the retailer&apos;s margin, not your pocket.</li>
      </ul>
    ),
  },
  {
    id: "which-links",
    title: "Which links earn commission",
    body: (
      <>
        <p>
          Assume every link that sends you to a retailer to buy can earn us commission. That includes product buttons on
          product pages, product cards in collections and brand pages, and the products shown in our editorials.
        </p>
        <p>
          Retailers in the current catalogue: {LEGAL.retailers.join(", ")}. 
        </p>
      </>
    ),
  },
  {
    id: "independence",
    title: "What commission does not change",
    body: (
      <ul>
        <li>
          <strong>What we feature.</strong> Editors choose pieces on quality, fit and value. Commission rates are not part
          of the decision.
        </li>
        <li>
          <strong>What we say.</strong> No retailer or brand reviews or approves our writing before it is published.
        </li>
        <li>
          <strong>Your price.</strong> You pay the same as if you had gone to the retailer directly.
        </li>
      </ul>
    ),
  },
  {
    id: "where-disclosed",
    title: "Where we tell you",
    body: (
      <p>
        This page explains the full arrangement, and we also say it where it matters: next to the button on every
        product page, and with the products shown in our editorials.
      </p>
    ),
  },
  {
    id: "sponsored",
    title: "Sponsored content and free products",
    body: (
      <p>
        If a brand ever pays us to feature something, or sends us a product for free, we will label that content
        &ldquo;Sponsored&rdquo; or &ldquo;Gifted&rdquo; at the top. We have no sponsored content at present.
      </p>
    ),
  },
  {
    id: "prices",
    title: "Prices and availability",
    body: (
      <p>
        Prices come from the retailer and show the date we last checked them. They can change, and the price at the
        retailer&apos;s checkout is the one you pay. See our <Link href="/terms">terms of use</Link>.
      </p>
    ),
  },
  {
    id: "data",
    title: "Tracking and your data",
    body: (
      <p>
        The retailer and its affiliate network may set cookies on their own site to credit the sale to us. We receive the
        sale value, not your name, address or payment details. More in our <Link href="/privacy">privacy policy</Link>.
      </p>
    ),
  },
];

export default function AffiliateDisclosurePage() {
  return (
    <LegalPage
      title="Affiliate disclosure"
      intro={
        <p>
          <strong className="font-medium text-ink">We earn a commission when you buy through links on {LEGAL.site}.</strong>{" "}
          It costs you nothing extra and it pays for the site. Here is exactly how it works.
        </p>
      }
      summary={
        <ul>
          <li>Retailers pay us a share of the sale when you buy through our links.</li>
          <li>Your price is the same as buying directly.</li>
          <li>Commission never decides what we feature or what we write.</li>
          <li>We sell nothing ourselves; the retailer handles payment, delivery and returns.</li>
        </ul>
      }
      sections={sections}
    />
  );
}
