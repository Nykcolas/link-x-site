import type { Consent } from './consent';
import { getConsent } from './consent';

const GA_ID = import.meta.env.PUBLIC_GA_ID as string | undefined;
const PIXEL_ID = import.meta.env.PUBLIC_META_PIXEL_ID as string | undefined;

type AnyFn = (...args: any[]) => void;
const w = window as unknown as {
  dataLayer: unknown[];
  gtag?: AnyFn;
  fbq?: AnyFn & { queue?: unknown[]; callMethod?: AnyFn; loaded?: boolean; version?: string; push?: unknown };
  _fbq?: unknown;
};

let gaLoaded = false;
let pixelLoaded = false;

function inject(src: string) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function loadGA(marketing: boolean) {
  if (gaLoaded || !GA_ID) return;
  gaLoaded = true;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function () {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer.push(arguments);
  };
  // Consent Mode v2: tudo negado por padrão e liberado conforme a escolha.
  w.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  });
  w.gtag('js', new Date());
  w.gtag('consent', 'update', {
    analytics_storage: 'granted',
    ad_storage: marketing ? 'granted' : 'denied',
    ad_user_data: marketing ? 'granted' : 'denied',
    ad_personalization: marketing ? 'granted' : 'denied',
  });
  w.gtag('config', GA_ID, { anonymize_ip: true });
  inject(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`);
}

function loadPixel() {
  if (pixelLoaded || !PIXEL_ID) return;
  pixelLoaded = true;
  const n: any = function (...args: unknown[]) {
    if (n.callMethod) n.callMethod(...args);
    else n.queue.push(args);
  };
  w.fbq = n;
  if (!w._fbq) w._fbq = n;
  n.push = n;
  n.loaded = true;
  n.version = '2.0';
  n.queue = [];
  inject('https://connect.facebook.net/en_US/fbevents.js');
  w.fbq!('init', PIXEL_ID);
  w.fbq!('track', 'PageView');
}

/** Carrega GA4/Meta Pixel somente conforme o consentimento e se houver IDs configurados. */
export function applyConsent(c: Consent | null) {
  if (!c) return;
  if (c.analytics) loadGA(c.marketing);
  if (c.marketing) loadPixel();
}

const LEAD_TYPES = new Set(['whatsapp', 'plan', 'form', 'signup']);

export function track(type: string, source = '') {
  const c = getConsent();
  if (!c) return;
  if (c.analytics && w.gtag) {
    if (LEAD_TYPES.has(type)) w.gtag('event', 'generate_lead', { method: type, source });
    else w.gtag('event', `click_${type}`, { source });
  }
  if (c.marketing && w.fbq) {
    if (LEAD_TYPES.has(type)) w.fbq('track', 'Lead', { content_name: source, content_category: type });
    else w.fbq('trackCustom', `Click_${type}`, { source });
  }
}
