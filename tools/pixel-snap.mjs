#!/usr/bin/env node
// Rasgou — "pixel-snap": limpa uma pixel art gerada por IA.
//   1. descobre sozinho o tamanho do "pixel" da imagem (ou use --celula / --grade);
//   2. lê cada célula pelo voto da maioria (ignora a borda borrada da célula);
//   3. reduz às cores de uma paleta do propostas/pixel/kv.js (só lê o arquivo);
//   4. se o fundo for chapado, transforma em transparente (--fundo auto|transparente|manter);
//   5. salva em tamanho de grade (-1x) e ampliado sem suavizar (--escala, padrão 8).
// Node 18+, sem dependências (lê/escreve PNG com node:zlib). Só aceita PNG 8 bits sem entrelaçamento.
//
// Uso:
//   node tools/pixel-snap.mjs entrada.png [--paleta auto|01-mare|05-tempestade|...|"#hex,#hex"]
//        [--celula 39.2 | --grade 32] [--fundo auto] [--escala 8] [--saida propostas/assets-ia/lote/nome.png]
//   Saídas: <nome>-snap.png (ampliada) e <nome>-snap-1x.png (1 pixel por célula), dentro de propostas/assets-ia/.

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { dirname, join, resolve, relative, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BASE_OUT = join(ROOT, 'propostas', 'assets-ia');
const KV = join(ROOT, 'propostas', 'pixel', 'kv.js');
const fail = m => { console.error(`\n✖ ${m}\n`); process.exit(1); };

// ---------- PNG ----------
function decodePNG(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) fail('A entrada não é PNG.');
  let p = 8, w, h, depth, type, inter, plte = null, trns = null; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), t = buf.toString('latin1', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; type = d[9]; inter = d[12]; }
    else if (t === 'PLTE') plte = d; else if (t === 'tRNS') trns = d;
    else if (t === 'IDAT') idat.push(d); else if (t === 'IEND') break;
    p += 12 + len;
  }
  if (depth !== 8) fail(`PNG com ${depth} bits por canal não é suportado (só 8).`);
  if (inter) fail('PNG entrelaçado não é suportado.');
  const bpp = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type];
  if (!bpp) fail(`Tipo de cor PNG ${type} não suportado.`);
  const raw = inflateSync(Buffer.concat(idat)), stride = w * bpp;
  const px = Buffer.alloc(stride * h), out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, row = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[row + x - bpp] : 0, b = y ? px[row - stride + x] : 0, c = x >= bpp && y ? px[row - stride + x - bpp] : 0;
      let v = raw[src + x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[row + x] = v & 255;
    }
  }
  for (let i = 0; i < w * h; i++) {
    const s = i * bpp, o = i * 4;
    if (type === 6) { out[o] = px[s]; out[o + 1] = px[s + 1]; out[o + 2] = px[s + 2]; out[o + 3] = px[s + 3]; }
    else if (type === 2) { out[o] = px[s]; out[o + 1] = px[s + 1]; out[o + 2] = px[s + 2]; out[o + 3] = 255; }
    else if (type === 0) { out[o] = out[o + 1] = out[o + 2] = px[s]; out[o + 3] = 255; }
    else if (type === 4) { out[o] = out[o + 1] = out[o + 2] = px[s]; out[o + 3] = px[s + 1]; }
    else { const k = px[s]; out[o] = plte[k * 3]; out[o + 1] = plte[k * 3 + 1]; out[o + 2] = plte[k * 3 + 2]; out[o + 3] = trns && k < trns.length ? trns[k] : 255; }
  }
  return { w, h, data: out };
}

