// Rasgou VFX — luz saindo de dentro do pacote quando ele começa a ser rasgado.
// Um leque de feixes nasce no trecho já aberto da linha do rasgo e se projeta para cima,
// alargando como a luz de uma caixa aberta. Desenhado em baixa resolução, com níveis de
// cor e dither de Bayer (o mesmo pontilhado do KV), e ampliado sem suavização.
// No fundo, a luz "projetada" aparece como retícula de pontos na cor do pacote.

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const BLOCK = 3;                                  // px de tela por "pixel" de luz
// área do canvas de luz, em frações do pacote (x: -110%..210%, y: -160%..35%): larga o bastante
// para os feixes não serem cortados nas laterais nem em cima
const AX = -1.1, AW = 3.2, AY = -1.6, AH = 1.95;

const CSS = `
canvas.vfx-light.vfx-light { position: absolute; inset: auto; left: ${AX * 100}%; top: ${AY * 100}%; width: ${AW * 100}%; height: ${AH * 100}%;
  pointer-events: none; z-index: 6; image-rendering: pixelated; image-rendering: crisp-edges; }
.vfx-spill { position: absolute; left: 50%; width: 330%; aspect-ratio: 1.25; translate: -50% -74%; z-index: 0; pointer-events: none;
  opacity: 0; background: radial-gradient(circle, var(--spill, #fff) 1.15px, #0000 1.6px) 0 0 / 7px 7px;
  -webkit-mask: radial-gradient(closest-side, #000 0%, #0009 35%, #0000 75%); mask: radial-gradient(closest-side, #000 0%, #0009 35%, #0000 75%); }
`;

function rgb(hex) { const n = parseInt(hex.slice(1, 7), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

/**
 * @param {HTMLElement} pack   elemento do pacote (a luz vai junto quando ele mexe ou cai)
 * @param {HTMLElement} stage  palco (recebe a luz projetada no fundo)
 * @param {{color?: string, edge?: string, reduced?: boolean}} opts  color = miolo, edge = cor mais saturada da borda do feixe
 */
export function createLight(pack, stage, { color = '#DFE6FF', edge = color, reduced = false, gain = 1 } = {}) {
  // gain: força da luz (raridade). 1 = normal; Mítico chega a 2,3.
  if (!document.getElementById('vfx-light-css')) {
    const st = document.createElement('style'); st.id = 'vfx-light-css'; st.textContent = CSS; document.head.append(st);
  }
  const cv = document.createElement('canvas'); cv.className = 'vfx-light'; cv.setAttribute('aria-hidden', 'true');
  pack.append(cv);
  const spill = document.createElement('div'); spill.className = 'vfx-spill'; spill.setAttribute('aria-hidden', 'true');
  spill.style.setProperty('--spill', edge + '80');
  stage.insertBefore(spill, stage.firstChild);
  const ctx = cv.getContext('2d');

  // 3 níveis de luz: borda fraca, corpo do feixe e miolo quase branco
  const c = rgb(color), e = rgb(edge), white = [255, 255, 255];
  const LEVELS = [null, [...e, 84], [...mix(e, c, .6), 150], [...mix(c, white, .55), 230]];
  const little = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
  const pack32 = ([r, g, b, a]) => little ? ((a << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | a) >>> 0;
  const COL = LEVELS.map(l => l && pack32(l));

  let W = 0, H = 0, img, buf;
  function resize() {
    const r = pack.getBoundingClientRect();
    W = Math.max(40, Math.round(r.width * AW / BLOCK)); H = Math.max(40, Math.round(r.height * AH / BLOCK));
    cv.width = W; cv.height = H; img = ctx.createImageData(W, H); buf = new Uint32Array(img.data.buffer);
  }
  resize(); addEventListener('resize', () => { resize(); draw(); });

  let span = [.5, .5], lineY = .135, target = 0, level = 0, raf = 0, t0 = performance.now(), fadeTo = null;
  const px = fx => (fx - AX) / AW * W, py = fy => (fy - AY) / AH * H;

  function draw() {
    buf.fill(0);
    const k = level * gain;
    if (k > .003) {
      const t = reduced ? 0 : (performance.now() - t0) / 1000;
      const xa = px(span[0]), xb = px(span[1]), yl = py(lineY), packH = H / AH;
      const fx = (xa + xb) / 2, fy = yl + packH * .42;        // foco da luz: dentro do pacote
      const m = 2.5, reach = packH * Math.min(1.4, .75 + .25 * gain);                      // borda suave e alcance do feixe
      const yTop = Math.max(0, Math.floor(yl - reach));
      for (let y = yTop; y < Math.min(H, yl + 3); y++) {
        const above = y < yl, s = above ? (yl - fy) / (y - fy) : 0;
        const d = above ? (yl - y) / reach : 0, fall = above ? Math.pow(1 - d, 1.7) : 0;
        const row = y * W, by = (y & 3) * 4;
        for (let x = 0; x < W; x++) {
          let I = 0;
          if (above) {
            const xs = fx + (x - fx) * s;                        // onde este raio cruza a abertura
            const e = Math.min(1, (xs - xa) / m) * Math.min(1, (xb - xs) / m);
            if (e > 0) {
              const ang = Math.atan2(x - fx, fy - y);
              const sh = .5 + .5 * Math.sin(ang * 20 + t * 1.3 + 2.2 * Math.sin(ang * 7 - t * .7));
              I = k * e * fall * (.22 + .9 * sh * sh * sh);
            }
          }
          const dl = Math.abs(y - yl);                            // lábio aceso ao longo da abertura
          if (dl < 3 && x >= xa && x <= xb) I += k * (1.25 - dl * .35);
          if (I <= 0) continue;
          const lv = Math.min(3, Math.floor(I * 3.2 + BAYER[by + (x & 3)] - .5));
          if (lv > 0) buf[row + x] = COL[lv];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    spill.style.top = `${lineY * 100}%`;
    spill.style.opacity = Math.min(1, level * .9 * gain).toFixed(3);
  }

  function loop() {
    // a intensidade corre atrás do alvo (sobe rápido, desce mais devagar)
    const goal = fadeTo ? fadeTo() : target;
    level += (goal - level) * (goal > level ? .35 : .12);
    if (Math.abs(goal - level) < .002) level = goal;
    draw();
    raf = level > .003 || goal > 0 ? requestAnimationFrame(loop) : 0;
    if (!raf) { buf.fill(0); ctx.putImageData(img, 0, 0); spill.style.opacity = 0; }
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  return {
    /** Durante o rasgo: progresso 0..1, trecho aberto [a, b] e linha do rasgo (frações do pacote). */
    update(p, s, ly) {
      span = s; if (ly != null) lineY = ly; fadeTo = null;
      target = p > 0 ? .3 + .7 * Math.min(1, p) : 0; kick();
    },
    /** Tira solta: estoura a luz e depois assenta. */
    burst(ms = 260, peak = 1.45) {
      const t = performance.now(); fadeTo = () => performance.now() - t < ms ? peak : 1; kick();
    },
    /** Apaga em `ms`. */
    fade(ms = 700) {
      const t = performance.now(), from = Math.max(level, .01);
      fadeTo = () => Math.max(0, from * (1 - (performance.now() - t) / ms)); kick();
    },
    reset() { target = 0; level = 0; fadeTo = null; cancelAnimationFrame(raf); raf = 0; buf.fill(0); ctx.putImageData(img, 0, 0); spill.style.opacity = 0; },
    get level() { return level; },
  };
}
