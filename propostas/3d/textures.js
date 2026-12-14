// Artes (frente e verso) das 5 propostas 3D, desenhadas em Canvas 2D — sem IA.
// Todas usam a mesma silhueta (1024×1536): corpo de x 64→960, serrilhado em cima e embaixo,
// para caber na mesma geometria 3D.

import { PACKS as PIXEL_PACKS, RARITIES, renderPack, renderBack, loadMascot } from '../pixel/kv.js';
import { kvFont, fitKvSize, loadKvFont } from '../../nyzor/fonts/kv-font.js';

// Títulos na fonte oficial do KV (Bungee). Em text(), toda fonte do KV encolhe
// para caber (opts.maxW, ou a largura útil do corpo), nunca quebra nem espreme.
const kv = px => kvFont(px);
const withKv = build => async (...args) => { await loadKvFont(); return build(...args); };

export const TW = 1024, TH = 1536;
export const BODY = { l: 64, r: 960, t: 96, b: 1448 };   // igual ao pixel/kv.js (blocos de 8)
const CRIMP = 96, TOOTH = 48;

let mascotImg;
async function mascot() {
  if (mascotImg) return mascotImg;
  mascotImg = new Image();
  mascotImg.src = new URL('../../nyzor/mascote/rasguinho.svg', import.meta.url).href;
  await mascotImg.decode();
  return mascotImg;
}
// Rasguinho tingido (o SVG é branco; olhos vazados)
function drawMascot(ctx, x, y, size, color = '#FFFFFF') {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.drawImage(mascotImg, 0, 0, size, size);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = color;
  g.fillRect(0, 0, size, size);
  ctx.drawImage(c, x - size / 2, y - size / 2);
}

