import { gsap, ScrollTrigger, state, clamp } from './core';

const DOT = 'h-2.5 w-2.5 rounded-full bg-white/25 transition-all duration-300';

/** Planos: a seção fica fixa e a trilha de cartões desliza para o lado; o cartão no centro é o ativo. */
export function setupPlans() {
  const sec = document.getElementById('planos');
  const fit = sec?.querySelector<HTMLElement>('[data-plans-fit]');
  const track = document.getElementById('plans-track');
  const dotsBox = document.getElementById('plans-dots');
  if (!sec || !fit || !track) return;
  const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-plan]'));
  if (cards.length < 2) return;

  sec.setAttribute('data-pinned', '');
  track.scrollLeft = 0;
  const last = cards.length - 1;

  // Bolinhas de progresso (mobile), atualizadas pelo scroll
  dotsBox?.replaceChildren();
  const dots = cards.map(() => {
    const d = document.createElement('span');
    d.className = DOT;
    dotsBox?.appendChild(d);
    return d;
  });

  let width = 0;
  let spacing = 1;
  let centers: number[] = [];
  let active = -1;

  /** Mede a trilha (sem depender de transform) e encolhe a cena se a tela for baixa. */
  const measure = () => {
    width = fit.clientWidth;
    centers = cards.map((c) => c.offsetLeft + c.offsetWidth / 2);
    spacing = Math.max(1, centers[1] - centers[0]);
    const room = innerHeight - 88; // cabeçalho fixo + folga
    gsap.set(fit, { scale: clamp(room / (fit.offsetHeight * 1.05), 0.55, 1), transformOrigin: '50% 50%' });
  };
  const xAt = (i: number) => {
    measure();
    return width / 2 - centers[i];
  };

  /** Cartão perto do centro: maior, opaco e com brilho. Os demais: menores e mais apagados. */
  const apply = () => {
    const x = Number(gsap.getProperty(track, 'x')) || 0;
    let best = 0;
    let bestD = Infinity;
    cards.forEach((c, i) => {
      const d = Math.min(1, Math.abs(centers[i] + x - width / 2) / spacing);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
      const k = 1 - d;
      gsap.set(c, { scale: 0.86 + 0.18 * k, opacity: 0.45 + 0.55 * k });
      c.style.setProperty('--glow', k.toFixed(3));
    });
    if (best !== active) {
      active = best;
      cards.forEach((c, i) => c.toggleAttribute('data-active', i === best));
      dots.forEach((d, i) => {
        d.classList.toggle('!w-7', i === best);
        d.classList.toggle('!bg-lime', i === best);
      });
    }
  };

  const HOLD = 0.15; // o primeiro e o último cartão ficam parados um instante
  const total = HOLD * 2 + 1;
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      id: 'planos',
      trigger: sec,
      start: 'top top',
      end: () => '+=' + Math.round(innerHeight * (innerWidth < 768 ? 1.5 : 2)),
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });
  tl.fromTo(track, { x: () => xAt(0) }, { x: () => xAt(last), duration: 1, onUpdate: apply }, HOLD);
  tl.to({}, { duration: HOLD }); // segura o último cartão antes de liberar o scroll

  // Durante a cena fixa (inclusive no 1º e no último pixel) o botão flutuante e o rótulo do trilho saem da frente das condições da oferta
  const pin = ScrollTrigger.getById('planos');
  if (pin) {
    ScrollTrigger.create({
      start: () => pin.start - 1,
      end: () => pin.end + 1,
      onToggle: (self) => document.documentElement.toggleAttribute('data-plans-pinned', self.isActive),
    });
  }
  measure();
  apply();
  ScrollTrigger.addEventListener('refresh', () => {
    measure();
    apply();
  });

  // Teclado: ao focar um botão de cartão fora do centro, rola até o ponto da trilha em que ele está no centro
  sec.addEventListener('focusin', (e) => {
    const card = (e.target as Element).closest<HTMLElement>('[data-plan]');
    const st = ScrollTrigger.getById('planos');
    if (!card || !st) return;
    const i = cards.indexOf(card);
    if (i < 0 || i === active) return;
    const progress = (HOLD + i / last) / total;
    state.lenis?.scrollTo(st.start + (st.end - st.start) * progress, { immediate: true });
  });
}
