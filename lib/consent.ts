/**
 * Cookie consent: the visitor's choice is kept in one first-party cookie for 6 months,
 * after which we ask again. Only "necessary" is on without a choice; every optional
 * category starts off (no pre-ticked boxes). Scripts that need an optional category must
 * check hasConsent() first and listen for the "maison:consent" event.
 */

export const CONSENT_COOKIE = "maison_consent";
export const CONSENT_MAX_AGE_DAYS = 180;
const VERSION = 1;

export type OptionalCategory = "preferences" | "analytics" | "marketing";

export interface Consent {
  v: number;
  preferences: boolean;
  analytics: boolean;
  marketing: boolean;
  /** ISO date the choice was made. */
  at: string;
  /** True when the browser sent a Global Privacy Control signal. */
  gpc?: boolean;
}

export const CONSENT_EVENT = "maison:consent";
export const OPEN_SETTINGS_EVENT = "maison:cookie-settings";

export const CATEGORIES: { key: "necessary" | OptionalCategory; title: string; body: string; locked?: boolean }[] = [
  {
    key: "necessary",
    title: "Strictly necessary",
    body: "Remember your cookie choice and keep your wishlist on this device. The site cannot work properly without these, so they are always on.",
    locked: true,
  },
  {
    key: "preferences",
    title: "Preferences",
    body: "Remember settings such as your last department or filters, so the site opens the way you left it. We set none today; none will be set without this switch on.",
  },
  {
    key: "analytics",
    title: "Analytics",
    body: "Count visits and see which pages are used, in aggregate, so we can improve the edit. We run no analytics tools today; none will load without this switch on.",
  },
  {
    key: "marketing",
    title: "Marketing",
    body: "Measure our own campaigns and show relevant ads on other sites. We run no advertising cookies today; none will load without this switch on.",
  },
];

/** True when the browser asks sites not to sell or share data (Global Privacy Control). */
export function gpcEnabled() {
  return typeof navigator !== "undefined" && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

export function readConsent(): Consent | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${CONSENT_COOKIE}=`));
  if (!raw) return null;
  try {
    const value = JSON.parse(decodeURIComponent(raw.slice(CONSENT_COOKIE.length + 1))) as Consent;
    return value.v === VERSION ? value : null;
  } catch {
    return null;
  }
}

export function writeConsent(choice: Pick<Consent, OptionalCategory>): Consent {
  const gpc = gpcEnabled();
  const value: Consent = {
    v: VERSION,
    preferences: choice.preferences,
    // A Global Privacy Control signal always wins for tracking categories.
    analytics: gpc ? false : choice.analytics,
    marketing: gpc ? false : choice.marketing,
    at: new Date().toISOString(),
    ...(gpc ? { gpc: true } : {}),
  };
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(value))}; Max-Age=${CONSENT_MAX_AGE_DAYS * 86400}; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
  return value;
}

/** Deletes the stored choice so the banner asks again. */
export function resetConsent() {
  document.cookie = `${CONSENT_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`;
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: null }));
}

export function hasConsent(category: OptionalCategory) {
  return readConsent()?.[category] === true;
}

/** Opens the cookie settings panel from anywhere (footer link, cookie policy page). */
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}
