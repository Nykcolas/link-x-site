import { gsap, state } from './core';

const MIN_MS = 900; // piso curto: a animação não "pisca" quando tudo já está em cache
const MAX_MS = 10000; // teto de segurança, contado desde o início da navegação: nunca bloqueia a página

/** Imagens que aparecem na primeira tela (ou carregam sem lazy): o preloader espera por elas. */
function criticalImages(): HTMLImageElement[] {
  return Array.from(document.images).filter((img) => {
    if (img.loading !== 'lazy') return true;
    const r = img.getBoundingClientRect();
    return r.top < innerHeight && r.bottom > 0;
  });
}

/** Fração (0 a 1) de fontes já carregadas entre as que estão em uso (loading + loaded). */
function fontsFraction(ready: boolean): number {
  if (ready) return 1;
  let loaded = 0;
  let total = 0;
  document.fonts.forEach((f) => {
    if (f.status === 'loaded') loaded++;
    if (f.status === 'loaded' || f.status === 'loading') total++;
  });
  return total ? loaded / total : 0;
}

export function runPreloader(gl: Promise<unknown>): Promise<void> {
  const html = document.documentElement;
  const pre = document.getElementById('preloader');
  const finish = () => {
    html.classList.remove('preloading');
    state.lenis?.start();
  };
  if (!pre || !html.classList.contains('preloading')) return Promise.resolve();
  // O navegador restaurou a rolagem (F5 no meio da página): não faz sentido cobrir a tela.
  if (scrollY >= 50) {
    finish();
    return Promise.resolve();
  }
  const needle = pre.querySelector<SVGGElement>('[data-pre-needle]');
  const arc = pre.querySelector<SVGCircleElement>('[data-pre-arc]');
  const value = pre.querySelector<HTMLElement>('[data-pre-value]');
  const bar = pre.querySelector<HTMLElement>('[data-pre-bar]');
  const center = pre.querySelector<HTMLElement>('[data-pre-center]');
  const flash = pre.querySelector<HTMLElement>('[data-pre-flash]');
  const top = pre.querySelector<HTMLElement>('[data-pre-panel="top"]');
  const bottom = pre.querySelector<HTMLElement>('[data-pre-panel="bottom"]');
  if (needle) gsap.set(needle, { rotation: -135, svgOrigin: '100 100' });

  const p = { v: 0 };
  const render = () => {
    if (needle) gsap.set(needle, { rotation: -135 + 270 * p.v });
    arc?.setAttribute('stroke-dasharray', `${(75 * p.v).toFixed(2)} 100`);
    if (bar) bar.style.transform = `scaleX(${p.v})`;
    if (value) value.textContent = p.v >= 0.995 ? '1 GIGA' : `${Math.round((p.v * 1000) / 10) * 10} MEGA`;
  };
  render();

  // Progresso real: cada parte só conta quando terminou de verdade.
  const started = performance.now();
  let fontsReady = false;
  let glDone = false;
  document.fonts.ready.then(() => (fontsReady = true));
  gl.then(
    () => (glDone = true),
    () => (glDone = true),
  );
  const imgs = criticalImages();
  const imgDone = new Set<HTMLImageElement>();
  imgs.forEach((img) => {
    if (img.complete) return void imgDone.add(img);
    const mark = () => imgDone.add(img);
    img.addEventListener('load', mark, { once: true });
    img.addEventListener('error', mark, { once: true });
  });

  const measure = () => {
    const parts = {
      fonts: fontsFraction(fontsReady) * 0.25,
      imgs: (imgs.length ? imgDone.size / imgs.length : 1) * 0.25,
      load: (document.readyState === 'complete' ? 1 : document.readyState === 'interactive' ? 0.4 : 0) * 0.3,
      gl: (glDone ? 1 : 0) * 0.2,
    };
    return parts.fonts + parts.imgs + parts.load + parts.gl;
  };
  const allDone = () => fontsReady && glDone && document.readyState === 'complete' && imgs.every((i) => imgDone.has(i));

  // O ponteiro persegue o progresso real, limitado por uma rampa curta (piso) e sem chegar a 100% sozinho.
  const follow = () => {
    const ramp = Math.min(1, (performance.now() - started) / MIN_MS);
    const goal = Math.min(measure(), 1 - Math.pow(1 - ramp, 2));
    const cap = allDone() ? 1 : 0.96;
    p.v += (Math.min(goal, cap) - p.v) * 0.12;
    render();
  };
  gsap.ticker.add(follow);

  return new Promise<void>((resolve) => {
    const capWait = Math.max(MIN_MS, MAX_MS - performance.now());
    const cap = setTimeout(go, capWait);
    let went = false;
    const poll = setInterval(() => {
      if (allDone() && performance.now() - started >= MIN_MS) go();
    }, 100);

    function go() {
      if (went) return;
      went = true;
      clearTimeout(cap);
      clearInterval(poll);
      gsap.ticker.remove(follow);
      const tl = gsap.timeline();
      // ponteiro bate no máximo
      tl.to(p, { v: 1, duration: 0.55, ease: 'power3.inOut', onUpdate: render })
        // o X da marca "flasha"
        .to(flash, { opacity: 1, scale: 3.2, duration: 0.35, ease: 'power2.out' }, '>-0.05')
        .to(flash, { opacity: 0, duration: 0.3 }, '>')
        .to(center, { scale: 1.25, opacity: 0, duration: 0.45, ease: 'power3.in' }, '<-0.35')
        // os painéis se abrem em corte diagonal
        .to(top, { yPercent: -101, duration: 0.95, ease: 'expo.inOut' }, '>-0.1')
        .to(bottom, { yPercent: 101, duration: 0.95, ease: 'expo.inOut' }, '<')
        .call(() => resolve(), undefined, '<0.35')
        .call(finish);
    }
  });
}
