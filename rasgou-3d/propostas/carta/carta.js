// Carta colecionável Rasgou: frente com o ícone em prata e verso padrão.
// Tudo desenhado em canvas (1000×1400, proporção 5:7) para poder exportar PNG.
// Títulos na fonte oficial do KV (Bungee, nyzor/fonts/kv-font.js); a frase
// "ABRA. COLECIONE. TROQUE." e o texto miúdo ficam em Inter.

import { kvFont, fitKvSize } from '../../nyzor/fonts/kv-font.js';
export { loadKvFont } from '../../nyzor/fonts/kv-font.js';

export const W = 1000, H = 1400;

// Artes disponíveis para a janela da carta. O padrão é o Rasguinho em gelo rachado
// (aprovado pelo usuário). O ícone licenciado continua no disco só como mockup interno:
// para reativar numa página de teste, use  Object.assign(CARD, ART_ICONE)  antes de desenhar.
export const ART_GELO = {
  art: new URL('../assets-ia/03-cartas-holo/2-cracked-ice.png', import.meta.url).href,   // 1254×1254
  // Recorte: centro e largura, em pixels da arte original. Largura inteira; o mascote
  // (y 136→1108) fica centralizado e a borda serrilhada não é cortada.
  crop: { cx: 627, cy: 622, size: 1254 },
};
export const ART_ICONE = {          // NÃO usar em material público (marca licenciada)
  art: new URL('./icone.webp', import.meta.url).href,                                   // 1600×1600
  crop: { cx: 800, cy: 790, size: 1360 },
};

export const CARD = {
  name: 'RASGUINHO',
  title: 'Rasguinho',
  price: 'R$ 49,90',   // valor provisório
  line: 'LINHA HOLO',
  finish: 'GELO RACHADO',
  rarity: 'MÍTICO',
  number: '001/100',
  tagline: 'ABRA. COLECIONE. TROQUE.',
  desc: 'Carta física da coleção Rasgou. Acabamento holográfico gelo rachado.',
  ...ART_GELO,
};

