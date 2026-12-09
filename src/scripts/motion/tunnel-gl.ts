
export interface Tunnel {
  render(dt: number, speed: number): void;
  resize(): void;
  /** fração de 0 a 1 das linhas desenhadas (qualidade adaptativa) */
  setQuality(f: number): void;
  pointer(x: number, y: number): void;
  dispose(): void;
}

const DEPTH = 70;
const FOV = 75; // graus, vertical
const NEAR = 0.1;
const FAR = 120;

const vertex = /* glsl */ `
  attribute vec4 aSeed;   // xy: posição no plano, z: fase, w: fator de velocidade
  attribute float aEnd;   // 0 = cabeça, 1 = cauda
  uniform mat4 uMvp;      // projeção * visão, montada na CPU
  uniform float uOffset;
  uniform float uLen;
  varying float vAlpha;
  varying float vMix;
  void main() {
    float z = mod(aSeed.z + uOffset * aSeed.w, ${DEPTH.toFixed(1)}) - ${(DEPTH - 6).toFixed(1)};
    float zz = z - aEnd * uLen * (0.4 + aSeed.w * 0.6);
    gl_Position = uMvp * vec4(aSeed.xy, zz, 1.0);
    float d = clamp((z + ${(DEPTH - 6).toFixed(1)}) / ${DEPTH.toFixed(1)}, 0.0, 1.0);
    float fade = smoothstep(0.0, 0.4, d) * (1.0 - smoothstep(0.93, 1.0, d));
    vAlpha = fade * (1.0 - aEnd * 0.9) * (0.55 + aSeed.w * 0.45);
    vMix = fract(sin(dot(aSeed.xy, vec2(12.9898, 78.233))) * 43758.5453);
  }
`;

const fragment = /* glsl */ `
  precision mediump float;
  varying float vAlpha;
  varying float vMix;
  void main() {
    vec3 lime = vec3(0.478, 0.757, 0.259);
    vec3 neon = vec3(0.651, 0.941, 0.42);
    vec3 blue = vec3(0.18, 0.48, 1.0);
    vec3 c = vMix < 0.55 ? mix(lime, neon, vMix / 0.55) : (vMix < 0.85 ? neon : blue);
    gl_FragColor = vec4(c, vAlpha);
  }
`;


function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error('createShader falhou');
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error('Shader inválido: ' + log);
  }
  return sh;
}

/** Túnel de linhas de luz em WebGL puro. Lança erro se o contexto ou os shaders falharem. */
export function createTunnel(canvas: HTMLCanvasElement, opts: { count: number; dpr: number; onLost?: () => void }): Tunnel {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    powerPreference: 'high-performance',
  }) as WebGLRenderingContext | null;
  if (!gl) throw new Error('WebGL indisponível');

  const vs = compile(gl, gl.VERTEX_SHADER, vertex);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
  const prog = gl.createProgram();
  if (!prog) throw new Error('createProgram falhou');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.bindAttribLocation(prog, 0, 'aSeed');
  gl.bindAttribLocation(prog, 1, 'aEnd');
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog);
    gl.deleteProgram(prog);
    throw new Error('Link do programa falhou: ' + log);
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  const uMvp = gl.getUniformLocation(prog, 'uMvp');
  const uOffset = gl.getUniformLocation(prog, 'uOffset');
  const uLen = gl.getUniformLocation(prog, 'uLen');

  const seeds = new Float32Array(opts.count * 2 * 4);
  const ends = new Float32Array(opts.count * 2);
  for (let i = 0; i < opts.count; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.8 + Math.pow(Math.random(), 1.7) * 7.5;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    const phase = Math.random() * DEPTH;
    const speed = 0.35 + Math.random() * 0.65;
    for (let k = 0; k < 2; k++) {
      const o = (i * 2 + k) * 4;
      seeds[o] = x;
      seeds[o + 1] = y;
      seeds[o + 2] = phase;
      seeds[o + 3] = speed;
      ends[i * 2 + k] = k;
    }
  }
  const seedBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
  gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  const endBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, endBuf);
  gl.bufferData(gl.ARRAY_BUFFER, ends, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 0, 0);

  gl.useProgram(prog);
  gl.disable(gl.DEPTH_TEST);
  gl.depthMask(false);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE); // aditivo
  gl.clearColor(0, 0, 0, 0);

  let lost = false;
  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
    opts.onLost?.();
  };
  canvas.addEventListener('webglcontextlost', onLost);

  let vertexCount = opts.count * 2;
  let offset = 0;
  let len = 0.6;
  let tx = 0;
  let ty = 0;
  let rotX = 0;
  let rotY = 0;
  let aspect = 1;
  const mvp = new Float32Array(16);

  // mvp = P * (Ry(-rotY) * Rx(-rotX)), em ordem de colunas. A câmera fica na origem olhando para -Z.
  const updateMatrix = () => {
    const f = 1 / Math.tan((FOV * Math.PI) / 360);
    const nf = 1 / (NEAR - FAR);
    const cy = Math.cos(rotY);
    const sy = Math.sin(rotY);
    const cx = Math.cos(rotX);
    const sx = Math.sin(rotX);
    // V = Ry^T * Rx^T, em ordem de colunas
    const v = [
      cy, 0, sy, 0,
      sy * sx, cx, -cy * sx, 0,
      -sy * cx, sx, cy * cx, 0,
      0, 0, 0, 1,
    ];
    const a = f / aspect;
    const c = (FAR + NEAR) * nf;
    const d = 2 * FAR * NEAR * nf;
    for (let col = 0; col < 4; col++) {
      const x = v[col * 4];
      const y = v[col * 4 + 1];
      const z = v[col * 4 + 2];
      const w = v[col * 4 + 3];
      mvp[col * 4] = a * x;
      mvp[col * 4 + 1] = f * y;
      mvp[col * 4 + 2] = c * z + d * w;
      mvp[col * 4 + 3] = -z;
    }
  };

  return {
    render(dt, speed) {
      if (lost) return;
      offset += speed * dt * 14;
      len = 0.5 + speed * 1.1;
      rotY += (-tx * 0.07 - rotY) * 0.05;
      rotX += (ty * 0.05 - rotX) * 0.05;
      updateMatrix();
      gl.uniformMatrix4fv(uMvp, false, mvp);
      gl.uniform1f(uOffset, offset);
      gl.uniform1f(uLen, len);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.LINES, 0, vertexCount);
    },
    resize() {
      if (lost) return;
      const w = innerWidth;
      const h = innerHeight;
      canvas.width = Math.floor(w * opts.dpr);
      canvas.height = Math.floor(h * opts.dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      aspect = w / h;
    },
    setQuality(f) {
      vertexCount = Math.max(2, Math.floor(opts.count * f) * 2);
    },
    pointer(x, y) {
      tx = x;
      ty = y;
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', onLost);
      if (lost) return;
      gl.deleteBuffer(seedBuf);
      gl.deleteBuffer(endBuf);
      gl.deleteProgram(prog);
    },
  };
}
