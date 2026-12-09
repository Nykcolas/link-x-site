export interface Consent {
  v: number;
  analytics: boolean;
  marketing: boolean;
  ts: number;
}

export const CONSENT_KEY = 'linkx-consent';
export const CONSENT_VERSION = 1;

export function getConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as Consent;
    // Se a versão da política mudar, pedimos o consentimento de novo.
    return c.v === CONSENT_VERSION ? c : null;
  } catch {
    return null;
  }
}

export function saveConsent(analytics: boolean, marketing: boolean): Consent {
  const c: Consent = { v: CONSENT_VERSION, analytics, marketing, ts: Date.now() };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(c));
  } catch {
    /* navegação privada: segue sem persistir */
  }
  return c;
}