const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = b => { let c = -1; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function chunk(t, d) {
  const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t, 'latin1'), d]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([l, td, c]);
}
function encodePNG(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// ---------- paletas do kv.js ----------
const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function kvPalettes() {
  const src = readFileSync(KV, 'utf8'), out = {};
  const re = /id:\s*'([^']+)'[\s\S]*?ramp:\s*\[([^\]]+)\][\s\S]*?accent:\s*'(#[0-9A-Fa-f]{6})',\s*ink:\s*'(#[0-9A-Fa-f]{6})',\s*shadow:\s*'(#[0-9A-Fa-f]{6})'/g;
  for (const m of src.matchAll(re)) {
    const cols = [...m[2].matchAll(/#[0-9A-Fa-f]{6}/g)].map(x => x[0]).concat(m[3], m[4], m[5], '#FFFFFF');
    out[m[1]] = [...new Set(cols.map(c => c.toUpperCase()))];
  }
  if (!Object.keys(out).length) fail('Não encontrei paletas em propostas/pixel/kv.js.');
  return out;
}
// distância "redmean": barata e próxima da percepção
function dist(r, g, b, p) {
  const rm = (r + p[0]) / 2, dr = r - p[0], dg = g - p[1], db = b - p[2];
  return (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db;
}
function nearest(r, g, b, pal) { let bi = 0, bd = Infinity; for (let i = 0; i < pal.length; i++) { const d = dist(r, g, b, pal[i]); if (d < bd) { bd = d; bi = i; } } return [bi, bd]; }

// ---------- detecção da grade ----------
function edgeProfile(img, axis) {
  const { w, h, data } = img, n = axis === 'x' ? w : h, E = new Float64Array(n);
  for (let i = 1; i < n; i++) {
    let s = 0;
    const m = axis === 'x' ? h : w;
    for (let j = 0; j < m; j += 2) {
      const a = axis === 'x' ? (j * w + i) * 4 : (i * w + j) * 4, b = axis === 'x' ? a - 4 : a - w * 4;
      const d = Math.abs(data[a] - data[b]) + Math.abs(data[a + 1] - data[b + 1]) + Math.abs(data[a + 2] - data[b + 2]) + Math.abs(data[a + 3] - data[b + 3]);
      if (d > 40) s += d; // ignora ruído de compressão
    }
    E[i] = s;
  }
  return E;
}
function detectPeriod(E, minP, maxP) {
  const tot = E.reduce((a, b) => a + b, 0) || 1, res = [];
  for (let p = minP; p <= maxP; p += 0.01) {
    let re = 0, im = 0;
    for (let x = 1; x < E.length; x++) if (E[x]) { const t = 2 * Math.PI * x / p; re += E[x] * Math.cos(t); im += E[x] * Math.sin(t); }
    res.push({ p, s: Math.hypot(re, im) / tot, ph: Math.atan2(im, re) });
  }
  const best = Math.max(...res.map(r => r.s));
  // submúltiplos do período verdadeiro pontuam igual; o maior período forte é o certo
  const cand = res.filter(r => r.s >= best * 0.85).sort((a, b) => b.p - a.p)[0];
  let off = (cand.ph / (2 * Math.PI)) * cand.p; off = ((off % cand.p) + cand.p) % cand.p;
  return { p: +cand.p.toFixed(3), off, score: cand.s };
}

// ---------- principal ----------
function main() {
  const argv = process.argv.slice(2); const a = {}; let input;
  for (let i = 0; i < argv.length; i++) { if (argv[i].startsWith('--')) a[argv[i].slice(2)] = argv[++i]; else input = argv[i]; }
  if (!input) fail('Uso: node tools/pixel-snap.mjs entrada.png [--paleta auto] [--fundo auto] [--escala 8] [--saida ...]');
  const img = decodePNG(readFileSync(resolve(input)));
  const escala = Math.max(1, Math.min(32, Number(a.escala || 8)));

  // 1. grade
  let px, py;
  if (a.celula || a.grade) {
    const c = a.celula ? Number(a.celula) : img.w / Number(a.grade);
    const ex = detectPeriod(edgeProfile(img, 'x'), c, c), ey = detectPeriod(edgeProfile(img, 'y'), c, c);
    px = { p: c, off: ex.off }; py = { p: c, off: ey.off };
  } else {
    const maxP = Math.min(img.w, img.h) / 8;
    px = detectPeriod(edgeProfile(img, 'x'), 3, maxP); py = detectPeriod(edgeProfile(img, 'y'), 3, maxP);
    if (Math.abs(px.p - py.p) / px.p < 0.03) { const m = (px.p + py.p) / 2; px.p = py.p = m; }
    else console.warn(`! Células diferentes em x (${px.p}) e y (${py.p}); usando cada uma no seu eixo.`);
  }
  const cols = Math.floor((img.w - px.off) / px.p), rows = Math.floor((img.h - py.off) / py.p);
  // inclui a célula parcial do começo se ela tiver mais da metade
  const sx = px.off > px.p / 2 ? px.off - px.p : px.off, sy = py.off > py.p / 2 ? py.off - py.p : py.off;
  const C = cols + (sx < px.off ? 1 : 0), R = rows + (sy < py.off ? 1 : 0);

  // 2. paleta
  const pals = kvPalettes(); let palName = a.paleta || 'auto', palHex;
  if (palName.startsWith('#')) palHex = palName.split(',').map(s => s.trim().toUpperCase());
  else if (palName !== 'auto') { palHex = pals[palName]; if (!palHex) fail(`Paleta "${palName}" não existe. Opções: auto, ${Object.keys(pals).join(', ')}`); }

  // amostra o miolo (50% central) de cada célula
  const cells = [];
  for (let cy = 0; cy < R; cy++) for (let cx = 0; cx < C; cx++) {
    const x0 = sx + cx * px.p, y0 = sy + cy * py.p, s = [];
    for (let y = Math.ceil(y0 + py.p * .25); y < y0 + py.p * .75; y++) for (let x = Math.ceil(x0 + px.p * .25); x < x0 + px.p * .75; x++) {
      if (x < 0 || y < 0 || x >= img.w || y >= img.h) continue;
      const o = (y * img.w + x) * 4; s.push([img.data[o], img.data[o + 1], img.data[o + 2], img.data[o + 3]]);
    }
    cells.push(s);
  }
  if (!palHex) { // escolhe a paleta do kv.js com menor erro
    let best = Infinity;
    for (const [k, hx] of Object.entries(pals)) {
      const pr = hx.map(hex2rgb); let err = 0;
      for (const s of cells) for (let i = 0; i < s.length; i += 7) err += nearest(s[i][0], s[i][1], s[i][2], pr)[1];
      if (err < best) { best = err; palName = k; palHex = hx; }
    }
  }
  const pal = palHex.map(hex2rgb);

  // voto da maioria por célula
  const idx = new Int16Array(C * R).fill(-1), used = new Set();
  cells.forEach((s, i) => {
    const votes = new Map(); let opaque = 0;
    for (const [r, g, b, al] of s) { if (al < 128) continue; opaque++; const k = nearest(r, g, b, pal)[0]; votes.set(k, (votes.get(k) || 0) + 1); }
    if (opaque * 2 < s.length || !votes.size) return;
    idx[i] = [...votes].sort((x, y) => y[1] - x[1])[0][0]; used.add(idx[i]);
  });

  // 3. fundo
  const fundo = a.fundo || 'auto'; let bgNote = 'mantido';
  if (fundo !== 'manter') {
    const border = [];
    for (let x = 0; x < C; x++) border.push(idx[x], idx[(R - 1) * C + x]);
    for (let y = 0; y < R; y++) border.push(idx[y * C], idx[y * C + C - 1]);
    const cnt = new Map(); border.forEach(k => cnt.set(k, (cnt.get(k) || 0) + 1));
    const [bg, n] = [...cnt].sort((x, y) => y[1] - x[1])[0];
    if (bg >= 0 && (fundo === 'transparente' || n / border.length >= 0.9)) {
      // preenche a partir das bordas só pelas células da cor de fundo (não fura o desenho)
      const st = []; for (let x = 0; x < C; x++) st.push(x, (R - 1) * C + x); for (let y = 0; y < R; y++) st.push(y * C, y * C + C - 1);
      let removed = 0;
      while (st.length) { const i = st.pop(); if (idx[i] !== bg) continue; idx[i] = -1; removed++; const x = i % C, y = (i / C) | 0;
        if (x > 0) st.push(i - 1); if (x < C - 1) st.push(i + 1); if (y > 0) st.push(i - C); if (y < R - 1) st.push(i + C); }
      bgNote = `${palHex[bg]} virou transparente (${removed} células)`;
      used.clear(); idx.forEach(k => k >= 0 && used.add(k));
    } else if (fundo === 'auto') bgNote = 'mantido (borda não é de uma cor só)';
  }

  // 4. saída
  const small = new Uint8Array(C * R * 4);
  idx.forEach((k, i) => { if (k >= 0) { small.set(pal[k], i * 4); small[i * 4 + 3] = 255; } });
  const big = new Uint8Array(C * escala * R * escala * 4), BW = C * escala;
  for (let y = 0; y < R * escala; y++) for (let x = 0; x < BW; x++) big.set(small.subarray(((y / escala | 0) * C + (x / escala | 0)) * 4, ((y / escala | 0) * C + (x / escala | 0)) * 4 + 4), (y * BW + x) * 4);

  const inAbs = resolve(input);
  let outBase = a.saida ? resolve(a.saida) : join(dirname(inAbs), basename(inAbs, extname(inAbs)) + '-snap.png');
  if (relative(BASE_OUT, outBase).startsWith('..')) fail('A saída precisa ficar dentro de propostas/assets-ia/ (use --saida).');
  const out1x = outBase.replace(/\.png$/i, '') + '-1x.png';
  writeFileSync(outBase, encodePNG(BW, R * escala, big));
  writeFileSync(out1x, encodePNG(C, R, small));

  console.log(`Célula detectada: ${px.p.toFixed(2)} × ${py.p.toFixed(2)} px (início ${sx.toFixed(1)}, ${sy.toFixed(1)}) → grade ${C}×${R}`);
  console.log(`Paleta: ${palName} (${palHex.length} cores; usadas ${used.size}: ${[...used].map(k => palHex[k]).join(' ')})`);
  console.log(`Fundo: ${bgNote}`);
  console.log(`✔ ${relative(ROOT, outBase)} (${BW}×${R * escala}, ×${escala})\n✔ ${relative(ROOT, out1x)} (${C}×${R})`);
}
main();
