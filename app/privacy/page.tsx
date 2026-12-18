import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What personal data Maison collects, why, how long we keep it, who sees it and the rights you have.",
};

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <>
        <p>
          {LEGAL.site} is an edited fashion guide. We show clothing from other retailers and link to them; we do not
          sell anything ourselves, take payments or ship orders.
        </p>
        <p>
          The controller of your personal data is {LEGAL.entity}, {LEGAL.address}. For anything about your data, write
          to <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.
        </p>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "What we collect and why",
    body: (
      <>
        <p>We collect as little as the site needs. This is everything, by feature:</p>
        <div className="overflow-x-auto">
        <table className="min-w-[36rem]">
          <thead>
            <tr>
              <th>Feature</th>
              <th>Data</th>
              <th>Purpose</th>
              <th>Legal basis</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Browsing the site</td>
              <td>IP address, browser type, page requested, time (server logs kept by our host)</td>
              <td>Deliver pages, keep the site secure, fix errors</td>
              <td>Legitimate interests</td>
            </tr>
            <tr>
              <td>Cookie choice</td>
              <td>Which cookie categories you allowed, and when</td>
              <td>Respect your choice</td>
              <td>Legal obligation</td>
            </tr>
            <tr>
              <td>Contact and feedback</td>
              <td>Name, email address, your message, topic and rating if given</td>
              <td>Answer you and improve the site</td>
              <td>Legitimate interests</td>
            </tr>
            <tr>
              <td>Newsletter</td>
              <td>Email address</td>
              <td>Send the newsletter you asked for</td>
              <td>Consent</td>
            </tr>
            <tr>
              <td>Optional cookies (only if you allow them)</td>
              <td>Pages visited and device details, in aggregate</td>
              <td>Analytics and marketing, as described in the <Link href="/cookies">cookie policy</Link></td>
              <td>Consent</td>
            </tr>
          </tbody>
        </table>
        </div>
        <h3>What stays on your device</h3>
        <ul>
          <li>
            <strong>Wishlist:</strong> saved in your browser&apos;s local storage. It is never sent to us.
          </li>
          <li>
            <strong>Search by photo:</strong> the photo is read inside your browser to find its colours. It is not
            uploaded or stored.
          </li>
          <li>
            <strong>Style assistant:</strong> answers are worked out in your browser. Your messages are not sent to us
            or to any AI provider.
          </li>
        </ul>
        <p>
          The contact and feedback buttons open your own email (Gmail) with a message ready to send. Nothing reaches us
          until you press send there.
        </p>
      </>
    ),
  },
  {
    id: "affiliate-links",
    title: "When you click through to a retailer",
    body: (
      <>
        <p>
          Product buttons take you to the retailer&apos;s website. From that moment the retailer, and the affiliate
          network that tracks the referral, handle your data under their own privacy policies. They may set cookies to
          record that you came from us, so we can be paid a commission if you buy.
        </p>
        <p>
          We receive commission reports showing that a sale happened and its value. We do not receive your name, address
          or payment details. Read more in our <Link href="/affiliate-disclosure">affiliate disclosure</Link>.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who we share data with",
    body: (
      <>
        <p>We do not sell your personal data. We share it only with service providers who work for us:</p>
        <ul>
          <li>Our website host, which stores server logs.</li>
          <li>Our email provider, which holds the messages you send us.</li>
          <li>Our newsletter provider, if you subscribe.</li>
          <li>Analytics or advertising providers, only if you have allowed those cookies.</li>
        </ul>
        <p>
          Each provider may use the data only to provide its service to us. We may also disclose data if the law
          requires it, or to protect our rights or someone&apos;s safety.
        </p>
      </>
    ),
  },
  {
    id: "transfers",
    title: "International transfers",
    body: (
      <p>
        Some providers may store data outside your country, including outside the UK and the European Economic Area.
        When they do, we rely on safeguards the law recognises, such as an adequacy decision or the European
        Commission&apos;s standard contractual clauses. Ask us for a copy of the relevant safeguard.
      </p>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <ul>
        <li>Server logs: up to 30 days.</li>
        <li>Your cookie choice: 6 months, then we ask again.</li>
        <li>Contact and feedback emails: up to 24 months after our last reply, then deleted.</li>
        <li>Newsletter: until you unsubscribe. Every email has an unsubscribe link.</li>
        <li>Analytics data, if allowed: up to 14 months.</li>
      </ul>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <>
        <p>Wherever you live, you can ask us to:</p>
        <ul>
          <li>tell you what data we hold about you and give you a copy;</li>
          <li>correct data that is wrong;</li>
          <li>delete your data;</li>
          <li>limit or stop how we use it, including objecting to use based on legitimate interests;</li>
          <li>give you your data in a portable format;</li>
          <li>withdraw consent at any time, which does not affect anything done before.</li>
        </ul>
        <p>
          Email <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>. We reply within one month and may ask you to confirm
          your identity. If you are in the UK or EU you can also complain to your data protection authority, for example
          the ICO in the UK.
        </p>
        <h3>California residents</h3>
        <p>
          Under the CCPA you can know, delete and correct personal information, and opt out of its sale or sharing. We do
          not sell or share personal information for cross-context advertising. We treat a Global Privacy Control signal
          from your browser as an opt-out, and analytics and marketing cookies stay off when it is present. We will not
          treat you differently for using any of these rights.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        The site sells nothing directly and is meant for adults, including parents shopping for children. It is not
        aimed at anyone under 16, and we do not knowingly collect their data. If you think a child has sent us personal
        data, tell us and we will delete it.
      </p>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        The site is served over HTTPS, and access to the inboxes and tools that hold your data is limited to the people
        who need it. No system is perfectly secure; if a breach affects you, we will tell you and the authorities as the
        law requires.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        When we change this policy we update the date at the top of the page. If a change affects how we use data you
        have already given us, we will tell you before it applies.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      intro={<p>What we collect, why, how long we keep it, and what you can ask us to do with it.</p>}
      summary={
        <ul>
          <li>We do not sell your data, and we have no accounts or payments.</li>
          <li>Your wishlist, photo searches and stylist chats stay in your browser.</li>
          <li>Optional cookies only load if you allow them, and you can change your mind at any time.</li>
          <li>Retailers handle your data once you click through to buy.</li>
        </ul>
      }
      sections={sections}
    />
  );
}
