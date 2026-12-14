// Rasgou VFX — rasgo do pacote no traço pixel do KV.
// - Linha do rasgo em degraus na grade de 8 px (a mesma dos pacotes em pixel), irregular de verdade.
// - "Alma" branca do papel/laminado aparecendo nas duas peças, com dither e fibras soltas em pixel.
// - Rasgo progressivo: abre do lado onde o dedo começou; a parte solta da tira dobra para cima
//   (desenhada em gomos) e projeta uma sombra dura pontilhada no corpo.
// Os dois canvas (corpo e tira) são maiores que o pacote, para a tira poder subir e girar.

export const GRID = 8;                 // bloco do pixel art (pixel/kv.js usa S = 8)
export const TEAR_Y = 208;             // linha média do rasgo, alinhada à grade (≈ "rasgue aqui")
const MX = 208, MY = 464;              // folga do canvas grande: laterais e topo (em px da arte)
const SEG = 64;                        // largura de cada gomo da tira que dobra
const X0 = 56, X1 = 968;               // onde o rasgo começa e termina (um pouco além do corpo)

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/** Linha do rasgo: uma altura (múltipla de 4) por coluna de 8 px, em passeio aleatório com saltos. */
function tearLine(cols, seed) {
  const r = rng(seed), L = []; let y = TEAR_Y;
  for (let i = 0; i < cols; i++) {
    const k = r();
    y += k < .2 ? -GRID : k < .4 ? GRID : k < .46 ? -2 * GRID : k < .52 ? 2 * GRID : 0;
    y = Math.max(TEAR_Y - 3 * GRID, Math.min(TEAR_Y + 3 * GRID, y));
    // lasca: uma coluna isolada que sai do passo (meio bloco), sem mudar o passeio
    L.push(r() < .14 ? y + (r() < .5 ? -GRID / 2 : GRID / 2) : y);
  }
  return L;
}

/**
 * Cria o rasgo de um pacote.
 * @param {HTMLCanvasElement} bodyEl   canvas do corpo (fica no pacote)
 * @param {HTMLCanvasElement} stripEl  canvas da tira (é ele que sai voando)
 * @param {HTMLCanvasElement} front    arte da frente (1024×1536)
 * @param {{seed?: number, shadow?: string, paper?: string, paperShade?: string}} opts
 */