function canvas() {
  const c = document.createElement('canvas');
  c.width = TW; c.height = TH;
  return c;
}
// silhueta do pacote com serrilhado em zigue-zague
function pouchPath(ctx) {
  const { l, r, t, b } = BODY;
  ctx.beginPath();
  ctx.moveTo(l, t + TOOTH);
  for (let x = l; x < r; x += TOOTH) { ctx.lineTo(x + TOOTH / 2, t); ctx.lineTo(x + TOOTH, t + TOOTH); }
  ctx.lineTo(r, b - TOOTH);
  for (let x = r; x > l; x -= TOOTH) { ctx.lineTo(x - TOOTH / 2, b); ctx.lineTo(x - TOOTH, b - TOOTH); }
  ctx.closePath();
}
function withPouch(ctx, draw) {
  ctx.save(); pouchPath(ctx); ctx.clip(); draw(); ctx.restore();
}
// selos: frisos verticais + vinco
function crimps(ctx, a, b, line) {
  const { l, r, t, b: bot } = BODY;
  for (const y0 of [t, bot - CRIMP]) {
    for (let x = l; x < r; x += 12) {
      ctx.fillStyle = (x / 12) % 2 ? a : b;
      ctx.fillRect(x, y0, 12, CRIMP);
    }
    ctx.fillStyle = line;
    ctx.fillRect(l, y0 === t ? t + CRIMP - 10 : bot - CRIMP + 6, r - l, 4);
  }
}
function text(ctx, str, x, y, font, fill, opts = {}) {
  ctx.save();
  if (font.includes('Bungee')) {
    const maxW = opts.maxW ?? (opts.align === 'left' ? BODY.r - 60 - x : BODY.r - BODY.l - 120);
    const px = parseFloat(font.match(/(\d+(?:\.\d+)?)px/)[1]);
    font = kvFont(fitKvSize(ctx, str, maxW, px, opts.spacing || 0));
  }
  ctx.font = font;
  ctx.textAlign = opts.align || 'center';
  ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${opts.spacing || 0}px`;
  if (opts.rotate) { ctx.translate(x, y); ctx.rotate(opts.rotate); x = 0; y = 0; }
  if (opts.shadow) {
    ctx.fillStyle = opts.shadow;
    for (let d = opts.depth || 12; d > 0; d -= 3) ctx.fillText(str, x, y + d);
  }
  if (opts.glow) { ctx.shadowColor = opts.glow; ctx.shadowBlur = opts.blur || 30; }
  if (opts.stroke) { ctx.lineWidth = opts.strokeW || 6; ctx.strokeStyle = opts.stroke; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y); }
  if (fill) { ctx.fillStyle = fill; ctx.fillText(str, x, y); }
  ctx.restore();
}
// semente estável para posições "aleatórias"
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const cx = TW / 2;

/* ----------------------------------------------------------- 1. Pixel */
async function pixelStyle() {
  const m = await loadMascot(new URL('../../nyzor/mascote/rasguinho.svg', import.meta.url).href, 46);
  const front = canvas();
  renderPack(front, PIXEL_PACKS[0], m);           // Maré — o KV do site
  const back = canvas();
  renderBack(back, PIXEL_PACKS[0], await loadMascot(new URL('../../nyzor/mascote/rasguinho.svg', import.meta.url).href, 20));
  return { front, back };
}

/* ------------------------------------------------------- 2. Holográfico */
async function holoStyle() {
  await mascot();
  const front = canvas(), ctx = front.getContext('2d');
  withPouch(ctx, () => {
    const g = ctx.createLinearGradient(0, 0, TW, TH);
    g.addColorStop(0, '#F4F6FC'); g.addColorStop(.45, '#C9D1E6'); g.addColorStop(1, '#EEF1FA');
    ctx.fillStyle = g; ctx.fillRect(0, 0, TW, TH);
    ctx.strokeStyle = '#FFFFFF99'; ctx.lineWidth = 2;                       // facetas em losango
    for (let k = -TH; k < TW + TH; k += 90) {
      ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k + TH * .6, TH); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k - TH * .6, TH); ctx.stroke();
    }
    const r = rng(7);
    for (let i = 0; i < 40; i++) star4(ctx, BODY.l + r() * 896, BODY.t + 140 + r() * 1150, 6 + r() * 16, '#FFFFFF');
    crimps(ctx, '#E3E8F5', '#AEB8D2', '#FFFFFF');
    text(ctx, 'RASGOU', cx, 370, kv(160), '#2B2E57', { stroke: '#FFFFFF', strokeW: 14 });
    text(ctx, 'ABRA. COLECIONE. TROQUE.', cx, 440, '700 32px Inter', '#3C4070', { spacing: 4 });
    ring(ctx, cx, 790, 250, '#FFFFFF', '#8894C2');
    ctx.save(); ctx.beginPath(); ctx.arc(cx, 790, 228, 0, Math.PI * 2); ctx.clip();
    const d = ctx.createRadialGradient(cx - 80, 700, 20, cx, 790, 240);
    d.addColorStop(0, '#FFFFFF'); d.addColorStop(1, '#8894C2');
    ctx.fillStyle = d; ctx.fillRect(cx - 240, 550, 480, 480); ctx.restore();
    drawMascot(ctx, cx, 800, 300, '#2B2E57');
    text(ctx, 'NOVA', cx, 1240, kv(122), '#2B2E57', { stroke: '#FFFFFF', strokeW: 12, spacing: 6 });
    pill(ctx, cx, 1300, 'ÉPICO', '#2B2E57', '#FFFFFF');
  });
  const back = canvas(), b = back.getContext('2d');
  withPouch(b, () => {
    const g = b.createLinearGradient(TW, 0, 0, TH);
    g.addColorStop(0, '#F4F6FC'); g.addColorStop(.5, '#CDD4E8'); g.addColorStop(1, '#EEF1FA');
    b.fillStyle = g; b.fillRect(0, 0, TW, TH);
    b.strokeStyle = '#FFFFFF80'; b.lineWidth = 2;
    for (let k = -TH; k < TW + TH; k += 90) {
      b.beginPath(); b.moveTo(k, 0); b.lineTo(k + TH * .6, TH); b.stroke();
      b.beginPath(); b.moveTo(k, 0); b.lineTo(k - TH * .6, TH); b.stroke();
    }
    const r = rng(11);
    for (let i = 0; i < 18; i++) star4(b, BODY.l + 30 + r() * 836, BODY.t + 140 + r() * 1150, 5 + r() * 10, '#FFFFFF');
    crimps(b, '#E3E8F5', '#AEB8D2', '#FFFFFF');
    backInfo(b, { line: 'NOVA', kv: 'HOLOGRÁFICO', rarity: 'ÉPICO', ink: '#2B2E57', sub: '#4A5080', accent: '#2B2E57',
      accentInk: '#FFFFFF', panel: '#FFFFFFB8', edge: '#FFFFFF', shadow: '#8894C266', mascot: '#2B2E57', qr: '#2B2E57',
      logo: { stroke: '#FFFFFF', strokeW: 10 }, seg: ['#C4CDE8', '#A6B2D8', '#8894C2', '#2B2E57', '#6B76A8'] });
  });
  return { front, back, metal: true };
}
function star4(ctx, x, y, s, color) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s);
  ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill();
}
function ring(ctx, x, y, r, light, dark) {
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, light); g.addColorStop(1, dark);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
}
function pill(ctx, x, y, label, bg, fg) {
  ctx.save(); ctx.font = '800 34px Inter';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
  const w = ctx.measureText(label).width + 70, h = 60;
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x + 3, y + 2);
  ctx.restore();
}

/* -------------------------------------------------------------- 3. Neon */
async function neonStyle() {
  await mascot();
  const front = canvas(), glow = canvas();
  const ctx = front.getContext('2d'), e = glow.getContext('2d');
  e.fillStyle = '#000'; e.fillRect(0, 0, TW, TH);
  const both = fn => { fn(ctx); fn(e); };
  withPouch(ctx, () => {
    const g = ctx.createLinearGradient(0, BODY.t, 0, BODY.b);
    g.addColorStop(0, '#07051A'); g.addColorStop(.6, '#1A0B3D'); g.addColorStop(1, '#2A0A4A');
    ctx.fillStyle = g; ctx.fillRect(0, 0, TW, TH);
    crimps(ctx, '#1E1446', '#120C2E', '#FF38A4');
  });
  withPouch(e, () => {});
  // sol listrado
  both(c => withPouch(c, () => {
    const sun = c.createLinearGradient(0, 860, 0, 1160);
    sun.addColorStop(0, '#FFD23F'); sun.addColorStop(1, '#FF38A4');
    c.save(); c.beginPath(); c.arc(cx, 1060, 230, Math.PI, 0); c.clip();
    c.fillStyle = sun; c.fillRect(cx - 240, 820, 480, 260);
    c.fillStyle = c === e ? '#000' : '#1A0B3D';
    for (let k = 0; k < 6; k++) c.fillRect(cx - 240, 950 + k * 22, 480, 4 + k * 2.4);
    c.restore();
  }));
  // grade em perspectiva
  both(c => withPouch(c, () => {
    c.strokeStyle = '#2BE4FF'; c.lineWidth = 3;
    const hz = 1060;
    for (let k = -10; k <= 10; k++) { c.beginPath(); c.moveTo(cx + k * 18, hz); c.lineTo(cx + k * 170, BODY.b); c.stroke(); }
    for (let k = 1; k < 9; k++) { const y = hz + (k * k) * 5.6; c.beginPath(); c.moveTo(BODY.l, y); c.lineTo(BODY.r, y); c.stroke(); }
  }));
  // contorno neon do pacote
  both(c => { c.save(); pouchPath(c); c.lineWidth = 6; c.strokeStyle = '#FF38A4'; c.shadowColor = '#FF38A4'; c.shadowBlur = 18; c.stroke(); c.restore(); });
  both(c => {
    text(c, 'RASGOU', cx, 360, kv(158), null, { stroke: '#FF38A4', strokeW: 8, glow: '#FF38A4', blur: 26 });
    text(c, 'RASGOU', cx, 360, kv(158), null, { stroke: '#FFE1F3', strokeW: 2.5 });
    text(c, 'ABRA. COLECIONE. TROQUE.', cx, 440, '700 32px Inter', '#2BE4FF', { spacing: 5, glow: '#2BE4FF', blur: 14 });
    c.save(); c.beginPath(); c.arc(cx, 690, 190, 0, Math.PI * 2); c.lineWidth = 7; c.strokeStyle = '#2BE4FF';
    c.shadowColor = '#2BE4FF'; c.shadowBlur = 24; c.stroke(); c.restore();
    drawMascot(c, cx, 700, 250, '#FFFFFF');
    text(c, 'VETOR', cx, 1250, kv(113), '#FFFFFF', { glow: '#FF38A4', blur: 30, spacing: 8 });
    text(c, 'RARO', cx, 1320, '800 36px Inter', '#FFD23F', { spacing: 10, glow: '#FFD23F', blur: 12 });
  });
  const back = canvas(), backGlow = canvas(), b = back.getContext('2d'), be = backGlow.getContext('2d');
  be.fillStyle = '#000'; be.fillRect(0, 0, TW, TH);
  withPouch(b, () => {
    const g = b.createLinearGradient(0, BODY.t, 0, BODY.b);
    g.addColorStop(0, '#07051A'); g.addColorStop(1, '#1A0B3D');
    b.fillStyle = g; b.fillRect(0, 0, TW, TH);
    b.strokeStyle = '#2BE4FF22'; b.lineWidth = 2;                        // grade de fundo
    for (let x = BODY.l; x < BODY.r; x += 64) { b.beginPath(); b.moveTo(x, 0); b.lineTo(x, TH); b.stroke(); }
    for (let y = BODY.t; y < BODY.b; y += 64) { b.beginPath(); b.moveTo(0, y); b.lineTo(TW, y); b.stroke(); }
    crimps(b, '#1E1446', '#120C2E', '#2BE4FF');
  });
  const neonTheme = { line: 'VETOR', kv: 'NEON', rarity: 'RARO', ink: '#FFFFFF', sub: '#B9F6FF', accent: '#FF38A4',
    accentInk: '#FFFFFF', panel: '#0D0826D9', edge: '#2BE4FF', glow: '#2BE4FF', mascot: '#FFFFFF', qr: '#0D0826',
    logo: { stroke: '#FF38A4', strokeW: 6, glow: '#FF38A4', blur: 22, fill: '#FFE1F3' },
    seg: ['#3A2A7A', '#5233C4', '#FF38A4', '#FFD23F', '#2BE4FF'] };
  for (const c of [b, be]) {
    c.save(); pouchPath(c); c.lineWidth = 6; c.strokeStyle = '#2BE4FF'; c.shadowColor = '#2BE4FF'; c.shadowBlur = 18; c.stroke(); c.restore();
    withPouch(c, () => backInfo(c, neonTheme, c === be));
  }
  return { front, back, emissive: glow, backEmissive: backGlow };
}

/* --------------------------------------------------- 4. Kraft / colagem */
async function kraftStyle() {
  await mascot();
  const front = canvas(), ctx = front.getContext('2d');
  const r = rng(42);
  withPouch(ctx, () => {
    ctx.fillStyle = '#C9A274'; ctx.fillRect(0, 0, TW, TH);
    for (let i = 0; i < 9000; i++) {                       // fibras do papel
      ctx.fillStyle = r() > .5 ? '#B48C5E33' : '#E2C29A33';
      ctx.fillRect(r() * TW, r() * TH, 1 + r() * 3, 1 + r() * 2);
    }
    crimps(ctx, '#B48C5E', '#A07A4E', '#8A6640');
    // fitas adesivas
    tape(ctx, 150, 520, 200, -.5); tape(ctx, 860, 560, 200, .45);
    // papel rasgado com o mascote
    torn(ctx, cx, 760, 600, 520, '#FBF6EC', r);
    drawMascot(ctx, cx + 6, 770, 330, '#1E3FD8');
    // carimbo
    stamp(ctx, 'RASGOU', cx, 360, -.04, '#D2382B', r);
    text(ctx, 'abra. colecione. troque.', cx, 450, 'italic 600 40px Inter', '#3B2A18', { rotate: -.02 });
    // rabiscos de caneta
    doodleStar(ctx, 190, 1030, 46, r); doodleStar(ctx, 820, 1090, 34, r); doodleSwirl(ctx, 800, 300, r);
    // etiqueta da linha
    ctx.save(); ctx.translate(cx, 1230); ctx.rotate(.03);
    ctx.fillStyle = '#1E3FD8'; ctx.fillRect(-250, -100, 500, 150);
    ctx.restore();
    text(ctx, 'FLUXO', cx, 1265, kv(113), '#FFFFFF', { rotate: .03, spacing: 6, maxW: 420 });
    circleStamp(ctx, 830, 1270, 'INCOMUM', '#D2382B');
  });
  const back = canvas(), b = back.getContext('2d');
  withPouch(b, () => {
    const rb = rng(77);
    b.fillStyle = '#C19A6B'; b.fillRect(0, 0, TW, TH);
    for (let i = 0; i < 9000; i++) {
      b.fillStyle = rb() > .5 ? '#B48C5E33' : '#E2C29A33';
      b.fillRect(rb() * TW, rb() * TH, 1 + rb() * 3, 1 + rb() * 2);
    }
    crimps(b, '#B48C5E', '#A07A4E', '#8A6640');
    backInfo(b, { line: 'FLUXO', kv: 'KRAFT', rarity: 'INCOMUM', ink: '#2A1E12', sub: '#5A4430', accent: '#1E3FD8',
      accentInk: '#FFFFFF', panel: '#FBF6EC', edge: null, shadow: '#0000003d', mascot: '#1E3FD8', qr: '#2A1E12',
      paper: true, logoStamp: '#D2382B', seg: ['#E2C29A', '#1E3FD8', '#C9A274', '#B48C5E', '#A07A4E'] });
    tape(b, 160, 448, 170, -.45); tape(b, 868, 840, 170, .5);
    doodleStar(b, 880, 330, 30, rb); doodleSwirl(b, 150, 340, rb);
  });
  return { front, back, matte: true };
}
function tape(ctx, x, y, w, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = '#F3E7C6CC';
  ctx.beginPath(); ctx.moveTo(-w / 2, -28);
  for (let k = -28; k <= 28; k += 8) ctx.lineTo(-w / 2 + (k / 8 % 2 ? 6 : 0), k);
  ctx.lineTo(w / 2, 28);
  for (let k = 28; k >= -28; k -= 8) ctx.lineTo(w / 2 - (k / 8 % 2 ? 6 : 0), k);
  ctx.closePath(); ctx.fill(); ctx.restore();
}
function torn(ctx, x, y, w, h, color, r) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.035);
  ctx.beginPath();
  const pts = [];
  for (let k = 0; k <= 40; k++) pts.push([-w / 2 + w * k / 40, -h / 2 + (r() - .5) * 18]);
  for (let k = 0; k <= 30; k++) pts.push([w / 2 + (r() - .5) * 18, -h / 2 + h * k / 30]);
  for (let k = 40; k >= 0; k--) pts.push([-w / 2 + w * k / 40, h / 2 + (r() - .5) * 18]);
  for (let k = 30; k >= 0; k--) pts.push([-w / 2 + (r() - .5) * 18, -h / 2 + h * k / 30]);
  pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b));
  ctx.closePath();
  ctx.shadowColor = '#0000004d'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  ctx.fillStyle = color; ctx.fill(); ctx.restore();
}
function stamp(ctx, label, x, y, rot, color, r) {
  const c = document.createElement('canvas'); c.width = 900; c.height = 260;
  const g = c.getContext('2d');
  text(g, label, 450, 200, kv(179), color, { maxW: 600 });
  g.globalCompositeOperation = 'destination-out';              // falhas de tinta
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(0,0,0,${.3 + r() * .7})`; g.fillRect(r() * 900, r() * 260, 2 + r() * 5, 2 + r() * 4); }
  ctx.save(); ctx.translate(x, y - 130); ctx.rotate(rot); ctx.drawImage(c, -450, -130); ctx.restore();
}
function circleStamp(ctx, x, y, label, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.25);
  ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = color; ctx.font = '800 26px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 2); ctx.restore();
}
function wobble(ctx, pts, r, color = '#2A1E12', w = 5) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath(); pts.forEach(([a, b], i) => { const j = [(r() - .5) * 4, (r() - .5) * 4]; i ? ctx.lineTo(a + j[0], b + j[1]) : ctx.moveTo(a, b); });
  ctx.stroke(); ctx.restore();
}
function doodleStar(ctx, x, y, s, r) {
  const pts = [];
  for (let k = 0; k <= 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? s * .45 : s; pts.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
  wobble(ctx, pts, r);
}
function doodleSwirl(ctx, x, y, r) {
  const pts = [];
  for (let a = 0; a < 12; a += .2) pts.push([x + Math.cos(a) * a * 4.5, y + Math.sin(a) * a * 4.5]);
  wobble(ctx, pts, r, '#2A1E12', 4);
}

/* ---------------------------------------------------- 5. Cromado + ouro */
async function chromeStyle() {
  await mascot();
  const front = canvas(), height = canvas();
  const ctx = front.getContext('2d'), h = height.getContext('2d');
  h.fillStyle = '#808080'; h.fillRect(0, 0, TW, TH);              // relevo: cinza = plano
  withPouch(ctx, () => {
    const g = ctx.createLinearGradient(0, 0, TW, TH);
    g.addColorStop(0, '#3A3E4A'); g.addColorStop(.5, '#1C1F27'); g.addColorStop(1, '#2E323D');
    ctx.fillStyle = g; ctx.fillRect(0, 0, TW, TH);
    ctx.strokeStyle = '#FFFFFF10'; ctx.lineWidth = 2;                // raios gravados
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 60) {
      ctx.beginPath(); ctx.moveTo(cx, 780); ctx.lineTo(cx + Math.cos(a) * 1400, 780 + Math.sin(a) * 1400); ctx.stroke();
    }
    crimps(ctx, '#4A4F5C', '#2A2E38', '#D9B45A');
  });
  const gold = ctx.createLinearGradient(0, 260, 0, 380);
  gold.addColorStop(0, '#FFF1B8'); gold.addColorStop(.5, '#D9B45A'); gold.addColorStop(1, '#8C6A22');
  const both = (fn) => { fn(ctx, false); fn(h, true); };
  both((c, isH) => {
    text(c, 'RASGOU', cx, 370, kv(160), isH ? '#FFFFFF' : gold);
    text(c, 'ABRA. COLECIONE. TROQUE.', cx, 440, '700 30px Inter', isH ? '#C0C0C0' : '#D9B45A', { spacing: 6 });
    c.save(); c.beginPath(); c.arc(cx, 780, 260, 0, Math.PI * 2); c.lineWidth = 26;
    c.strokeStyle = isH ? '#FFFFFF' : '#D9B45A'; c.stroke();
    c.beginPath(); c.arc(cx, 780, 228, 0, Math.PI * 2); c.lineWidth = 6; c.strokeStyle = isH ? '#202020' : '#8C6A22'; c.stroke(); c.restore();
    drawMascot(c, cx, 790, 320, isH ? '#FFFFFF' : '#E9EDF5');
    text(c, 'NEXO', cx, 1250, kv(122), isH ? '#FFFFFF' : '#E9EDF5', { spacing: 10 });
    text(c, 'MÍTICO', cx, 1320, '800 36px Inter', isH ? '#D0D0D0' : '#D9B45A', { spacing: 12 });
  });
  const back = canvas(), b = back.getContext('2d');
  withPouch(b, () => {
    const g = b.createLinearGradient(TW, 0, 0, TH);
    g.addColorStop(0, '#3A3E4A'); g.addColorStop(.5, '#1C1F27'); g.addColorStop(1, '#2E323D');
    b.fillStyle = g; b.fillRect(0, 0, TW, TH);
    b.strokeStyle = '#FFFFFF0A'; b.lineWidth = 2;                         // escovado horizontal
    for (let y = BODY.t; y < BODY.b; y += 6) { b.beginPath(); b.moveTo(0, y); b.lineTo(TW, y); b.stroke(); }
    crimps(b, '#4A4F5C', '#2A2E38', '#D9B45A');
    backInfo(b, { line: 'NEXO', kv: 'CROMADO', rarity: 'MÍTICO', ink: '#E9EDF5', sub: '#B9BFCC', accent: '#D9B45A',
      accentInk: '#1C1F27', panel: '#14161CCC', edge: '#D9B45A', shadow: '#00000080', mascot: '#E9EDF5', qr: '#14161C',
      logo: { fill: gold }, seg: ['#4A4F5C', '#6A7080', '#8C93A3', '#B9BFCC', '#D9B45A'] });
  });
  return { front, back, metal: true, height };
}

