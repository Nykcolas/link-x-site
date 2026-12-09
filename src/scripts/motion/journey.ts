import { gsap } from './core';
import { fx } from './tunnel';

// Lido na hora do refresh (função): o resize entre mobile e desktop recalcula o comprimento do pin
const pinLength = (desktop: number, mobile: number) => () =>
  '+=' + Math.round(innerHeight * (innerWidth < 768 ? mobile : desktop));

/** Ato 2: o sinal acelera pelo túnel. Cena fixa controlada pelo scroll. */
export function setupJourney() {
  const sec = document.getElementById('viagem');
  if (!sec) return;
  const caps = Array.from(sec.querySelectorAll<HTMLElement>('[data-cap]'));
  const value = sec.querySelector<HTMLElement>('[data-j-value]');
  const bar = sec.querySelector<HTMLElement>('[data-j-bar]');
  const title = sec.querySelector<HTMLElement>('[data-j-title]');
  if (!caps.length || !value) return;

  sec.setAttribute('data-pinned', '');
  gsap.set(caps, { autoAlpha: 0 });

  const g = { v: 0, b: 0 };
  const render = () => {
    value.textContent = g.v >= 995 ? '1 GIGA' : `${Math.round(g.v / 10) * 10} MEGA`;
    fx.boost = g.b;
  };
  render();

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      id: 'viagem',
      trigger: sec,
      start: 'top top',
      end: pinLength(1.6, 1.3),
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onLeave: () => (fx.boost = 0),
      onLeaveBack: () => (fx.boost = 0),
    },
  });

  // O contador e a velocidade do túnel sobem juntos
  tl.fromTo(g, { v: 0, b: 0.1 }, { v: 1000, b: 1, duration: 3, ease: 'power2.in', onUpdate: render }, 0);
  if (bar) tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 3 }, 0);
  if (title) tl.fromTo(title, { y: 0, opacity: 1 }, { y: -40, opacity: 0.25, duration: 3 }, 0);

  // Legendas: entram "freando", saem "acelerando"
  caps.forEach((cap, i) => {
    tl.fromTo(
      cap,
      { autoAlpha: 0, y: 70, skewX: -10 },
      { autoAlpha: 1, y: 0, skewX: 0, duration: 0.45, ease: 'expo.out' },
      i + 0.05,
    );
    if (i < caps.length - 1) {
      tl.to(cap, { autoAlpha: 0, y: -70, skewX: 10, duration: 0.35, ease: 'power3.in' }, i + 0.7);
    }
  });

  // Fim: o número atravessa a tela ("zoom through")
  tl.to(value, { scale: 1.5, opacity: 0, duration: 0.4, ease: 'power3.in' }, 2.6);
}

/** Ato 3: chegou em casa. Três cenas em sequência, com corte diagonal entre elas. */
export function setupHomeScenes() {
  const sec = document.getElementById('em-casa');
  if (!sec) return;
  const scenes = Array.from(sec.querySelectorAll<HTMLElement>('[data-scene]'));
  const step = sec.querySelector<HTMLElement>('[data-step]');
  const dots = Array.from(sec.querySelectorAll<HTMLElement>('[data-step-dot]'));
  if (scenes.length < 2) return;

  sec.setAttribute('data-pinned', '');
  const hidden = 'polygon(112% 0%, 100% 0%, 100% 100%, 100% 100%)';
  const shown = 'polygon(0% 0%, 100% 0%, 100% 100%, -12% 100%)';
  scenes.forEach((s, i) => {
    gsap.set(s, { zIndex: i + 1, clipPath: i === 0 ? shown : hidden });
    gsap.set(s.querySelectorAll('[data-scene-in]'), { y: i === 0 ? 0 : 50, autoAlpha: i === 0 ? 1 : 0 });
  });

  const setStep = (n: number) => {
    if (step) step.textContent = `0${n + 1} / 0${scenes.length}`;
    dots.forEach((d, i) => d.toggleAttribute('data-on', i <= n));
  };
  setStep(0);

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      id: 'em-casa',
      trigger: sec,
      start: 'top top',
      end: pinLength(2.0, 1.6),
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  scenes.forEach((s, i) => {
    const img = s.querySelector('[data-scene-img]');
    // O zoom lento da imagem dá sensação de avanço durante toda a cena
    if (img) tl.fromTo(img, { scale: 1.22 }, { scale: 1.02, duration: 1.4 }, i * 1 + (i === 0 ? 0 : -0.2));
    if (i === 0) return;
    const at = i * 1 - 0.2;
    tl.to(scenes[i - 1].querySelectorAll('[data-scene-in]'), { autoAlpha: 0, y: -40, duration: 0.25, stagger: 0.03, ease: 'power3.in' }, at - 0.05)
      .to(s, { clipPath: shown, duration: 0.55, ease: 'power3.inOut' }, at)
      .to(s.querySelectorAll('[data-scene-in]'), { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.07, ease: 'expo.out' }, at + 0.3)
      .call(() => setStep(i), undefined, at + 0.3)
      .call(() => setStep(i - 1), undefined, at - 0.001);
  });
  // segura a última cena um instante antes de liberar o scroll
  tl.to({}, { duration: 0.35 });
}