export function createTear(bodyEl, stripEl, front, { seed = 9, shadow = '#05071A', paper = '#FFFFFF', paperShade = '#C9CFDF' } = {}) {
  const W = front.width, H = front.height, cols = Math.ceil(W / GRID), L = tearLine(cols, seed);
  const r = rng(seed * 7 + 3);
  const colAt = x => L[Math.max(0, Math.min(cols - 1, Math.floor(x / GRID)))];
  const hasArt = x => x >= 72 && x < W - 72;

  // --- peças pré-desenhadas: sem e com a "alma" branca exposta
  const pieces = {};
  for (const top of [false, true]) for (const core of [false, true]) {
    const c = canvas(W, H), g = c.getContext('2d');
    g.save(); g.beginPath();
    for (let i = 0; i < cols; i++) top ? g.rect(i * GRID, 0, GRID, L[i]) : g.rect(i * GRID, L[i], GRID, H - L[i]);
    g.clip(); g.drawImage(front, 0, 0); g.restore();
    if (core) {
      g.globalCompositeOperation = 'source-atop';        // só pinta onde há embalagem
      for (let i = 0; i < cols; i++) {
        const x = i * GRID, y = L[i], k = r(), band = k < .3 ? GRID * 1.5 : GRID;   // 8 ou 12 px de papel
        g.fillStyle = paper; g.fillRect(x, top ? y - band : y, GRID, band);
        g.fillStyle = paperShade;                            // dither 4 px entre o papel e a arte
        const dy = top ? y - band - 4 : y + band;
        for (let s = 0; s < 2; s++) if ((i * 2 + s) % 2 === 0) g.fillRect(x + s * 4, dy, 4, 4);
        if (k > .85) { g.fillRect(x, top ? y - band - 8 : y + band + 4, 4, 4); }       // mancha de papel mais funda
      }
      g.globalCompositeOperation = 'source-over';            // fibras soltas passando da borda
      for (let i = 0; i < cols; i++) {
        const x = i * GRID; if (!hasArt(x) || r() > .26) continue;
        const fx = x + (r() < .5 ? 0 : 4), len = r() < .3 ? 8 : 4;
        g.fillStyle = r() < .7 ? paper : paperShade;
        g.fillRect(fx, top ? L[i] : L[i] - len, 4, len);
      }
    }
    pieces[(top ? 'strip' : 'body') + (core ? 'Core' : '')] = c;
  }

  // sombra pontilhada (dither 2×2 em blocos de 4 px) na cor de sombra do pacote
  const tile = canvas(8, 8), tg = tile.getContext('2d');
  tg.fillStyle = shadow; tg.fillRect(0, 0, 4, 4); tg.fillRect(4, 4, 4, 4); tg.globalAlpha = .55; tg.fillRect(4, 0, 4, 4); tg.fillRect(0, 4, 4, 4);

  // --- canvas grandes
  const BW = W + 2 * MX, BH = H + MY;
  for (const el of [bodyEl, stripEl]) Object.assign(el.style, { inset: 'auto',
    left: `${-MX / W * 100}%`, top: `${-MY / H * 100}%`, width: `${BW / W * 100}%`, height: `${BH / H * 100}%` });
  const bctx = bodyEl.getContext('2d'), sctx = stripEl.getContext('2d');
  const sil = canvas(1, 1), silc = sil.getContext('2d');
  let scale = 1, pattern;

  function resize() {
    // resolução próxima da tela (sem desenhar 3 megapixels à toa no celular)
    const css = bodyEl.parentElement.getBoundingClientRect().width || 330;
    scale = Math.max(.35, Math.min(1, css * (BW / W) * Math.min(devicePixelRatio || 1, 2) / BW));
    for (const el of [bodyEl, stripEl, sil]) { el.width = Math.round(BW * scale); el.height = Math.round(BH * scale); }
    pattern = silc.createPattern(tile, 'repeat');
  }

  let p = 0, side = 1, detached = false;
  const frontX = () => side > 0 ? X0 + p * (X1 - X0) : X1 - p * (X1 - X0);

  function draw() {
    const xf = frontX(), torn = p > 0;
    const [ta, tb] = side > 0 ? [0, xf] : [xf, W];              // faixa já rasgada (em x)
    const setT = g => { g.setTransform(scale, 0, 0, scale, MX * scale, MY * scale); g.imageSmoothingEnabled = true; };
    for (const g of [bctx, sctx]) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, bodyEl.width, bodyEl.height); setT(g); }

    // corpo: arte inteira + papel exposto só onde já rasgou
    bctx.drawImage(pieces.body, 0, 0);
    if (torn) { bctx.save(); bctx.beginPath(); bctx.rect(ta, 0, tb - ta, H); bctx.clip(); bctx.drawImage(pieces.bodyCore, 0, 0); bctx.restore(); }

    // tira: a parte solta dobra para cima em gomos, a partir da frente do rasgo
    if (torn) {
      const curl = .07 + .05 * p, MAXA = 1.05;                    // quanto cada gomo gira a mais (com teto)
      const y0 = colAt(xf); let px = xf, py = y0, phi = side * (.08 + .1 * p);
      for (let x = xf; side > 0 ? x > 0 : x < W;) {
        const a = side > 0 ? Math.max(0, x - SEG) : x, b = side > 0 ? x : Math.min(W, x + SEG), w = b - a;
        const ov = 6;                                             // sobreposição para não abrir fresta
        sctx.save(); sctx.translate(px, py); sctx.rotate(phi);
        if (side > 0) sctx.drawImage(pieces.stripCore, a, 0, Math.min(w + ov, W - a), TEAR_Y + 40, -w, -y0, Math.min(w + ov, W - a), TEAR_Y + 40);
        else sctx.drawImage(pieces.stripCore, Math.max(0, a - ov), 0, w + Math.min(ov, a), TEAR_Y + 40, -Math.min(ov, a), -y0, w + Math.min(ov, a), TEAR_Y + 40);
        sctx.restore();
        px += side > 0 ? -w * Math.cos(phi) : w * Math.cos(phi); py += side > 0 ? -w * Math.sin(phi) : w * Math.sin(phi);
        phi = side * Math.min(MAXA, Math.abs(phi) + curl); x = side > 0 ? a : b;
      }
      // sombra dura da parte solta sobre o corpo
      if (!detached) {
        silc.setTransform(1, 0, 0, 1, 0, 0); silc.globalCompositeOperation = 'source-over';
        silc.clearRect(0, 0, sil.width, sil.height); silc.drawImage(stripEl, 0, 0);
        silc.globalCompositeOperation = 'source-in'; silc.fillStyle = pattern; silc.fillRect(0, 0, sil.width, sil.height);
        bctx.save(); bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.globalCompositeOperation = 'source-atop';
        bctx.drawImage(sil, Math.round(side * 10 * scale), Math.round(22 * scale)); bctx.restore();
      }
    }
    // parte ainda presa
    sctx.save(); sctx.beginPath(); sctx.rect(side > 0 ? tb : 0, 0, side > 0 ? W - tb : ta, H); sctx.clip();
    sctx.drawImage(pieces.strip, 0, 0); sctx.restore();
  }

  resize(); draw();
  addEventListener('resize', () => { resize(); draw(); });

  return {
    /** Progresso 0..1 e lado onde começou (1 = esquerda, -1 = direita). */
    set(v, s = side) { p = Math.max(0, Math.min(1, v)); side = s; detached = false; draw(); },
    get progress() { return p; },
    get side() { return side; },
    /** Ponta do rasgo em coordenadas do pacote (0..1), para as lascas. */
    get tip() { const x = frontX(); return [x / W, colAt(x) / H]; },
    /** Trecho já aberto da linha, em x (0..1 do pacote): [início, fim]. Largura 0 quando p = 0. */
    get span() { const x = frontX() / W; return p <= 0 ? [x, x] : side > 0 ? [X0 / W, x] : [x, X1 / W]; },
    /** Linha média do rasgo (0..1). */
    lineY: TEAR_Y / H,
    /** Tira solta de vez: tira a sombra para ela poder voar. */
    detach() { detached = true; draw(); },
    reset() { p = 0; side = 1; detached = false; draw(); },
  };
}

