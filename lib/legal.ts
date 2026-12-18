import { CONTACT_EMAIL } from "./contact";

/**
 * Details the legal pages quote. Replace the placeholders with the operating company's
 * real details, and have the pages reviewed by a lawyer before launch.
 */
export const LEGAL = {
  site: "Maison",
  entity: "Maison",
  address: "Registered address to be added before launch",
  governingLaw: "the laws of the country in which Maison is registered",
  email: CONTACT_EMAIL,
  updated: "2026-12-19",
  retailers: ["Northline", "Atelier Row", "The Common Store"],
};

export function formatLegalDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
}
