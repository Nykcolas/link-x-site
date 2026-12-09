import { gsap, ScrollTrigger, env, state, clamp } from './core';

/** Divide um texto em palavras (máscara) para animar linha a linha, mantendo acessibilidade. */
export function splitWords(el: HTMLElement) {
  if (el.classList.contains('split-ready')) return;
  el.setAttribute('aria-label', (el.textContent ?? '').replace(/\s+/g, ' ').trim());
  const walk = (node: Node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        (child.textContent ?? '').split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return void frag.appendChild(document.createTextNode(' '));
          const outer = document.createElement('span');
          outer.className = 'w';
          outer.setAttribute('aria-hidden', 'true');
          const inner = document.createElement('span');
          inner.className = 'wi';
          inner.textContent = part;
          outer.appendChild(inner);
          frag.appendChild(outer);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
      }
    });
  };
  walk(el);
  el.classList.add('split-ready');
}

export function setupReveals() {
  /* Títulos: palavra por palavra, "arrancando" e freando */
  // O h1 do hero NÃO é dividido: fica pintado no estado final desde o 1º paint (LCP). Quem o revela é o preloader.
  const splits = Array.from(document.querySelectorAll<HTMLElement>('[data-split]:not([data-split-hero])'));
  splits.forEach(splitWords);
  splits.forEach((el) => {
    gsap.to(el.querySelectorAll('.wi'), {
      y: 0,
      duration: 1.1,
      ease: 'expo.out',
      stagger: 0.045,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  /* Revelar elementos ao rolar */
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    once: true,
    onEnter: (els) =>
      gsap.to(els, {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        duration: 1.1,
        ease: 'expo.out',
        stagger: 0.1,
      }),
  });

  /* Contadores de preço */
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    const obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      once: true,
      onEnter: () =>
        gsap.to(obj, {
          v: target,
          duration: 1.4,
          ease: 'expo.out',
          onUpdate: () => (el.textContent = String(Math.round(obj.v))),
          onComplete: () => (el.textContent = String(target)),
        }),
    });
  });

  /* Parallax */
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const amount = parseFloat(el.dataset.parallax ?? '0.1') * 300;
    gsap.fromTo(
      el,
      { y: amount },
      {
        y: -amount,
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });

  /* Linhas de luz dos cortes entre atos */
  document.querySelectorAll<SVGLineElement>('[data-divider-line]').forEach((line) => {
    gsap.to(line, {
      strokeDashoffset: 0,
      duration: 1.2,
      ease: 'power4.out',
      scrollTrigger: { trigger: line.closest('[data-divider]'), start: 'top 95%', once: true },
    });
  });

  /* Tilt 3D e botão magnético (só com mouse) */
  if (env.fine) {
    document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3.out' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3.out' });
      gsap.set(el, { transformPerspective: 900 });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 9);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 9);
      });
      el.addEventListener('pointerleave', () => {
        ry(0);
        rx(0);
      });
    });
    document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
      const x = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
      const y = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        x((e.clientX - (r.left + r.width / 2)) * 0.25);
        y((e.clientY - (r.top + r.height / 2)) * 0.35);
      });
      el.addEventListener('pointerleave', () => {
        x(0);
        y(0);
      });
    });
  }
}

/** A velocidade da rolagem inclina títulos e cartões e acelera as marquees. */
export function setupVelocity() {
  const skewEls = Array.from(
    document.querySelectorAll<HTMLElement>('[data-split]:not([data-split-hero]), [data-skew]'),
  );
  const setters = skewEls.map((el) => gsap.quickSetter(el, 'skewY', 'deg') as (v: number) => void);
  const anims = Array.from(document.querySelectorAll<HTMLElement>('[data-vel-rate]')).flatMap((el) =>
    el.getAnimations({ subtree: true }),
  );
  let rest = false;
  gsap.ticker.add(() => {
    const s = clamp(state.v * 0.045, -3, 3);
    if (Math.abs(s) < 0.02) {
      if (!rest) {
        setters.forEach((set) => set(0));
        rest = true;
      }
    } else {
      rest = false;
      setters.forEach((set) => set(s));
    }
    const rate = 1 + Math.min(Math.abs(state.v) * 0.3, 7);
    anims.forEach((a) => (a.playbackRate += (rate - a.playbackRate) * 0.1));
  });
}

/** Hero um pouco maior e desfocado, por baixo do preloader. Nunca invisível nem recortado (LCP). */
export function heroPrime() {
  const hero = document.getElementById('home');
  if (!hero || !document.documentElement.classList.contains('preloading')) return;
  gsap.set(hero.querySelectorAll('[data-split-hero], [data-hero-fade]'), {
    scale: 1.06,
    filter: 'blur(8px)',
    transformOrigin: '30% 50%',
  });
}

/** Entrada do hero: o conteúdo já está pintado; ao abrir o corte do preloader ele assenta (escala e foco). */
export function heroIntro() {
  const hero = document.getElementById('home');
  if (!hero) return;
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to(hero.querySelectorAll('[data-split-hero], [data-hero-fade]'), {
    scale: 1,
    filter: 'blur(0px)',
    duration: 1.3,
    stagger: 0.06,
    clearProps: 'filter,transform',
  }, 0);

  const needle = hero.querySelector<SVGGElement>('[data-needle]');
  const arc = hero.querySelector<SVGCircleElement>('[data-gauge-arc]');
  const label = hero.querySelector<HTMLElement>('[data-gauge-value]');
  const spin = hero.querySelector<SVGCircleElement>('[data-spin]');
  if (needle && arc && label) {
    gsap.set(needle, { rotation: -135, svgOrigin: '200 200' });
    const g = { v: 0 };
    const render = (text: boolean) => {
      const f = Math.min(g.v / 1000, 1);
      gsap.set(needle, { rotation: -135 + 270 * f });
      arc.setAttribute('stroke-dasharray', `${(75 * f).toFixed(2)} 100`);
      if (text) label.textContent = g.v >= 995 ? '1 GIGA' : `${Math.round(g.v / 10) * 10} MEGA`;
    };
    render(true);
    label.textContent = '0 MEGA';
    gsap
      .timeline({ delay: 0.2 })
      .to(g, { v: 1000, duration: 2.4, ease: 'expo.inOut', onUpdate: () => render(true) })
      .to(g, { v: 945, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, onUpdate: () => render(false) });
  }
  if (spin) gsap.to(spin, { rotation: 360, svgOrigin: '200 200', duration: 60, repeat: -1, ease: 'none' });
}
