import type { Metadata } from "next";
import Link from "next/link";
import { CookieSettingsLink } from "@/components/consent/CookieConsent";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { CONSENT_COOKIE, CONSENT_MAX_AGE_DAYS } from "@/lib/consent";

export const metadata: Metadata = {
  title: "Cookie policy",
  description: "Every cookie and stored item Maison uses, what it does, how long it lasts, and how to change your choice.",
};

const sections: LegalSection[] = [
  {
    id: "what-are-cookies",
    title: "What cookies are",
    body: (
      <p>
        Cookies are small files a website saves in your browser. Local storage works in a similar way. Some are needed for
        a site to work; others are optional, and we only use those if you say yes.
      </p>
    ),
  },
  {
    id: "what-we-use",
    title: "What we use",
    body: (
      <>
        <p>This is the full list of what Maison stores in your browser today:</p>
        <div className="overflow-x-auto">
          <table className="min-w-[36rem]">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>What it does</th>
                <th>How long</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>{CONSENT_COOKIE}</code>
                </td>
                <td>Strictly necessary</td>
                <td>Remembers which cookie categories you accepted or rejected</td>
                <td>{CONSENT_MAX_AGE_DAYS / 30} months</td>
              </tr>
              <tr>
                <td>
                  <code>maison:wishlist</code> (local storage)
                </td>
                <td>Strictly necessary</td>
                <td>Keeps the pieces you saved to your wishlist on this device</td>
                <td>Until you clear it</td>
              </tr>
              <tr>
                <td>
                  <code>maison:tour</code> (local storage)
                </td>
                <td>Strictly necessary</td>
                <td>Remembers that you finished or skipped the search tour, so it does not show again</td>
                <td>Until you clear it</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>Preferences, analytics and marketing:</strong> we use none today. If we add any, they will be listed
          here and will only load once you switch on that category.
        </p>
      </>
    ),
  },
  {
    id: "categories",
    title: "The categories",
    body: (
      <ul>
        <li>
          <strong>Strictly necessary:</strong> needed for the site to work and to remember your choices. Always on, and
          allowed by law without consent.
        </li>
        <li>
          <strong>Preferences:</strong> remember settings such as filters. Off until you allow them.
        </li>
        <li>
          <strong>Analytics:</strong> count visits and page use, in aggregate. Off until you allow them.
        </li>
        <li>
          <strong>Marketing:</strong> measure campaigns and show ads on other sites. Off until you allow them.
        </li>
      </ul>
    ),
  },
  {
    id: "retailers",
    title: "Retailer and affiliate cookies",
    body: (
      <p>
        When you click through to a retailer, the retailer and its affiliate network may set their own cookies on their
        site to credit the sale to us. Those cookies are governed by the retailer&apos;s cookie policy, not this one. See
        our <Link href="/affiliate-disclosure">affiliate disclosure</Link>.
      </p>
    ),
  },
  {
    id: "your-choice",
    title: "Changing your choice",
    body: (
      <>
        <p>
          The banner on your first visit lets you accept all, reject all or choose by category. Rejecting is as easy as
          accepting, and optional categories start switched off. We ask again after {CONSENT_MAX_AGE_DAYS / 30} months.
        </p>
        <p>
          Change or reset your choice at any time from <strong>Cookie settings</strong> in the footer of every page, or
          here:
        </p>
        <p>
          <CookieSettingsLink className="btn !text-paper !no-underline">Change cookie settings</CookieSettingsLink>
        </p>
        <p>
          If your browser sends a Global Privacy Control signal, we keep analytics and marketing off automatically. You
          can also delete cookies in your browser settings; the banner will then ask you again.
        </p>
      </>
    ),
  },
];

export default function CookiesPage() {
  return (
    <LegalPage
      title="Cookie policy"
      intro={<p>Every cookie and stored item we use, what it does and how long it lasts.</p>}
      summary={
        <ul>
          <li>We use only strictly necessary items today: your cookie choice, your wishlist and whether you have seen the search tour.</li>
          <li>No analytics or advertising cookies run on the site.</li>
          <li>Change or reset your choice any time from Cookie settings in the footer.</li>
        </ul>
      }
      sections={sections}
    />
  );
}
