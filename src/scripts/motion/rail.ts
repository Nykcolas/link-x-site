import { gsap, ScrollTrigger } from './core';

/** Trilho "fio da fibra": mostra em que ato o usuário está e permite pular entre eles. */
export function setupRail() {
  const rail = document.getElementById('rail');
  const fill = document.getElementById('rail-fill');
  if (fill) {
    gsap.to(fill, { scaleY: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  }
  gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  if (!rail) return;

  const stops = Array.from(rail.querySelectorAll<HTMLElement>('[data-rail-stop]'));
  const setActive = (i: number) => stops.forEach((s, k) => s.toggleAttribute('data-active', k === i));
  stops.forEach((stop, i) => {
    const target = document.getElementById(stop.dataset.railStop ?? '');
    if (!target) return;
    const pin = ScrollTrigger.getById(target.id);
    ScrollTrigger.create({
      trigger: pin ? undefined : target,
      start: () => (pin ? pin.start - 1 : 'top 55%'), // -1: pousar exatamente no início do pin já ativa o ato
      end: () => (pin ? pin.end : 'bottom 55%'),
      onToggle: (self) => self.isActive && setActive(i),
    });
  });
  setActive(0);
}
