import { getConsent, saveConsent } from '../lib/consent';
import { applyConsent, track } from '../lib/track';

const banner = document.getElementById('consent') as HTMLElement | null;
const prefs = document.getElementById('consent-prefs') as HTMLElement | null;
const chkAnalytics = document.getElementById('consent-analytics') as HTMLInputElement | null;
const chkMarketing = document.getElementById('consent-marketing') as HTMLInputElement | null;
const btnSave = document.getElementById('consent-save') as HTMLElement | null;
const btnCustom = document.getElementById('consent-custom') as HTMLElement | null;

function show(openPrefs = false) {
  if (!banner) return;
  const c = getConsent();
  if (chkAnalytics) chkAnalytics.checked = !!c?.analytics;
  if (chkMarketing) chkMarketing.checked = !!c?.marketing;
  if (prefs) prefs.hidden = !openPrefs;
  if (btnSave) btnSave.hidden = !openPrefs;
  if (btnCustom) btnCustom.hidden = openPrefs;
  banner.hidden = false;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    banner.animate(
      [{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }],
      { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
  }
}

function decide(analytics: boolean, marketing: boolean) {
  const prev = getConsent();
  const next = saveConsent(analytics, marketing);
  if (banner) banner.hidden = true;
  // Revogar algo que já estava ativo exige recarregar para descarregar os scripts.
  if (prev && ((prev.analytics && !analytics) || (prev.marketing && !marketing))) {
    location.reload();
    return;
  }
  applyConsent(next);
}

const stored = getConsent();
if (stored) applyConsent(stored);
else show();

document.getElementById('consent-accept')?.addEventListener('click', () => decide(true, true));
document.getElementById('consent-reject')?.addEventListener('click', () => decide(false, false));
btnCustom?.addEventListener('click', () => show(true));
btnSave?.addEventListener('click', () => decide(!!chkAnalytics?.checked, !!chkMarketing?.checked));
document.querySelectorAll('[data-consent-open]').forEach((b) => b.addEventListener('click', () => show(true)));

// Eventos: clique em WhatsApp, planos, apps etc.
document.addEventListener('click', (e) => {
  const el = (e.target as Element).closest<HTMLElement>('[data-track]');
  if (el) track(el.dataset.track ?? 'click', el.dataset.trackSource ?? '');
});