/* ------------------------------------------------- Ícone prata (avulso) */
async function iconStyle() {
  await mascot();
  // O ícone licenciado (carta/icone.webp) fica só no disco local, fora do repositório público.
  // Sem ele, o medalhão usa a arte Rasguinho holo "gelo rachado".
  let img = new Image(), CX = 800, CY = 835, CS = 1420;
  try { img.src = new URL('../carta/icone.webp', import.meta.url).href; await img.decode(); }
  catch {
    img = new Image(); CX = 627; CY = 640; CS = 1180;
    img.src = new URL('../assets-ia/03-cartas-holo/2-cracked-ice.png', import.meta.url).href; await img.decode();
  }
  const front = canvas(), height = canvas();
  const ctx = front.getContext('2d'), h = height.getContext('2d');
  h.fillStyle = '#808080'; h.fillRect(0, 0, TW, TH);
  const silver = (c, y0, y1) => {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#FFFFFF'); g.addColorStop(.45, '#C9CFE0'); g.addColorStop(.55, '#8A92AC'); g.addColorStop(1, '#EEF1F8');
    return g;
  };
  const MY = 800, MR = 330;                                         // medalhão
  withPouch(ctx, () => {
    const g = ctx.createRadialGradient(cx, MY, 60, cx, MY, 1100);
    g.addColorStop(0, '#3A4472'); g.addColorStop(.5, '#161B40'); g.addColorStop(1, '#080B1F');
    ctx.fillStyle = g; ctx.fillRect(0, 0, TW, TH);
    ctx.strokeStyle = '#FFFFFF0E'; ctx.lineWidth = 2;               // raios gravados
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 48) {
      ctx.beginPath(); ctx.moveTo(cx, MY); ctx.lineTo(cx + Math.cos(a) * 1400, MY + Math.sin(a) * 1400); ctx.stroke();
    }
    for (const [r, w, a] of [[430, 2, '30'], [470, 1.5, '1C'], [520, 1, '14']]) {
      ctx.beginPath(); ctx.arc(cx, MY, r, 0, Math.PI * 2); ctx.lineWidth = w; ctx.strokeStyle = '#DDE3F5' + a; ctx.stroke();
    }
    const r = rng(11);
    for (let i = 0; i < 22; i++) {
      const x = BODY.l + 40 + r() * (BODY.r - BODY.l - 80), y = 480 + r() * 820;
      if (Math.hypot(x - cx, y - MY) > MR + 50) star4(ctx, x, y, 5 + r() * 11, '#FFFFFF' + (r() > .5 ? 'CC' : '66'));
    }
    crimps(ctx, '#C9CFDF', '#7D849C', '#FFFFFF');
  });
  // medalhão com o ícone
  const medal = (c, isH) => {
    c.save(); c.beginPath(); c.arc(cx, MY, MR + 26, 0, Math.PI * 2);
    c.fillStyle = isH ? '#FFFFFF' : silver(c, MY - MR, MY + MR); c.fill();
    c.beginPath(); c.arc(cx, MY, MR, 0, Math.PI * 2); c.lineWidth = 8; c.strokeStyle = isH ? '#404040' : '#0A0D24'; c.stroke();
    c.clip();
    const S = CS;                                                   // recorte da imagem em volta do emblema
    if (isH) { c.filter = 'grayscale(1) blur(3px)'; }
    c.drawImage(img, CX - S / 2, CY - S / 2, S, S, cx - MR, MY - MR, MR * 2, MR * 2);
    c.filter = 'none'; c.restore();
  };
  medal(ctx, false); medal(h, true);
  const both = fn => { fn(ctx, false); fn(h, true); };
  both((c, isH) => {
    text(c, 'RASGOU', cx, 360, kv(160), isH ? '#FFFFFF' : silver(c, 230, 360),
      isH ? {} : { stroke: '#0A0D24', strokeW: 18 });
    text(c, 'ABRA. COLECIONE. TROQUE.', cx, 436, '700 30px Inter', isH ? '#C0C0C0' : '#DDE3F5', { spacing: 6 });
    text(c, 'ÍCONE PRATA', cx, 1252, kv(105), isH ? '#FFFFFF' : silver(c, 1160, 1252),
      isH ? {} : { stroke: '#0A0D24', strokeW: 14 });
  });
  text(ctx, 'MÍTICO  ·  1 CARTA FÍSICA', cx, 1326, '800 32px Inter', '#C9D2EE', { spacing: 8 });
  star4(ctx, cx - 300, 1314, 12, '#E6EBF8'); star4(ctx, cx + 300, 1314, 12, '#E6EBF8');

  const back = canvas(), b = back.getContext('2d');
  withPouch(b, () => {
    const g = b.createLinearGradient(TW, 0, 0, TH);
    g.addColorStop(0, '#232A55'); g.addColorStop(.5, '#10143A'); g.addColorStop(1, '#1D2350');
    b.fillStyle = g; b.fillRect(0, 0, TW, TH);
    b.strokeStyle = '#FFFFFF08'; b.lineWidth = 2;
    for (let y = BODY.t; y < BODY.b; y += 6) { b.beginPath(); b.moveTo(0, y); b.lineTo(TW, y); b.stroke(); }
    crimps(b, '#C9CFDF', '#7D849C', '#FFFFFF');
    backInfo(b, { line: 'PRATA', kv: 'ÍCONE', rarity: 'MÍTICO', ink: '#EEF1F8', sub: '#B8C2E2', accent: '#DDE3F5',
      accentInk: '#10143A', panel: '#0A0D24CC', edge: '#C9CFE0', shadow: '#00000080', mascot: '#EEF1F8', qr: '#10143A',
      logo: { fill: silver(b, 270, 362), stroke: '#0A0D24', strokeW: 12 }, seg: ['#4A5070', '#6A7194', '#8C94B6', '#B9C1DC', '#EEF1F8'] });
  });
  return { front, back, metal: true, height };
}
export const ICON_STYLE = { id: 'icon', name: 'Ícone prata', line: 'PRATA · Mítico', build: withKv(iconStyle), vfx: 'stars', glow: '#C9D6FF',
  colors: ['#FFFFFF', '#DDE3F5', '#AFC2FF'],
  desc: 'Prata espelhada com o ícone num medalhão em alto-relevo, raios gravados e estrelas prateadas no hover.' };