/**
 * Gesto de rasgar arrastando para o lado. Não guarda estado de tela: só avisa.
 * - onBegin({ x, dir }): passou do limiar; x = onde o dedo começou (0..1), dir = sentido do arraste (1/-1)
 * - onProgress(p): 0..1 conforme o arraste · onRelease() · onTap() · onCancel()
 * - onHover(x, y) / onLeave(): inclinação do pacote parado (x, y em -0.5..0.5)
 */
export function bindTearGesture(el, area, { canStart, onBegin, onProgress, onRelease, onTap, onHover, onLeave, onCancel, onDown } = {}) {
  let drag = null;
  el.addEventListener('pointerdown', e => {
    if (!canStart()) return;
    onDown?.();
    const r = area.getBoundingClientRect();
    drag = { x: e.clientX, y: e.clientY, fx: (e.clientX - r.left) / r.width, moved: false };
    try { el.setPointerCapture?.(e.pointerId); } catch {}
  });
  el.addEventListener('pointermove', e => {
    const r = area.getBoundingClientRect();
    if (drag) {
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.hypot(dx, e.clientY - drag.y) > 8) { drag.moved = true; onBegin?.({ x: drag.fx, dir: Math.sign(dx) || 1 }); }
      if (drag.moved) onProgress?.(Math.abs(dx) / (r.width * .7));
    } else if (canStart()) onHover?.((e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5);
  });
  el.addEventListener('pointerup', () => {
    if (!drag) return;
    const { moved } = drag; drag = null;
    moved ? onRelease?.() : onTap?.();
  });
  el.addEventListener('pointercancel', () => { if (!drag) return; const { moved } = drag; drag = null; if (moved) onCancel?.(); });
  el.addEventListener('pointerleave', () => { if (!drag) onLeave?.(); });
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap?.(); } });
}