export function loadImage(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

// O recorte segue a imagem que chegou: quem passar a arte antiga (ícone) continua
// vendo ela enquadrada certo, mesmo com outro CARD.crop.
function cropFor(img, c) {
  const src = img?.currentSrc || img?.src || '';
  for (const a of [ART_GELO, ART_ICONE]) if (src && src === a.art) return a.crop;
  return c.crop;
}

/** Carrega a arte da carta (CARD.art por padrão). */
export function loadCardArt(c = CARD) { return loadImage(c.art); }

const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

function chrome(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  [[0, '#F7F9FF'], [.18, '#A7AFC8'], [.34, '#FFFFFF'], [.52, '#606887'], [.7, '#E3E8F4'], [.86, '#8C94B0'], [1, '#F2F5FC']]
    .forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

function text(ctx, s, x, y, font, fill, { align = 'center', spacing = 0, stroke, strokeW = 0, shadow } = {}) {
  ctx.save();
  ctx.font = font; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) ctx.letterSpacing = spacing + 'px';
  if (shadow) { ctx.shadowColor = shadow; ctx.shadowOffsetY = 4; ctx.shadowBlur = 0; }
  if (stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = strokeW; ctx.strokeStyle = stroke; ctx.strokeText(s, x, y); ctx.shadowColor = 'transparent'; }
  if (fill) { ctx.fillStyle = fill; ctx.fillText(s, x, y); }
  ctx.restore();
}

function star4(ctx, x, y, s, color) {
  ctx.save(); ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s);
  ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill(); ctx.restore();
}

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// Moldura cromada comum aos dois lados.
function frame(ctx) {
  ctx.clearRect(0, 0, W, H);
  rr(ctx, 0, 0, W, H, 46); ctx.fillStyle = chrome(ctx, 0, 0, W, H); ctx.fill();
  rr(ctx, 10, 10, W - 20, H - 20, 38); ctx.lineWidth = 2; ctx.strokeStyle = '#FFFFFFAA'; ctx.stroke();
  rr(ctx, 26, 26, W - 52, H - 52, 30); ctx.fillStyle = '#0B0F2A'; ctx.fill();
  ctx.save(); rr(ctx, 26, 26, W - 52, H - 52, 30); ctx.clip();
  const bg = ctx.createRadialGradient(W / 2, 520, 40, W / 2, 620, 900);
  bg.addColorStop(0, '#3A4472'); bg.addColorStop(.45, '#1A2049'); bg.addColorStop(1, '#090C22');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function wordmark(ctx, x, y, size, align = 'center') {
  ctx.save(); ctx.font = kvFont(size); ctx.textAlign = align;
  const w = ctx.measureText('RASGOU').width, x0 = align === 'left' ? x : x - w / 2;
  text(ctx, 'RASGOU', x, y + size * .08, kvFont(size), '#05071A', { align });
  text(ctx, 'RASGOU', x, y, kvFont(size), chrome(ctx, x0, y - size, x0 + w, y), { align, stroke: '#05071A', strokeW: size * .12 });
  ctx.restore();
}

export function renderFront(canvas, img, c = CARD) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  frame(ctx);

  // Cabeçalho: nome + raridade
  const label = c.rarity; ctx.font = '800 26px Inter';
  const pw = ctx.measureText(label).width + 84, px = W - 70 - pw;
  // Nome encolhe para caber antes do selo de raridade (nunca quebra).
  text(ctx, c.name, 70, 128, kvFont(fitKvSize(ctx, c.name, px - 70 - 28, 58)), '#FFFFFF', { align: 'left', shadow: '#05071A' });
  rr(ctx, px, 78, pw, 56, 28); ctx.fillStyle = chrome(ctx, px, 78, px + pw, 134); ctx.fill();
  rr(ctx, px, 78, pw, 56, 28); ctx.lineWidth = 3; ctx.strokeStyle = '#05071A'; ctx.stroke();
  star4(ctx, px + 32, 106, 14, '#141A44');
  text(ctx, label, px + 54, 116, '800 26px Inter', '#141A44', { align: 'left', spacing: 2 });

  // Janela da arte
  const ax = 62, ay = 166, aw = W - 124, ah = 760;
  rr(ctx, ax - 8, ay - 8, aw + 16, ah + 16, 30); ctx.fillStyle = chrome(ctx, ax, ay + ah, ax + aw, ay); ctx.fill();
  ctx.save(); rr(ctx, ax, ay, aw, ah, 24); ctx.clip();
  const { cx, cy, size } = cropFor(img, c), sh = size * ah / aw;
  ctx.drawImage(img, cx - size / 2, cy - sh / 2, size, sh, ax, ay, aw, ah);
  const vg = ctx.createRadialGradient(W / 2, ay + ah / 2, ah * .35, W / 2, ay + ah / 2, ah * .78);
  vg.addColorStop(0, '#0000'); vg.addColorStop(1, '#05071A99');
  ctx.fillStyle = vg; ctx.fillRect(ax, ay, aw, ah);
  const r = rng(7);
  for (let i = 0; i < 14; i++) star4(ctx, ax + 30 + r() * (aw - 60), ay + 30 + r() * (ah - 60), 4 + r() * 9, '#FFFFFFB0');
  ctx.restore();
  rr(ctx, ax, ay, aw, ah, 24); ctx.lineWidth = 3; ctx.strokeStyle = '#05071A'; ctx.stroke();

  // Faixa de edição
  const by = ay + ah + 26;
  rr(ctx, 62, by, W - 124, 52, 14); ctx.fillStyle = '#FFFFFF14'; ctx.fill();
  text(ctx, `Nº ${c.number}  ·  ${c.line}  ·  ACABAMENTO ${c.finish || 'PRATA'}`, W / 2, by + 35, '700 22px Inter', '#C9D2EE', { spacing: 3 });

  // Caixa de texto
  const ty = by + 76;
  rr(ctx, 62, ty, W - 124, 196, 22); ctx.fillStyle = '#05071A88'; ctx.fill();
  rr(ctx, 62, ty, W - 124, 196, 22); ctx.lineWidth = 2; ctx.strokeStyle = '#FFFFFF2E'; ctx.stroke();
  text(ctx, c.tagline, W / 2, ty + 72, '800 38px Inter', chrome(ctx, 200, ty + 30, 800, ty + 80), { spacing: 5 });
  ctx.save(); ctx.strokeStyle = '#FFFFFF33'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(180, ty + 104); ctx.lineTo(W - 180, ty + 104); ctx.stroke(); ctx.restore();
  star4(ctx, W / 2, ty + 104, 10, '#E6EBF8');
  wrap(ctx, c.desc, W / 2, ty + 148, W - 220, 34, '500 25px Inter', '#B8C2E2');

  // Rodapé
  const fy = H - 62;
  wordmark(ctx, 70, fy, 40, 'left');
  text(ctx, '© RASGOU 2026 · CONCEITO', W / 2 + 20, fy - 4, '600 18px Inter', '#8A95BE', { spacing: 2 });
  text(ctx, c.number, W - 70, fy - 2, '800 26px Inter', '#E6EBF8', { align: 'right', spacing: 2 });
  return canvas;
}

