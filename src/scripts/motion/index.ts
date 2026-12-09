import { env, state, setupCore, setupAnchors, targetY, focusTarget, ScrollTrigger } from './core';
import { runPreloader } from './preloader';
import { initTunnel } from './tunnel';
import { setupJourney, setupHomeScenes } from './journey';
import { setupPlans } from './plans';
import { setupRail } from './rail';
import { setupReveals, setupVelocity, heroIntro, heroPrime } from './reveals';

declare global {
  interface Window {
    __motionReady?: boolean;
    /** Definido pelo script do <head> (só na home, sem reduced-motion): posição ou âncora a restaurar. */
    __restore?: { y: number; hash: string };
  }
}

const SCROLL_KEY = 'linkx:scrollY';

/** Guarda a posição ao sair (F5, voltar): o navegador restauraria antes de os pins existirem. */
function saveScrollOnLeave() {
  const save = () => {
    try {
      sessionStorage.setItem(SCROLL_KEY, String(Math.round(scrollY)));
    } catch {
      /* armazenamento indisponível */
    }
  };
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && save());
}

/** Destino a restaurar: a âncora da URL (prioridade) ou a posição salva. */
function anchorEl(): HTMLElement | null {
  const h = window.__restore?.hash;
  if (!h) return null;
  try {
    return document.getElementById(decodeURIComponent(h.slice(1)));
  } catch {
    return null; /* hash inválido */
  }
}

function restoreTarget(): number | null {
  const r = window.__restore;
  if (!r) return null;
  if (r.hash) {
    const el = anchorEl();
    return el ? targetY(el) : null;
  }
  return r.y >= 50 ? r.y : null;
}

async function init() {
  window.__motionReady = true;
  setupAnchors(); // âncoras com foco no alvo (também sem Lenis e nas páginas legais)
  // Sem movimento: nada de preloader, WebGL, cenas fixas. O conteúdo fica empilhado e legível.
  if (env.reduced) {
    document.documentElement.classList.remove('preloading');
    return;
  }
  if (window.__restore) saveScrollOnLeave();
  // Hash sem alvo (ex.: /#nao-existe): o <head> tirou o fragmento da URL e pulou o preloader. Devolve a URL
  // como estava e mostra o preloader como numa visita normal.
  if (window.__restore?.hash && !anchorEl()) {
    try {
      history.replaceState(history.state, '', window.__restore.hash);
    } catch {
      /* ignora */
    }
    window.__restore.hash = '';
    if (!window.__restore.y) document.documentElement.classList.add('preloading');
  }

  // O preloader começa já, para acompanhar o carregamento real (túnel, fontes, imagens)
  // O WebGL só inicia depois do 1º paint: compilar shaders no main thread atrasaria o LCP do hero.
  const afterPaint = new Promise<void>((r) => {
    requestAnimationFrame(() => setTimeout(r, 0));
    setTimeout(r, 400); // painel/aba em segundo plano: rAF pode não disparar
  });
  const gl = afterPaint.then(() => initTunnel()); // carrega o módulo WebGL em segundo plano
  const pre = runPreloader(gl);

  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]);

  setupCore();
  if (document.documentElement.classList.contains('preloading')) state.lenis?.stop();

  // Cenas fixas primeiro (em ordem de página), depois o resto
  setupJourney();
  setupHomeScenes();
  setupPlans();
  setupReveals();
  heroPrime();
  setupVelocity();
  setupRail();
  ScrollTrigger.sort();

  // Com os pin-spacers criados, volta ao ponto onde o usuário estava (ou à âncora da URL)
  let moved = false;
  const markMoved = () => (moved = true);
  (['wheel', 'touchstart', 'keydown', 'pointerdown'] as const).forEach((t) => addEventListener(t, markMoved, { once: true, passive: true }));
  const restore = () => {
    const y = restoreTarget();
    if (y === null) return;
    // Sincroniza o Lenis com a posição real (o navegador pode ter movido a página) e força o destino.
    state.lenis?.resize();
    window.scrollTo(0, y);
    state.lenis?.scrollTo(y, { immediate: true, force: true });
    ScrollTrigger.update();
  };
  ScrollTrigger.refresh();
  restore();
  // Deep link: devolve o #fragmento à URL (sem rolar) e move o foco para o alvo, como no clique.
  const hashEl = anchorEl();
  // O refresh dos pins recria o pin-spacer e pode soltar o foco: devolve-o enquanto o usuário não mexeu em nada.
  const refocus = () => {
    if (hashEl && !moved && document.activeElement !== hashEl) focusTarget(hashEl);
  };
  if (hashEl && window.__restore) {
    history.replaceState(history.state, '', window.__restore.hash);
    focusTarget(hashEl);
  }

  // Voltar/avançar entre âncoras (pushState dos cliques): leva à seção do hash atual, ou ao topo sem hash.
  addEventListener('popstate', () => {
    if (!state.lenis) return;
    let el: HTMLElement | null = null;
    try {
      el = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    } catch {
      /* hash inválido */
    }
    if (location.hash.length > 1 && !el) return;
    moved = true; // cancela a reaplicação automática da âncora de abertura
    const y = el ? targetY(el) : 0;
    state.lenis.scrollTo(y, { immediate: true, force: true });
    ScrollTrigger.update();
    if (el) focusTarget(el);
  });

  await pre;
  heroIntro();

  ScrollTrigger.refresh();
  refocus();
  const afterLoad = () => {
    ScrollTrigger.refresh();
    if (!moved) restore(); // imagens podem ter mudado a altura acima dos pins
    refocus();
  };
  if (document.readyState === 'complete') afterLoad();
  else addEventListener('load', afterLoad);
  // Reaplica a âncora depois do load (alturas de imagens/fontes) enquanto o usuário não interagir.
  if (window.__restore?.hash) [250, 800].forEach((ms) =>
      setTimeout(() => {
        if (moved) return;
        restore();
        refocus();
      }, ms),
    );
}

init();