export const STYLES = [
  { id: 'pixel',  name: 'Pixel',        line: 'ECO · Comum',     build: withKv(pixelStyle),  vfx: 'pixels', glow: '#5AA6FF',
    desc: 'O KV do site em 3D: céu pontilhado, ondas em degrau e o Rasguinho em pixel, com laminado brilhante. No hover, blocos quadrados sobem mais rápido.' },
  { id: 'holo',   name: 'Holográfico',  line: 'NOVA · Épico',     build: withKv(holoStyle),   vfx: 'stars',  glow: '#FF9EE8',
    desc: 'Foil prata iridescente de verdade: o arco-íris muda com o ângulo e segue o mouse. Estrelas de quatro pontas piscam ao redor.' },
  { id: 'neon',   name: 'Neon',         line: 'VETOR · Raro',     build: withKv(neonStyle),   vfx: 'orbits', glow: '#FF38A4',
    desc: 'Synthwave: sol listrado, grade em perspectiva e letreiro em neon que acende mais forte no hover, com anéis de luz orbitando.' },
  { id: 'kraft',  name: 'Kraft colagem', line: 'FLUXO · Incomum', build: withKv(kraftStyle),  vfx: 'confetti', glow: '#FFD9A0',
    desc: 'O mais "feito à mão": papel kraft, carimbo com falhas de tinta, fita adesiva, recorte rasgado e rabiscos de caneta. Confete no hover.' },
  { id: 'chrome', name: 'Cromado + ouro', line: 'NEXO · Mítico',  build: withKv(chromeStyle), vfx: 'embers', glow: '#D9B45A',
    desc: 'Grafite espelhado com logo e medalhão em ouro em alto-relevo, raios gravados e brasas douradas subindo em espiral.' },
];

