import { waUrl } from '../lib/whatsapp';
import { track } from '../lib/track';

type LenisLike = { stop(): void; start(): void };
const lenis = () => (window as unknown as { __lenis?: LenisLike }).__lenis;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Header ---------- */
const header = document.getElementById('site-header');
const onScroll = () => {
  if (!header) return;
  if (window.scrollY > 24) header.setAttribute('data-scrolled', '');
  else header.removeAttribute('data-scrolled');
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Menu móvel ---------- */
const menuBtn = document.getElementById('menu-btn');
const overlay = document.getElementById('menu-overlay');
function setMenu(open: boolean) {
  if (!menuBtn || !overlay) return;
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  overlay.toggleAttribute('data-open', open);
  overlay.setAttribute('aria-hidden', String(!open));
  document.documentElement.style.overflow = open ? 'hidden' : '';
  open ? lenis()?.stop() : lenis()?.start();
  if (open && !reduced) {
    overlay.querySelectorAll('[data-menu-link]').forEach((l, i) =>
      l.animate([{ opacity: 0, transform: 'translateX(-30px)' }, { opacity: 1, transform: 'none' }], {
        duration: 500,
        delay: 80 + i * 60,
        easing: 'cubic-bezier(.2,.8,.2,1)',
        fill: 'backwards',
      }),
    );
  }
}
menuBtn?.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
overlay?.querySelectorAll('[data-menu-link]').forEach((l) => l.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

/* ---------- Modais (<dialog> nativo: foco preso e Esc de graça) ---------- */
document.querySelectorAll<HTMLElement>('[data-modal-open]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const dlg = document.getElementById(btn.dataset.modalOpen!) as HTMLDialogElement | null;
    if (!dlg) return;
    setMenu(false);
    dlg.showModal();
    lenis()?.stop();
    document.documentElement.style.overflow = 'hidden';
  });
});
document.querySelectorAll<HTMLDialogElement>('dialog').forEach((dlg) => {
  dlg.addEventListener('click', (e) => e.target === dlg && dlg.close());
  dlg.addEventListener('close', () => {
    lenis()?.start();
    document.documentElement.style.overflow = '';
  });
});

/* ---------- Carrossel de planos (mobile) ----------
   Só com "reduzir movimento": nos demais casos a trilha é uma cena fixa controlada pelo scroll (motion/plans.ts). */
const track_ = document.getElementById('plans-track');
const dotsBox = document.getElementById('plans-dots');
if (reduced && track_ && dotsBox) {
  const items = Array.from(track_.querySelectorAll<HTMLElement>('[data-plan]'));
  const dots = items.map((item, i) => {
    const d = document.createElement('span');
    d.className = 'h-2.5 w-2.5 rounded-full bg-white/25 transition-all duration-300';
    dotsBox.appendChild(d);
    return d;
  });
  const setActive = (idx: number) =>
    dots.forEach((d, i) => {
      d.classList.toggle('!w-7', i === idx);
      d.classList.toggle('!bg-lime', i === idx);
    });
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && setActive(items.indexOf(e.target as HTMLElement))),
    { root: track_, threshold: 0.6 },
  );
  items.forEach((i) => io.observe(i));
  setActive(0);
  // No celular, começa centralizado no plano mais vendido.
  if (window.innerWidth < 768) {
    const f = items[1];
    track_.scrollLeft = f.offsetLeft - (track_.clientWidth - f.clientWidth) / 2;
  }
}

/* ---------- Formulário de contato -> WhatsApp ---------- */
const form = document.getElementById('contact-form') as HTMLFormElement | null;
const err = document.getElementById('form-error');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const nome = (form.elements.namedItem('nome') as HTMLInputElement).value.trim();
  const assunto = (form.elements.namedItem('assunto') as HTMLSelectElement).value;
  const mensagem = (form.elements.namedItem('mensagem') as HTMLTextAreaElement).value.trim();
  if (!nome || !assunto || !mensagem) {
    if (err) {
      err.textContent = 'Preencha nome, assunto e mensagem para continuar.';
      err.classList.remove('hidden');
    }
    return;
  }
  err?.classList.add('hidden');
  const texto = `Olá, me chamo *${nome}*.\n\nEntro em contato para tratar sobre: *${assunto}*.\n\nSegue minha mensagem:\n${mensagem}`;
  track('form', 'formulario-contato');
  window.open(waUrl(texto), '_blank', 'noopener,noreferrer');
});

