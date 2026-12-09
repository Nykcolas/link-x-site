import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

export { gsap, ScrollTrigger };

export const env = {
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  fine: matchMedia('(hover: hover) and (pointer: fine)').matches,
  mobile: innerWidth < 768,
};

/** Estado compartilhado entre os módulos de motion. */
export const state = {
  /** Velocidade de rolagem suavizada, em px por quadro (positivo = descendo). */
  v: 0,
  lenis: null as Lenis | null,
};

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Y de destino de uma âncora. Cenas fixas (pin) usam o início do pin, não a posição atual do elemento. */
export function anchorY(el: HTMLElement): number {
  const st = el.id ? ScrollTrigger.getById(el.id) : undefined;
  return st ? st.start : el.getBoundingClientRect().top + scrollY;
}

/** Y final ao ativar uma âncora: pins pousam exatamente no início; as demais seções ficam 8 px acima do topo. */
export function targetY(el: HTMLElement): number {
  const pinned = !!(el.id && ScrollTrigger.getById(el.id));
  return anchorY(el) - (pinned || el.id === 'home' ? 0 : 8);
}

/** Move o foco para o alvo da âncora (WCAG 2.4.3), sem rolar de novo e sem contorno em elementos não interativos. */
export function focusTarget(target: HTMLElement) {
  if (!target.hasAttribute('tabindex') && !target.matches('a[href],button,input,select,textarea,summary,[contenteditable]')) {
    target.setAttribute('tabindex', '-1');
  }
  target.focus({ preventScroll: true });
}

/**
 * Âncoras internas (menu, trilho, "Pular para o conteúdo"): rola (Lenis, se existir) e move o foco para o alvo.
 * Funciona também sem Lenis (reduced-motion) e nas páginas legais.
 */
export function setupAnchors() {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
    if (!a || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash || url.hash === '#') return;
    let target: HTMLElement | null = null;
    try {
      target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    } catch {
      /* hash inválido */
    }
    if (!target) return;
    e.preventDefault();
    const y = targetY(target);
    if (state.lenis) state.lenis.scrollTo(y, { duration: 1.6 });
    else scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
    history.pushState(null, '', url.hash);
    focusTarget(target);
  });
}

export function setupCore() {
  gsap.registerPlugin(ScrollTrigger);
  (window as unknown as { ScrollTrigger?: typeof ScrollTrigger }).ScrollTrigger = ScrollTrigger; // inspeção/QA
  ScrollTrigger.config({ ignoreMobileResize: true });

  const lenis = new Lenis({
    duration: 1.15,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  });
  state.lenis = lenis;
  (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // Velocidade de rolagem suavizada (alimenta túnel, inclinação e marquee)
  let last = scrollY;
  gsap.ticker.add(() => {
    const y = scrollY;
    state.v += (y - last - state.v) * 0.12;
    last = y;
  });
}
