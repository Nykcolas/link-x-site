import { gsap, env, state, clamp } from './core';

/** Estado público do túnel. Outros módulos (jornada) escrevem `boost` de 0 a 1. */
export const fx = { boost: 0, ready: false };

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Túnel de fibra em WebGL puro (módulo carregado sob demanda). Sem WebGL ou com erro, o site segue
 * com as linhas CSS do hero. Resolve quando está pronto (ou falhou).
 */
export async function initTunnel(): Promise<void> {
  const canvas = document.getElementById('fx') as HTMLCanvasElement | null;
  if (!canvas || !hasWebGL()) return;
  try {
    const { createTunnel } = await import('./tunnel-gl');
    const count = env.mobile ? 520 : 1300;
    let dead = false;
    const tunnel = createTunnel(canvas, {
      count,
      dpr: Math.min(devicePixelRatio || 1, env.mobile ? 1.25 : 1.5),
      // Contexto perdido: some o canvas e volta para as linhas CSS do hero
      onLost: () => {
        dead = true;
        fx.ready = false;
        gsap.killTweensOf(canvas);
        canvas.style.opacity = '0';
        document.documentElement.classList.remove('gl');
      },
    });
    tunnel.resize();
    addEventListener('resize', () => tunnel.resize());
    addEventListener(
      'pointermove',
      (e) => tunnel.pointer((e.clientX / innerWidth - 0.5) * 2, (e.clientY / innerHeight - 0.5) * 2),
      { passive: true },
    );

    // Só renderiza enquanto o hero ou a jornada estão na tela
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
    });
    ['home', 'viagem'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });

    let speed = 1;
    let quality = 1;
    let acc = 0;
    let frames = 0;
    let last = performance.now();
    let shown = false;

    gsap.ticker.add(() => {
      if (dead) return;
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const active = visible.size > 0 && !document.hidden;
      if (active !== shown) {
        shown = active;
        gsap.to(canvas, { opacity: active ? 1 : 0, duration: 0.6, overwrite: true });
      }
      if (!active) return;

      const target = 1 + fx.boost * 7 + clamp(Math.abs(state.v) * 0.2, 0, 6);
      speed += (target - speed) * 0.08;
      tunnel.render(dt, speed);

      // Qualidade adaptativa: se o tempo médio de quadro passar de ~26 ms, reduz a densidade
      acc += dt;
      if (++frames === 90) {
        if (acc / frames > 0.026 && quality > 0.35) {
          quality = Math.max(0.35, quality - 0.2);
          tunnel.setQuality(quality);
        }
        acc = 0;
        frames = 0;
      }
    });

    document.documentElement.classList.add('gl');
    fx.ready = true;
  } catch (err) {
    console.warn('[fx] WebGL indisponível, usando fallback CSS', err);
  }
}
