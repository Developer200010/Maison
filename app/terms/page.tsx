import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The rules for using Maison: what we provide, how retailer purchases work, and our responsibilities.",
};

const sections: LegalSection[] = [
  {
    id: "agreement",
    title: "Agreeing to these terms",
    body: (
      <p>
        These terms apply when you use {LEGAL.site}, which is run by {LEGAL.entity}. By using the site you agree to them.
        If you do not agree, please do not use the site. Our <Link href="/privacy">privacy policy</Link> and{" "}
        <Link href="/cookies">cookie policy</Link> explain how we handle data.
      </p>
    ),
  },
  {
    id: "service",
    title: "What we provide",
    body: (
      <>
        <p>
          {LEGAL.site} is a guide to clothing sold by other retailers. We choose pieces, write about them and link to the
          retailer that sells them. We are not a shop: we do not sell, take payment for, ship or return anything.
        </p>
        <p>
          The site is free to use. We are paid commission by retailers when you buy through our links; see our{" "}
          <Link href="/affiliate-disclosure">affiliate disclosure</Link>.
        </p>
      </>
    ),
  },
  {
    id: "buying",
    title: "Buying from a retailer",
    body: (
      <>
        <p>
          When you click a product button you leave our site. Any purchase is a contract between you and that retailer,
          on the retailer&apos;s terms. The retailer is responsible for the product, payment, delivery, returns, refunds
          and customer service.
        </p>
        <p>
          Your legal rights as a consumer, such as cancellation and refund rights, apply against the retailer and are not
          affected by these terms.
        </p>
      </>
    ),
  },
  {
    id: "prices",
    title: "Prices, sizes and availability",
    body: (
      <ul>
        <li>Prices are shown in US dollars and come from the retailer. Each product shows the date we last checked it.</li>
        <li>
          Prices, sizes and stock can change after that date. The price on the retailer&apos;s site when you pay is the
          one that counts.
        </li>
        <li>Delivery costs, taxes and duties are set by the retailer and are not included in our prices.</li>
        <li>We work to keep details accurate, but check them on the retailer&apos;s site before you buy.</li>
      </ul>
    ),
  },
  {
    id: "search-and-assistant",
    title: "Photo search and the style assistant",
    body: (
      <p>
        Search by photo and the style assistant suggest pieces automatically, from the colours in a photo or the words
        you type. Suggestions can be wrong. They are not professional advice, and they do not guarantee fit, colour,
        material or suitability. Check the details on the retailer&apos;s site.
      </p>
    ),
  },
  {
    id: "use",
    title: "Using the site properly",
    body: (
      <>
        <p>You may use the site for your own personal, non-commercial shopping. You must not:</p>
        <ul>
          <li>copy, scrape or harvest the site or its content with automated tools;</li>
          <li>try to break, overload or gain unauthorised access to the site;</li>
          <li>use it for anything unlawful, or to send spam or harmful code;</li>
          <li>pretend to be someone else, or suggest that we endorse you.</li>
        </ul>
        <p>We may restrict access for anyone who breaks these rules.</p>
      </>
    ),
  },
  {
    id: "content",
    title: "Our content and other people's",
    body: (
      <>
        <p>
          Our writing, selections and site design belong to us or our licensors. You may share links and short quotes
          with credit, but you may not republish our content without permission.
        </p>
        <p>
          Photographs are used under licence from their owners. Brand and retailer names and logos belong to their
          owners; showing them does not mean those companies endorse us.
        </p>
      </>
    ),
  },
  {
    id: "feedback",
    title: "Your messages and feedback",
    body: (
      <p>
        If you send us feedback or ideas, you allow us to use them to improve the site, without owing you payment. Do not
        send anything confidential or anything you do not have the right to share.
      </p>
    ),
  },
  {
    id: "links",
    title: "Links to other websites",
    body: (
      <p>
        We link to retailers and other sites we do not control. We are not responsible for their content, products,
        security or privacy practices. Read their terms before you buy.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Our responsibility to you",
    body: (
      <>
        <p>
          We provide the site as it is and as available. We do not promise it will always be online, error free or that
          every detail on it is current.
        </p>
        <p>
          As far as the law allows, we are not liable for losses caused by a retailer, a product bought from a retailer,
          or information that a retailer changed after we checked it, or for indirect losses such as lost profit.
        </p>
        <p>
          Nothing in these terms limits liability that cannot legally be limited, including for death or personal injury
          caused by negligence, or for fraud.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes",
    body: (
      <p>
        We may update these terms, for example when the site or the law changes. The date at the top shows the latest
        version. If you keep using the site after a change, the new terms apply.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    body: (
      <p>
        These terms are governed by {LEGAL.governingLaw}. If you are a consumer, you also keep the protection of the
        mandatory laws of the country where you live, and you can bring a claim in your local courts.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      intro={<p>The rules for using {LEGAL.site}, written to be read in a few minutes.</p>}
      summary={
        <ul>
          <li>We are a guide, not a shop. You buy from the retailer, on the retailer&apos;s terms.</li>
          <li>Prices come from retailers and can change. The price at the retailer&apos;s checkout is final.</li>
          <li>Photo search and the style assistant can make mistakes. Check details before you buy.</li>
          <li>Use the site for your own shopping, and do not copy or scrape it.</li>
        </ul>
      }
      sections={sections}
    />
  );
}