/* ------------------------------------------------------------- verso */
// Diagramação comum dos versos (mesma do verso em pixel): como funciona,
// raridades, Rasguinho, QR, código de barras e lote — cada estilo passa um tema.
const STEPS = [
  ['RASGUE', 'abra pela linha pontilhada, de cima'],
  ['REVELE', '1 carta física de verdade em cada pacote'],
  ['GUARDE OU TROQUE', 'ela vai direto para sua pasta Rasgou'],
];
function box(ctx, x, y, w, h, t, glowOnly) {
  ctx.save();
  if (t.paper) {
    ctx.translate(x + w / 2, y + h / 2); ctx.rotate((rng(Math.round(x + y))() - .5) * .02); ctx.translate(-x - w / 2, -y - h / 2);
  }
  ctx.beginPath(); ctx.roundRect(x, y, w, h, t.paper ? 4 : 28);
  if (!glowOnly) {
    ctx.shadowColor = t.shadow || 'transparent'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.fillStyle = t.panel; ctx.fill();
    ctx.shadowColor = 'transparent';
  }
  if (t.edge) {
    ctx.lineWidth = 4; ctx.strokeStyle = t.edge;
    if (t.glow) { ctx.shadowColor = t.glow; ctx.shadowBlur = 18; }
    ctx.stroke();
  }
  ctx.restore();
}
function tab(ctx, x, y, label, t) {
  ctx.save(); ctx.font = '800 22px Inter';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '5px';
  const w = ctx.measureText(label).width + 56, h = 44;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, t.paper ? 3 : h / 2);
  ctx.fillStyle = t.accent;
  if (t.glow) { ctx.shadowColor = t.accent; ctx.shadowBlur = 16; }
  ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = t.accentInk; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x + 3, y + 2);
  ctx.restore();
}
function qrVec(ctx, x, y, mod, seed, dark) {
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(x - mod, y - mod, mod * 23, mod * 23, mod); ctx.fill();
  const r = rng(seed);
  const finder = (fx, fy, i, j) => {
    const dx = i - fx, dy = j - fy;
    if (dx < -1 || dy < -1 || dx > 7 || dy > 7) return null;
    if (dx === -1 || dy === -1 || dx === 7 || dy === 7) return false;
    const m = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
    return m === 3 || m <= 1;
  };
  ctx.fillStyle = dark;
  for (let j = 0; j < 21; j++) for (let i = 0; i < 21; i++) {
    let on = finder(0, 0, i, j) ?? finder(14, 0, i, j) ?? finder(0, 14, i, j);
    const v = r();
    if (on === null) on = (i === 6 || j === 6) ? (i + j) % 2 === 0 : v > .52;
    if (on) ctx.fillRect(x + i * mod, y + j * mod, mod, mod);
  }
}
function barcodeVec(ctx, x, y, w, h, seed, dark, digits) {
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill();
  const r = rng(seed), n = 59, bw = (w - 40) / n;
  ctx.fillStyle = dark;
  for (let i = 0; i < n; i++) {
    const guard = [0, 2, 28, 30, 56, 58].includes(i);
    if (!guard && ([1, 29, 57].includes(i) || r() < .45)) continue;
    ctx.fillRect(x + 20 + i * bw, y + 12, bw * (guard ? 1 : r() > .5 ? 2 : 1), h - (guard ? 38 : 50));
  }
  text(ctx, digits, x + w / 2, y + h - 8, '700 17px Inter', dark, { spacing: 3 });
}
function backInfo(ctx, t, glowOnly = false) {
  // no mapa de brilho (neon) só entram os contornos e letreiros
  const fill = c => (glowOnly ? null : c);
  const idx = Math.max(0, RARITIES.indexOf(t.rarity));

  // rasgue aqui
  ctx.save(); ctx.setLineDash([18, 12]); ctx.lineWidth = 4; ctx.strokeStyle = glowOnly ? '#000' : t.ink + '99';
  ctx.beginPath(); ctx.moveTo(BODY.l + 24, 214); ctx.lineTo(BODY.r - 24, 214); ctx.stroke(); ctx.restore();
  if (!glowOnly) text(ctx, 'RASGUE AQUI', cx, 256, '700 22px Inter', t.sub, { spacing: 6 });

  // logo + linha
  if (t.logoStamp) { ctx.save(); ctx.translate(cx, 336); ctx.scale(.6, .6); stamp(ctx, 'RASGOU', 0, 130, -.03, t.logoStamp, rng(5)); ctx.restore(); }
  else {
    const L = t.logo || {};
    text(ctx, 'RASGOU', cx, 362, kv(105), glowOnly && !L.glow ? null : (L.fill || t.ink), { stroke: L.stroke, strokeW: L.strokeW, glow: L.glow, blur: L.blur });
  }
  text(ctx, `LINHA ${t.line} · KV ${t.kv}`, cx, 420, '800 24px Inter', fill(t.sub), { spacing: 5 });

  // como funciona
  box(ctx, 112, 466, 800, 330, t, glowOnly);
  tab(ctx, cx, 466, 'COMO FUNCIONA', t);
  STEPS.forEach(([title, sub], i) => {
    const y = 548 + i * 92;
    ctx.save(); ctx.beginPath(); ctx.arc(194, y + 4, 30, 0, Math.PI * 2); ctx.fillStyle = t.accent;
    if (t.glow) { ctx.shadowColor = t.accent; ctx.shadowBlur = 14; }
    ctx.fill(); ctx.restore();
    text(ctx, String(i + 1), 194, y + 21, kv(43), t.accentInk);
    text(ctx, title, 250, y + 4, kv(36), fill(t.ink), { align: 'left' });
    text(ctx, sub, 250, y + 38, '600 23px Inter', fill(t.sub), { align: 'left' });
  });

  // raridades
  box(ctx, 112, 838, 800, 190, t, glowOnly);
  tab(ctx, cx, 838, 'RARIDADES', t);
  const sw = 136, gap = 14, x0 = cx - (sw * 5 + gap * 4) / 2;
  RARITIES.forEach((r, i) => {
    const x = x0 + i * (sw + gap), on = i === idx;
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, 918, sw, on ? 46 : 36, t.paper ? 2 : 10);
    if (on) { ctx.translate(0, -5); }
    ctx.globalAlpha = on ? 1 : .55; ctx.fillStyle = t.seg[i];
    if (on && t.glow) { ctx.shadowColor = t.seg[i]; ctx.shadowBlur = 22; }
    if (!glowOnly || on) ctx.fill();
    if (on) { ctx.lineWidth = 4; ctx.strokeStyle = t.ink; ctx.stroke(); }
    ctx.restore();
    if (on) {                                                        // seta
      ctx.fillStyle = t.ink; ctx.beginPath();
      ctx.moveTo(x + sw / 2 - 14, 884); ctx.lineTo(x + sw / 2 + 14, 884); ctx.lineTo(x + sw / 2, 902); ctx.fill();
    }
    text(ctx, r, x + sw / 2, 1000, '800 17px Inter', fill(on ? t.ink : t.sub), { spacing: 2 });
  });

  if (glowOnly) return;
  // Rasguinho + balão
  drawMascot(ctx, 188, 1130, 130, t.mascot);
  ctx.save(); ctx.beginPath(); ctx.roundRect(290, 1074, 380, 112, t.paper ? 4 : 56);
  ctx.fillStyle = t.accent; ctx.fill();
  ctx.beginPath(); ctx.moveTo(316, 1112); ctx.lineTo(258, 1136); ctx.lineTo(316, 1150); ctx.closePath(); ctx.fill(); ctx.restore();
  text(ctx, 'BOA SORTE', 480, 1126, kv(38), t.accentInk, { spacing: 1, maxW: 330 });
  text(ctx, 'no rasgo!', 480, 1162, '700 24px Inter', t.accentInk);

  // QR + código de barras + lote
  qrVec(ctx, 750, 1062, 7, 3 + idx * 7, t.qr);
  text(ctx, 'rasgou.com', 822, 1262, '700 20px Inter', t.ink, { spacing: 1 });
  barcodeVec(ctx, 120, 1222, 300, 112, 9 + idx, '#111', `7 89${idx}526 ${String(1000 + idx * 137).slice(0, 4)}0 ${idx}`);
  text(ctx, 'CONTÉM 1 CARTA FÍSICA', 590, 1258, '800 18px Inter', t.ink, { spacing: 1 });
  text(ctx, `LOTE ${t.line}-0${idx + 1}-26`, 590, 1290, '700 18px Inter', t.sub, { spacing: 1 });
  text(ctx, 'EMBALAGEM CONCEITO', 590, 1322, '700 18px Inter', t.sub, { spacing: 1 });
}
