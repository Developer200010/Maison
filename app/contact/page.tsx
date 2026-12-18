import type { Metadata } from "next";
import { ContactCards } from "@/components/contact/ContactCards";
import { CONTACT_EMAIL } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about a piece, a retailer or the site? Get in touch or leave us feedback.",
};

export default function ContactPage() {
  return (
    <div className="frame pb-28 pt-16 md:pb-40 md:pt-24">
      <header className="mx-auto max-w-5xl text-center">
        <p className="t-label text-stone">Contact &amp; support</p>
        <h1 className="t-display mt-4">Questions? We have answers</h1>
        <p className="mx-auto mt-8 max-w-[52ch] text-lg leading-relaxed text-ink-soft">
          We&apos;re here to help. Reach out for support, or share your feedback to help us make the site better.
        </p>
      </header>

      <ContactCards email={CONTACT_EMAIL} />
    </div>
  );
}