function wrap(ctx, s, x, y, maxW, lh, font, fill) {
  ctx.font = font; const words = s.split(' '); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  lines.push(cur);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lh, font, fill));
}

// Janela da arte (mesma do renderFront).
const ART_BOX = { x: 62, y: 166, w: W - 124, h: 760 };

/**
 * Máscara do brilho holográfico da frente (W×H, só alfa): foil forte (255),
 * mascote prateado fraco (70), contorno e olhos escuros sem brilho (0), resto 0.
 * Calculada da própria arte: foil = pixels saturados; mascote = cinza claro.
 */
export function renderHoloMask(canvas, img, c = CARD) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const { x: ax, y: ay, w: aw, h: ah } = ART_BOX;
  const { cx, cy, size } = cropFor(img, c), sh = size * ah / aw;
  ctx.drawImage(img, cx - size / 2, cy - sh / 2, size, sh, ax, ay, aw, ah);
  const data = ctx.getImageData(ax, ay, aw, ah), px = data.data;
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i], g = px[i + 1], b = px[i + 2];
    const max = Math.max(r, g, b), min = Math.min(r, g, b), sat = max ? (max - min) / max : 0;
    // escuros (contorno e olhos azul-marinho) ficam sem brilho, mesmo sendo saturados
    const a = max < 125 ? 0 : sat > .16 ? 255 : max > 150 ? 70 : 0;
    px[i] = px[i + 1] = px[i + 2] = 255; px[i + 3] = a;
  }
  ctx.clearRect(0, 0, W, H);
  ctx.putImageData(data, ax, ay);
  // recorta nos cantos arredondados da janela
  ctx.globalCompositeOperation = 'destination-in';
  rr(ctx, ax, ay, aw, ah, 24); ctx.fillStyle = '#000'; ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  return canvas;
}

export function renderBack(canvas, mascot) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  frame(ctx);
  ctx.save(); rr(ctx, 26, 26, W - 52, H - 52, 30); ctx.clip();

  // Padrão diagonal de estrelas
  for (let y = 60, row = 0; y < H; y += 86, row++)
    for (let x = (row % 2) * 60 + 40; x < W; x += 120) star4(ctx, x, y, 9, '#FFFFFF12');

  // Anéis concêntricos
  const cx = W / 2, cy = 640;
  for (const [r, w, a] of [[430, 2, '22'], [380, 10, '30'], [330, 3, '55'], [250, 2, '2A']]) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.lineWidth = w; ctx.strokeStyle = '#DDE3F5' + a; ctx.stroke();
  }
  // Raios
  ctx.save(); ctx.translate(cx, cy);
  for (let i = 0; i < 24; i++) { ctx.rotate(Math.PI / 12); ctx.fillStyle = i % 2 ? '#FFFFFF08' : '#FFFFFF03'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -700); ctx.lineTo(40, -700); ctx.fill(); }
  ctx.restore();

  // Medalhão com o mascote
  ctx.beginPath(); ctx.arc(cx, cy, 300, 0, Math.PI * 2); ctx.fillStyle = chrome(ctx, cx - 300, cy - 300, cx + 300, cy + 300); ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, 282, 0, Math.PI * 2);
  const inner = ctx.createRadialGradient(cx, cy - 80, 20, cx, cy, 282);
  inner.addColorStop(0, '#46507F'); inner.addColorStop(1, '#0D1130'); ctx.fillStyle = inner; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#05071A'; ctx.stroke();
  if (mascot) {
    const s = 330, ratio = mascot.naturalHeight / mascot.naturalWidth || 1;
    ctx.save(); ctx.shadowColor = '#05071A'; ctx.shadowOffsetY = 12;
    ctx.drawImage(mascot, cx - s / 2, cy - s * ratio / 2 + 10, s, s * ratio); ctx.restore();
  }
  ctx.restore();

  wordmark(ctx, cx, 1110, 150);
  text(ctx, 'CARTA FÍSICA ORIGINAL', cx, 1186, '800 28px Inter', '#C9D2EE', { spacing: 8 });
  star4(ctx, cx - 290, 1176, 9, '#C9D2EE'); star4(ctx, cx + 290, 1176, 9, '#C9D2EE');
  text(ctx, 'rasgou.com', cx, 1300, '700 26px Inter', '#8A95BE', { spacing: 3 });
  // Cantos
  for (const [x, y] of [[90, 90], [W - 90, 90], [90, H - 90], [W - 90, H - 90]]) star4(ctx, x, y, 18, '#E6EBF8');
  return canvas;
}
