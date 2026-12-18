/** The one address every contact link uses. Replace with the real inbox before launch. */
export const CONTACT_EMAIL = "hello@maison.example";

/** Opens a new Gmail message in the browser, addressed to CONTACT_EMAIL. */
export function gmailComposeUrl(subject: string, body = "") {
  const params = new URLSearchParams({ view: "cm", fs: "1", to: CONTACT_EMAIL, su: subject, body });
  return `https://mail.google.com/mail/?${params.toString()}`;
}
