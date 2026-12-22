// Rasgou — embalagens em pixel art, no mesmo traço do céu de pixels do site.
// Cada pacote é desenhado numa grade de 128×192 "pixels" (blocos de 8 px) e
// ampliado sem suavização; os textos entram nítidos por cima, com sombra dura,
// como no site. Títulos na fonte oficial do KV (Bungee, nyzor/fonts/kv-font.js);
// texto miúdo e "ABRA. COLECIONE. TROQUE." em Inter. Quem desenha deve chamar
// loadKvFont() antes (as galerias já fazem isso).

import { kvFont, fitKvSize } from '../../nyzor/fonts/kv-font.js';
export { loadKvFont, FONT_KV } from '../../nyzor/fonts/kv-font.js';

export const W = 128, H = 192, S = 8;           // grade e tamanho do bloco
const BODY = { l: 8, r: 119, t: 12, b: 180 };    // corpo do pacote (em blocos)
const CRIMP = 12;                                // altura do selo serrilhado
const MED = { x: 64, y: 98, r: 31 };             // medalhão do Rasguinho

// Matriz de Bayer 4×4, a mesma do céu do site.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

// Hash determinístico (mesmo do site) para posições "aleatórias" estáveis.
function hash(a, b) {
  let r = a * 374761393 + b * 668265263;
  r = (r ^ r >>> 13) * 1274126177;
  return ((r ^ r >>> 16) >>> 0) / 4294967295;
}

export const PACKS = [
  { id: '01-mare', kv: 'Maré', line: 'ECO', rarity: 'COMUM',
    ramp: ['#0A1F7A', '#0B2A9A', '#0A36B8', '#0843D2', '#0752E6', '#0869F5', '#1E7BFF', '#3A8EFF', '#5AA6FF'],
    accent: '#B9E2FF', ink: '#0A2A9A', shadow: '#061456', scene: mare,
    desc: 'O céu azul do site virando mar: ondas em degraus, espuma e bolhas subindo como os blocos do hero.' },
  { id: '02-musgo', kv: 'Musgo', line: 'ECO', rarity: 'COMUM',
    ramp: ['#0B2412', '#0F3318', '#14441F', '#1B5A27', '#237231', '#2F8C3B', '#4FAE45', '#7FCB4E', '#B6E36A'],
    accent: '#D9F7A8', ink: '#14441F', shadow: '#071A0C', scene: musgo,
    desc: 'Mata fechada em pixel: samambaias em silhueta no rodapé e esporos brilhando no ar.' },
  { id: '03-terracota', kv: 'Terracota', line: 'FLUXO', rarity: 'INCOMUM',
    ramp: ['#3A140C', '#55200F', '#742E14', '#94401B', '#B4552C', '#CF6E36', '#E88B45', '#F4AE6A', '#F8D3A0'],
    accent: '#FFE6C2', ink: '#742E14', shadow: '#2A0D06', scene: terracota,
    desc: 'Fim de tarde no cânion: mesas em degraus, sol baixo pontilhado e uma faixa de grafismo geométrico.' },
  { id: '04-abissal', kv: 'Abissal', line: 'FLUXO', rarity: 'INCOMUM',
    ramp: ['#2FB8A6', '#1A9188', '#12706F', '#0E5459', '#0A4048', '#073038', '#05222B', '#03171E', '#020F14'],
    accent: '#7DF9E8', ink: '#05222B', shadow: '#010A0E', scene: abissal,
    desc: 'Mergulho do raso ao fundo: feixes de luz, algas e pontinhos bioluminescentes.' },
  { id: '05-tempestade', kv: 'Tempestade', line: 'VETOR', rarity: 'RARO',
    ramp: ['#0B0920', '#110C2E', '#181140', '#221656', '#2E1C72', '#3E2596', '#5233C4', '#6847EC', '#7B5BFF'],
    accent: '#E0D6FF', ink: '#2E1C72', shadow: '#07051A', scene: tempestade,
    desc: 'O tema roxo do site em tempestade: nuvens de ruído pixelado, raio em zigue-zague e chuva diagonal.' },
  { id: '06-rubi', kv: 'Rubi', line: 'VETOR', rarity: 'RARO',
    ramp: ['#1E0308', '#2E050C', '#470812', '#640C1A', '#861124', '#A9182F', '#CF233D', '#EC4A5F', '#FF8A99'],
    accent: '#FFD1D8', ink: '#640C1A', shadow: '#140205', scene: rubi,
    desc: 'Rubis lapidados em pixel, com faces claras e escuras, e brilhos em cruz como as estrelas do site.' },
  { id: '07-tesouro', kv: 'Tesouro', line: 'NOVA', rarity: 'ÉPICO',
    ramp: ['#2A1604', '#3E2106', '#5A3109', '#7A460D', '#9C5E12', '#C27C18', '#E3A027', '#F5C451', '#FFE48F'],
    accent: '#FFF3C4', ink: '#5A3109', shadow: '#1C0E02', scene: tesouro,
    desc: 'Raios de sol saindo do medalhão, pilha de moedas em pixel e frisos em degrau estilo art déco.' },
  { id: '08-prisma', kv: 'Prisma', line: 'NOVA', rarity: 'ÉPICO',
    ramp: ['#2B2E57', '#3C4070', '#525A8C', '#6B76A8', '#8894C2', '#A6B2D8', '#C4CDE8', '#DEE4F4', '#F4F6FC'],
    accent: '#FFFFFF', ink: '#3C4070', shadow: '#1B1D3A', scene: prisma,
    desc: 'Holográfico em pixel: faixas de arco-íris pontilhadas na diagonal sobre prata, com estrelas de quatro pontas.' },
  { id: '09-eclipse', kv: 'Eclipse', line: 'NEXO', rarity: 'MÍTICO',
    ramp: ['#030306', '#07070C', '#0C0C14', '#12121C', '#1A1A26', '#242432', '#30303F', '#3E3E50', '#4E4E63'],
    accent: '#FFFFFF', ink: '#07070C', shadow: '#000000', scene: eclipse,
    desc: 'Eclipse total: o medalhão vira a lua e ganha uma coroa de luz pontilhada, num céu de estrelas.' },
  { id: '10-solar', kv: 'Solar', line: 'NEXO', rarity: 'MÍTICO',
    ramp: ['#6E1A03', '#8C2505', '#B03808', '#D44E0B', '#EE6912', '#FB8A1F', '#FFAC33', '#FFCE5E', '#FFEDB0'],
    accent: '#FFFBEA', ink: '#8C2505', shadow: '#4A1102', scene: solar,
    desc: 'Sol em erupção: raios largos a partir do medalhão, arcos de chama nas bordas e brasas subindo.' },
];

/* ------------------------------------------------------------------ grade */

function makeGrid() {
  const cells = new Array(W * H).fill(null);
  const g = {
    cells,
    set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) cells[y * W + x] = c; },
    get(x, y) { return x >= 0 && y >= 0 && x < W && y < H ? cells[y * W + x] : null; },
    inBody(x, y) { return x >= BODY.l && x <= BODY.r && y >= BODY.t + CRIMP && y <= BODY.b - CRIMP; },
    // pinta só dentro da área ilustrada do corpo
    paint(x, y, c) { if (g.inBody(x, y)) g.set(x, y, c); },
    // enfeites (estrelas, blocos, bolhas...) nunca passam por cima dos textos
    deco(x, y, c) { if (!inText(x, y)) g.paint(x, y, c); },
    rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g.paint(x + i, y + j, c); },
    // mistura pontilhada entre duas cores: t = 0..1
    dither(x, y, t, a, b) { g.paint(x, y, t > bayer(x, y) ? b : a); },
    // cor da rampa na posição v (0..1), com pontilhado entre degraus
    ramp(p, x, y, v) {
      const n = p.ramp.length - 1, f = Math.max(0, Math.min(1, v)) * n, i = Math.floor(f);
      return p.ramp[Math.min(n, i + ((f - i) > bayer(x, y) ? 1 : 0))];
    },
    star(x, y, c, big) {
      g.deco(x, y, c);
      if (big) { g.deco(x - 1, y, c); g.deco(x + 1, y, c); g.deco(x, y - 1, c); g.deco(x, y + 1, c); }
    },
    line(x0, y0, x1, y1, c) {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
      for (let k = 0; k <= n; k++) g.paint(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), c);
    },
  };
  return g;
}

const mid = p => p.ramp[Math.floor(p.ramp.length / 2)];
const bodyTop = BODY.t + CRIMP, bodyBottom = BODY.b - CRIMP;
const vy = y => (y - bodyTop) / (bodyBottom - bodyTop);
// áreas reservadas aos textos (logo + assinatura; linha + raridade)
const inText = (x, y) => (x >= 12 && x <= 116 && y >= bodyTop && y <= 57)
  || (x >= 26 && x <= 102 && y >= 133 && y <= 160);
const inMedal = (x, y, pad = 0) => (x - MED.x) ** 2 + (y - MED.y) ** 2 <= (MED.r + pad) ** 2;

/* --------------------------------------------------------------- cenas KV */

// fundo padrão: rampa vertical pontilhada (escuro em cima, claro embaixo)
function sky(g, p, from = 0, to = 1) {
  for (let y = bodyTop; y <= bodyBottom; y++) for (let x = BODY.l; x <= BODY.r; x++) {
    g.paint(x, y, g.ramp(p, x, y, from + (to - from) * vy(y)));
  }
}
// blocos brancos subindo, como no hero do site
function blocks(g, n, seed, color = '#FFFFFF', avoidMedal = true) {
  for (let i = 0; i < n; i++) {
    const x = BODY.l + 3 + Math.floor(hash(i, seed) * (BODY.r - BODY.l - 6));
    const y = bodyTop + 3 + Math.floor(hash(i, seed + 1) * (bodyBottom - bodyTop - 6));
    if (avoidMedal && inMedal(x, y, 4)) continue;
    const s = hash(i, seed + 2) > .75 ? 2 : 1;
    for (let j = 0; j < s; j++) for (let k = 0; k < s; k++) g.deco(x + k, y + j, color);
  }
}

function mare(g, p) {
  sky(g, p, 0, .95);
  blocks(g, 22, 31);
  const layers = [['#3A8EFF', '#1E7BFF'], ['#5AA6FF', '#3A8EFF'], ['#B9E2FF', '#7CC2FF']];
  layers.forEach(([c, d], k) => {
    const base = bodyBottom - 30 + k * 9;
    for (let x = BODY.l; x <= BODY.r; x++) {
      const top = base + Math.round(2.6 * Math.sin(x / 6.5 + k * 1.9) + 1.2 * Math.sin(x / 2.7 + k));
      for (let y = top; y <= bodyBottom; y++) g.paint(x, y, y === top ? '#FFFFFF' : (y < top + 3 ? c : d));
      if (hash(x, k + 7) > .8) g.paint(x, top - 1, '#FFFFFF');
    }
  });
  for (let i = 0; i < 9; i++) {          // bolhas: anel de 1 pixel
    const x = 16 + Math.floor(hash(i, 51) * 96), y = 120 + Math.floor(hash(i, 52) * 22);
    if (inMedal(x, y, 3)) continue;
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([a, b]) => g.deco(x + a, y + b, '#D7EEFF'));
  }
}

function musgo(g, p) {
  sky(g, p, 0, .9);
  for (let i = 0; i < 26; i++) {          // esporos
    const x = BODY.l + 2 + Math.floor(hash(i, 61) * 108), y = bodyTop + 4 + Math.floor(hash(i, 62) * 120);
    if (inMedal(x, y, 4)) continue;
    g.star(x, y, hash(i, 63) > .6 ? '#E9FFB0' : '#B6E36A', hash(i, 64) > .82);
  }
  const fern = (x0, h, lean, col) => {     // haste curva com folíolos alternados
    for (let k = 0; k < h; k++) {
      const x = Math.round(x0 + lean * (k / h) ** 2 * 10), y = bodyBottom - k;
      g.paint(x, y, col);
      const leaf = Math.max(1, Math.round((h - k) / h * 6));
      if (k % 3 === 0 && k > 2) for (let i = 1; i <= leaf; i++) { g.paint(x - i, y - (i >> 1), col); }
      if (k % 3 === 1 && k > 2) for (let i = 1; i <= leaf; i++) { g.paint(x + i, y - (i >> 1), col); }
    }
  };
  [[16, 34, 1, '#0F3318'], [34, 26, -1, '#14441F'], [96, 38, -1, '#0F3318'], [112, 28, 1, '#14441F'],
   [60, 18, 1, '#1B5A27'], [76, 22, -1, '#1B5A27']].forEach(a => fern(...a));
  for (let x = BODY.l; x <= BODY.r; x++) {  // grama
    const h = 2 + Math.floor(hash(x, 66) * 4);
    for (let y = bodyBottom - h; y <= bodyBottom; y++) g.paint(x, y, (x + y) % 5 ? '#0B2412' : '#14441F');
  }
}

function terracota(g, p) {
  sky(g, p, 0, .78);
  for (let y = bodyTop; y <= bodyBottom; y++) for (let x = BODY.l; x <= BODY.r; x++) {  // halo do sol
    const d = Math.hypot(x - 92, (y - 150) * 1.15);
    if (d < 30) g.dither(x, y, (30 - d) / 30 * .9, g.get(x, y), '#F8D3A0');
    if (d < 11) g.paint(x, y, '#FFF1D6');
  }
  const mesa = (steps, col) => {
    for (let x = BODY.l; x <= BODY.r; x++) {
      let top = bodyBottom;
      for (const [a, b, h] of steps) if (x >= a && x <= b) top = Math.min(top, bodyBottom - h);
      for (let y = top; y <= bodyBottom; y++) g.paint(x, y, col);
      if (top < bodyBottom) g.paint(x, top, '#E88B45');
    }
  };
  mesa([[8, 30, 26], [24, 44, 18], [70, 86, 22], [84, 104, 30], [100, 119, 14]], '#742E14');
  mesa([[8, 52, 10], [46, 78, 14], [74, 119, 8]], '#3A140C');
  for (const yb of [59]) {                             // faixa geométrica (zigue-zague)
    for (let x = BODY.l; x <= BODY.r; x++) {
      const z = Math.abs((x % 8) - 4);
      g.paint(x, yb + z % 3, '#E88B45');
      if (x % 8 === 0) g.paint(x, yb + 4, '#F4AE6A');
    }
  }
}

function abissal(g, p) {
  sky(g, p, 0, 1);
  for (let y = bodyTop; y <= bodyBottom; y++) for (let x = BODY.l; x <= BODY.r; x++) {  // feixes de luz
    const u = (x + (y - bodyTop) * .45) % 26;
    const fade = 1 - vy(y);
    if (u < 5) g.dither(x, y, fade * .55, g.get(x, y), '#7DF9E8');
  }
  for (let i = 0; i < 30; i++) {          // bioluminescência
    const x = BODY.l + 2 + Math.floor(hash(i, 71) * 108), y = bodyTop + 30 + Math.floor(hash(i, 72) * 110);
    if (inMedal(x, y, 4)) continue;
    g.star(x, y, hash(i, 73) > .8 ? '#FF7EE0' : '#7DF9E8', hash(i, 74) > .85);
  }
  for (let s = 0; s < 9; s++) {           // algas
    const x0 = 12 + s * 13 + Math.floor(hash(s, 75) * 5), h = 14 + Math.floor(hash(s, 76) * 20);
    for (let k = 0; k < h; k++) g.paint(x0 + Math.round(1.6 * Math.sin(k / 3 + s)), bodyBottom - k, k % 4 ? '#03171E' : '#0A4048');
  }
}

function tempestade(g, p) {
  sky(g, p, 0, .92);
  const noise = (x, y) => {               // ruído de valor, como as nuvens do site
    const n = (a, b) => {
      const xi = Math.floor(a), yi = Math.floor(b), fx = a - xi, fy = b - yi;
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      const h00 = hash(xi, yi), h10 = hash(xi + 1, yi), h01 = hash(xi, yi + 1), h11 = hash(xi + 1, yi + 1);
      return h00 + (h10 - h00) * sx + (h01 - h00) * sy + (h00 - h10 - h01 + h11) * sx * sy;
    };
    return n(x, y) * .6 + n(x * 2.1, y * 2.1) * .4;
  };
  for (let y = bodyTop; y <= bodyBottom; y++) for (let x = BODY.l; x <= BODY.r; x++) {
    const band = Math.max(0, 1 - Math.abs(vy(y) - .72) * 3.2) + Math.max(0, 1 - Math.abs(vy(y) - .1) * 5) * .7;
    const c = Math.max(0, (noise(x / 14, y / 7) - .45) * 3) * band;
    if (c > 0) g.dither(x, y, Math.min(.9, c), g.get(x, y), '#B4A4FF');
  }
  // raio em zigue-zague, com brilho
  const pts = [[112, 59], [102, 76], [108, 78], [96, 100], [102, 102], [90, 128]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = pts[i], [c, d] = pts[i + 1];
    g.line(a + 1, b, c + 1, d, '#B4A4FF'); g.line(a - 1, b, c - 1, d, '#B4A4FF'); g.line(a, b, c, d, '#FFFFFF');
  }
  for (let i = 0; i < 40; i++) {          // chuva diagonal
    const x = BODY.l + Math.floor(hash(i, 81) * 110), y = bodyTop + Math.floor(hash(i, 82) * 140);
    if (inMedal(x, y, 3)) continue;
    g.deco(x, y, '#8D78FF'); g.deco(x - 1, y + 1, '#8D78FF');
  }
}

function rubi(g, p) {
  sky(g, p, 0, .85);
  const gem = (cx, cy, r) => {            // losango lapidado: 4 faces
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (Math.abs(x) + Math.abs(y) * 1.25 > r) continue;
      const face = y < 0 ? (x < 0 ? '#FF8A99' : '#EC4A5F') : (x < 0 ? '#A9182F' : '#640C1A');
      g.paint(cx + x, cy + y, face);
    }
    g.paint(cx - Math.round(r / 3), cy - Math.round(r / 3), '#FFFFFF');
  };
  [[22, 40, 8], [106, 46, 6], [18, 128, 6], [104, 132, 9], [34, 158, 5], [88, 160, 6], [64, 150, 4]].forEach(a => gem(...a));
  for (let i = 0; i < 16; i++) {          // brilhos em cruz
    const x = BODY.l + 3 + Math.floor(hash(i, 91) * 106), y = bodyTop + 3 + Math.floor(hash(i, 92) * 138);
    if (inMedal(x, y, 4)) continue;
    g.star(x, y, hash(i, 93) > .5 ? '#FFFFFF' : '#FFB3BE', hash(i, 94) > .6);
  }
}

function tesouro(g, p) {
  sky(g, p, .05, .8);
  for (let y = bodyTop; y <= bodyBottom; y++) for (let x = BODY.l; x <= BODY.r; x++) {  // raios
    const a = Math.atan2(y - MED.y, x - MED.x);
    if (Math.floor((a + Math.PI) / (Math.PI / 10)) % 2 === 0) {
      const d = Math.hypot(x - MED.x, y - MED.y);
      g.dither(x, y, Math.max(0, .55 - d / 160), g.get(x, y), '#FFE48F');
    }
  }
  const coin = (cx, cy) => {               // moeda vista de lado (elipse) com borda
    for (let y = -2; y <= 2; y++) for (let x = -5; x <= 5; x++) {
      if ((x / 5.5) ** 2 + (y / 2.5) ** 2 > 1) continue;
      g.paint(cx + x, cy + y, y === -2 || Math.abs(x) === 5 ? '#FFE48F' : (y >= 1 ? '#9C5E12' : '#E3A027'));
    }
    g.paint(cx - 2, cy - 1, '#FFFFFF');
  };
  const pile = [[18, 168], [28, 168], [23, 165], [100, 168], [110, 168], [105, 165], [95, 165], [100, 162], [40, 168]];
  pile.forEach(([x, y]) => coin(x, y));
  for (const yb of [bodyBottom - 2]) {                 // friso art déco em degraus
    for (let x = BODY.l; x <= BODY.r; x++) {
      const st = (x % 12) < 6 ? 0 : 1;
      g.paint(x, yb + (yb > 100 ? -st : st), '#F5C451');
    }
  }
  blocks(g, 14, 95, '#FFF3C4');
}

function prisma(g, p) {
  sky(g, p, .35, 1);
  const bands = ['#9EF2FF', '#B9C6FF', '#E2A8FF', '#FF9EE8', '#FFC9A8', '#FFF1A8', '#C8FFB0'];
  for (let y = bodyTop; y <= bodyBottom; y++) for (let x = BODY.l; x <= BODY.r; x++) {
    const u = ((x - y * .8) / 9 % bands.length + bands.length) % bands.length;
    const i = Math.floor(u), f = u - i;
    const c = f > bayer(x, y) ? bands[(i + 1) % bands.length] : bands[i];
    g.dither(x, y, .55, g.get(x, y), c);
  }
  for (let y = bodyTop; y < bodyTop + 30; y++) for (let x = BODY.l; x <= BODY.r; x++) {  // topo mais escuro p/ o logo
    g.dither(x, y, (1 - (y - bodyTop) / 30) * .75, g.get(x, y), '#3C4070');
  }
  const star4 = (x, y, r) => {
    for (let k = -r; k <= r; k++) { g.deco(x + k, y, '#FFFFFF'); g.deco(x, y + k, '#FFFFFF'); }
  };
  [[20, 52, 3], [108, 60, 2], [16, 140, 2], [110, 138, 3], [30, 166, 1], [96, 164, 1], [60, 150, 2]].forEach(a => star4(...a));
}

function eclipse(g, p) {
  sky(g, p, 0, .75);
  for (let i = 0; i < 70; i++) {
    const x = BODY.l + 2 + Math.floor(hash(i, 101) * 108), y = bodyTop + 2 + Math.floor(hash(i, 102) * 140);
    if (inMedal(x, y, 14)) continue;
    g.star(x, y, hash(i, 103) > .7 ? '#8D93A8' : '#FFFFFF', hash(i, 104) > .9);
  }
  for (let y = bodyTop; y <= bodyBottom; y++) for (let x = BODY.l; x <= BODY.r; x++) {  // coroa
    const d = Math.hypot(x - MED.x, y - MED.y);
    if (d > MED.r && d < MED.r + 16) {
      const ray = .55 + .45 * Math.sin(Math.atan2(y - MED.y, x - MED.x) * 9);
      g.dither(x, y, Math.max(0, 1 - (d - MED.r) / 16) * ray, g.get(x, y), d < MED.r + 4 ? '#FFFFFF' : '#C9CEDD');
    }
  }
}

function solar(g, p) {
  sky(g, p, .1, .95);
  for (let y = bodyTop; y <= bodyBottom; y++) for (let x = BODY.l; x <= BODY.r; x++) {
    const a = Math.atan2(y - MED.y, x - MED.x), d = Math.hypot(x - MED.x, y - MED.y);
    if (Math.floor((a + Math.PI) / (Math.PI / 6)) % 2 === 0) g.dither(x, y, Math.max(0, .7 - d / 120), g.get(x, y), '#FFEDB0');
    if (d < MED.r + 7) g.dither(x, y, .8, g.get(x, y), '#FFF6D6');
  }
  const arc = (cx, cy, r, a0, a1, col) => {
    for (let a = a0; a <= a1; a += .02) {
      g.deco(Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a)), col);
      g.deco(Math.round(cx + (r - 1) * Math.cos(a)), Math.round(cy + (r - 1) * Math.sin(a)), '#FFCE5E');
    }
  };
  arc(BODY.l + 2, bodyBottom - 10, 22, -1.5, 0, '#FFFBEA');
  arc(BODY.r - 2, bodyTop + 30, 18, Math.PI / 2, Math.PI, '#FFFBEA');
  blocks(g, 22, 111, '#FFFBEA');
}

/* ---------------------------------------------------- pacote e medalhão */

function pouch(g, p) {
  const crimpA = p.ramp[Math.min(p.ramp.length - 1, 6)], crimpB = p.ramp[3], crimpHi = p.accent;
  const top = BODY.t, bot = BODY.b;
  for (let x = BODY.l; x <= BODY.r; x++) {
    const tooth = Math.abs((x % 6) - 3);              // serrilhado em zigue-zague
    for (let y = top + tooth; y < top + CRIMP; y++) g.set(x, y, (x >> 1) % 2 ? crimpA : crimpB);
    for (let y = bot - CRIMP + 1; y <= bot - tooth; y++) g.set(x, y, (x >> 1) % 2 ? crimpA : crimpB);
    g.set(x, top + CRIMP - 2, crimpHi);                // vinco de selagem
    g.set(x, bot - CRIMP + 2, crimpHi);
    g.set(x, top + 3 + tooth, crimpHi);
  }
  // perfurado "rasgue aqui"
  for (let x = BODY.l + 2; x <= BODY.r - 2; x++) if (x % 3 !== 0) g.paint(x, bodyTop + 1, '#FFFFFFAA');
  // bordas laterais: contorno escuro + brilho de laminado
  for (let y = top + 4; y <= bot - 4; y++) {
    g.set(BODY.l, y, p.shadow); g.set(BODY.r, y, p.shadow);
    if (g.inBody(BODY.l + 3, y)) { g.set(BODY.l + 3, y, crimpHi); if ((y & 1) === 0) g.set(BODY.l + 4, y, crimpHi); }
    if (g.inBody(BODY.r - 2, y)) g.set(BODY.r - 2, y, p.shadow);
  }
}

function medal(g, p, mascot) {
  const { x: cx, y: cy, r } = MED;
  for (let y = cy - r - 2; y <= cy + r + 2; y++) for (let x = cx - r - 2; x <= cx + r + 2; x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (d > r + 1.5) continue;
    if (d > r) { g.set(x, y, p.shadow); continue; }                  // contorno
    if (d > r - 3) {                                                 // aro metálico
      const lit = (x - cx) + (y - cy) < 0;
      g.set(x, y, lit ? p.accent : p.ramp[5]);
      if (d > r - 1) g.set(x, y, lit ? '#FFFFFF' : p.ramp[4]);
      continue;
    }
    if (d > r - 4) { g.set(x, y, p.shadow); continue; }
    const v = .25 + .5 * ((y - (cy - r)) / (2 * r));                 // disco interno pontilhado
    g.set(x, y, g.ramp(p, x, y, v));
  }
  // brilho do disco (arco claro no alto, à esquerda)
  for (let a = 3.6; a < 4.9; a += .03) {
    g.set(Math.round(cx + (r - 7) * Math.cos(a)), Math.round(cy + (r - 7) * Math.sin(a)), p.accent);
  }
  // Rasguinho em pixel (máscara 40×40 vinda do SVG oficial)
  const size = mascot.size, ox = cx - (size >> 1), oy = cy - (size >> 1) + 1;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (!mascot.mask[y * size + x]) continue;
    g.set(ox + x + 1, oy + y + (mascot.shadowDy ?? 2), p.shadow);    // sombra dura
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (mascot.mask[y * size + x]) g.set(ox + x, oy + y, '#FFFFFF');
  }
}


/* ------------------------------------------------- pokébola do medalhão */
// Máscara 56×56 (em blocos) da pokébola dos KVs novos (enhance/packs-kv/*.png):
// '#' = branco. Usar no lugar do Rasguinho: renderPack(canvas, p, pokeballMask()).
const BALL_ROWS = [
  '........................................................',
  '........................................................',
  '........................................................',
  '........................................................',
  '........................................................',
  '........................................................',
  '........................................................',
  '........................................................',
  '........................................................',
  '........................#########.......................',
  '.....................###############....................',
  '...................###################..................',
  '.................#######################................',
  '................#########################...............',
  '...............###########################..............',
  '..............#############################.............',
  '.............###############################............',
  '.............###############################............',
  '............#################################...........',
  '............#################################...........',
  '...........###################################..........',
  '...........#########......####################..........',
  '...........########........###################..........',
  '..........########...####...###################.........',
  '..........#######...######...##################.........',
  '..........#######..########..##################.........',
  '...................#########............................',
  '..................##########............................',
  '...................########.............................',
  '..........#######...#######..##################.........',
  '..........#######...######...##################.........',
  '..........########...####...###################.........',
  '...........########........###################..........',
  '...........#########......####################..........',
  '...........###################################..........',
  '............#################################...........',
  '............#################################...........',
  '.............###############################............',
  '.............###############################............',
  '..............#############################.............',
  '...............###########################..............',
  '................#########################...............',
  '.................#######################................',
  '...................###################..................',
  '.....................###############....................',
  '........................#########.......................',
  '........................................................',
  '........................................................',
  '........................................................',
  '........................................................',
  '........................................................',
  '........................................................',
  '........................................................',
  '........................................................',
  '........................................................',
  '........................................................',
];
let ballCache;
export function pokeballMask() {
  if (ballCache) return ballCache;
  const size = BALL_ROWS.length, mask = new Uint8Array(size * size);
  BALL_ROWS.forEach((row, y) => { for (let x = 0; x < size; x++) mask[y * size + x] = row[x] === '#' ? 1 : 0; });
  return (ballCache = { size, mask, shadowDy: 1 });
}

/* ------------------------------------------------------------- render */

const mascotCache = new Map();
export async function loadMascot(url, size = 38) {
  if (mascotCache.has(size)) return mascotCache.get(size);
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, size, size);
  const data = ctx.getImageData(0, 0, size, size).data;
  const mask = new Uint8Array(size * size);
  for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3] > 120 ? 1 : 0;
  const m = { size, mask };
  mascotCache.set(size, m);
  return m;
}

function pixelPill(ctx, cx, cy, w, h, fill, edge) {
  // pílula com cantos em degrau (2 blocos), desenhada já na escala final
  const x = Math.round(cx - w / 2), y = Math.round(cy - h / 2), s = S / 2;
  ctx.fillStyle = edge;
  ctx.fillRect(x + s * 2, y - s, w - s * 4, h + s * 2);
  ctx.fillRect(x + s, y, w - s * 2, h);
  ctx.fillRect(x, y + s, w, h - s * 2);
  ctx.fillStyle = fill;
  ctx.fillRect(x + s * 2, y, w - s * 4, h);
  ctx.fillRect(x + s, y + s, w - s * 2, h - s * 2);
}

// Título na fonte do KV: encolhe até caber em maxW (nunca quebra nem espreme).
function kvTitle(ctx, text, px, maxW, spacing = 0) {
  return kvFont(fitKvSize(ctx, text, maxW, px, spacing));
}

function hardText(ctx, text, x, y, font, color, shadow, depth, spacing = 0) {
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillStyle = shadow;
  for (let d = depth; d > 0; d -= S / 2) ctx.fillText(text, x, y + d);   // sombra em degraus
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

export function renderPack(canvas, p, mascot) {
  const g = makeGrid();
  p.scene(g, p);
  pouch(g, p);
  medal(g, p, mascot);

  canvas.width = W * S;
  canvas.height = H * S;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = g.cells[y * W + x];
    if (!c || typeof c !== 'string') continue;
    ctx.fillStyle = c;
    ctx.fillRect(x * S, y * S, S, S);
  }

  const cx = canvas.width / 2;
  const titleW = (BODY.r - BODY.l - 14) * S;      // margem de ~7 blocos de cada lado
  hardText(ctx, 'RASGUE AQUI', cx, (BODY.t + CRIMP + 5) * S, '700 22px Inter', '#FFFFFFCC', p.shadow + '99', 4, 4);
  hardText(ctx, 'RASGOU', cx, 47 * S, kvTitle(ctx, 'RASGOU', 136, titleW, 2), '#FFFFFF', p.shadow, 16, 2);
  hardText(ctx, 'ABRA. COLECIONE. TROQUE.', cx, 54 * S, '700 27px Inter', p.accent, p.shadow, 4, 3);
  hardText(ctx, p.line, cx, 148 * S, kvTitle(ctx, p.line, 104, titleW, 4), '#FFFFFF', p.shadow, 12, 4);

  ctx.font = '800 26px Inter';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '5px';
  const tw = ctx.measureText(p.rarity).width;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  pixelPill(ctx, cx, 155 * S, Math.ceil((tw + 48) / S) * S, 5 * S, p.accent, p.shadow);
  hardText(ctx, p.rarity, cx + 2, 155 * S + 10, '800 26px Inter', p.ink, 'transparent', 0, 5);
}

/* ------------------------------------------------------------- verso */
// Mesmo pacote visto de trás: céu mais calmo, "como funciona", escada de
// raridades, Rasguinho desejando sorte, QR, código de barras e lote.

export const RARITIES = ['COMUM', 'INCOMUM', 'RARO', 'ÉPICO', 'MÍTICO'];

// painel com cantos em degrau e sombra dura de 1 bloco
function panel(g, x0, y0, x1, y1, p, fill, edge) {
  const corner = (x, y, a, b, c, d) => (x === a || x === c) && (y === b || y === d);
  for (let y = y0 + 1; y <= y1 + 1; y++) for (let x = x0 + 1; x <= x1 + 1; x++) {
    if (!corner(x, y, x0 + 1, y0 + 1, x1 + 1, y1 + 1)) g.paint(x, y, p.shadow);
  }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (corner(x, y, x0, y0, x1, y1)) continue;
    const border = x === x0 || x === x1 || y === y0 || y === y1;
    if (border) g.paint(x, y, edge);
    else if (fill) typeof fill === 'function' ? g.paint(x, y, fill(x, y)) : g.paint(x, y, fill);
  }
}

// QR estilizado (21×21 módulos + margem): padrões de canto e de tempo reais, dados decorativos
function qr(g, x0, y0, seed, dark, light = '#FFFFFF') {
  for (let y = 0; y < 23; y++) for (let x = 0; x < 23; x++) g.paint(x0 + x, y0 + y, light);
  const finder = (fx, fy, x, y) => {
    const dx = x - fx, dy = y - fy;
    if (dx < -1 || dy < -1 || dx > 7 || dy > 7) return null;
    if (dx === -1 || dy === -1 || dx === 7 || dy === 7) return false;           // separador
    const m = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
    return m === 3 || m <= 1;
  };
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
    let on = finder(0, 0, x, y) ?? finder(14, 0, x, y) ?? finder(0, 14, x, y);
    if (on === null) on = (y === 6 || x === 6) ? ((x + y) % 2 === 0) : hash(x + seed, y * 7 + seed) > .52;
    if (on) g.paint(x0 + 1 + x, y0 + 1 + y, dark);
  }
}

// código de barras em blocos (guardas mais altas, como num EAN)
function barcode(g, x0, y0, seed, dark) {
  for (let y = y0; y <= y0 + 13; y++) for (let x = x0; x <= x0 + 36; x++) g.paint(x, y, '#FFFFFF');
  const cols = 33, guard = new Set([0, 2, 15, 17, 30, 32]);
  for (let i = 0; i < cols; i++) {
    const on = guard.has(i) || (![1, 14, 16, 18, 31].includes(i) && hash(i, seed) > .45);
    if (!on) continue;
    const h = guard.has(i) ? 10 : 8;
    for (let y = 0; y < h; y++) g.paint(x0 + 2 + i, y0 + 1 + y, dark);
  }
}

function txt(ctx, text, x, y, font, color, shadow, depth = 0, spacing = 0, align = 'center') {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  if (shadow) { ctx.fillStyle = shadow; for (let d = depth; d > 0; d -= S / 2) ctx.fillText(text, x, y + d); }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

const STEPS = [
  ['RASGUE', 'abra pela linha pontilhada, de cima'],
  ['REVELE', '1 carta física de verdade em cada pacote'],
  ['GUARDE OU TROQUE', 'ela vai direto para sua pasta Rasgou'],
];
const ROWS = [61, 74, 87];
const SEG = { x: 18, y: 115, w: 17, gap: 2, h: 5 };

export function renderBack(canvas, p, mascot) {
  const g = makeGrid();
  const num = PACKS.indexOf(p) + 1;
  const idx = Math.max(0, RARITIES.indexOf(p.rarity));

  // fundo: a mesma rampa do KV, mais escura e sem cena
  sky(g, p, .06, .5);
  blocks(g, 18, 700 + num, p.accent);

  // painel "como funciona"
  const glass = (x, y) => (bayer(x, y) > .35 ? p.shadow : p.ramp[1]);
  panel(g, 14, 55, 113, 100, p, glass, p.ramp[6]);
  for (const r of ROWS) {
    panel(g, 19, r, 27, r + 8, p, p.accent, p.shadow);
    g.paint(20, r + 1, '#FFFFFF'); g.paint(21, r + 1, '#FFFFFF'); g.paint(20, r + 2, '#FFFFFF');   // brilho
  }
  for (const r of ROWS.slice(0, 2)) for (let x = 31; x <= 108; x += 2) g.paint(x, r + 11, p.ramp[3]);  // divisória

  // painel "raridades"
  panel(g, 14, 106, 113, 127, p, glass, p.ramp[6]);
  for (let i = 0; i < 5; i++) {
    const x0 = SEG.x + i * (SEG.w + SEG.gap), on = i === idx;
    for (let y = 0; y < SEG.h; y++) for (let x = 0; x < SEG.w; x++) {
      const c = on ? (y === 0 ? '#FFFFFF' : p.accent)
        : (bayer(x0 + x, SEG.y + y) > .5 ? p.ramp[2 + i] : p.ramp[Math.min(8, 3 + i)]);
      g.paint(x0 + x, SEG.y + y, c);
    }
    if (on) {
      for (let x = -1; x <= SEG.w; x++) { g.paint(x0 + x, SEG.y - 1, '#FFFFFF'); g.paint(x0 + x, SEG.y + SEG.h, '#FFFFFF'); }
      for (let y = 0; y < SEG.h; y++) { g.paint(x0 - 1, SEG.y + y, '#FFFFFF'); g.paint(x0 + SEG.w, SEG.y + y, '#FFFFFF'); }
      const mx = x0 + (SEG.w >> 1);                                    // seta apontando para baixo
      for (let k = 0; k < 4; k++) for (let x = -3 + k; x <= 3 - k; x++) {
        g.paint(mx + x + 1, SEG.y - 5 + k + 1, p.shadow);
        g.paint(mx + x, SEG.y - 6 + k, '#FFFFFF');
      }
    }
  }

  // Rasguinho + balão
  const ms = mascot.size, mx = 15, my = 130;
  for (let y = 0; y < ms; y++) for (let x = 0; x < ms; x++) if (mascot.mask[y * ms + x]) g.paint(mx + x + 1, my + y + 1, p.shadow);
  for (let y = 0; y < ms; y++) for (let x = 0; x < ms; x++) if (mascot.mask[y * ms + x]) g.paint(mx + x, my + y, '#FFFFFF');
  panel(g, 39, 131, 84, 143, p, p.accent, p.shadow);
  // rabicho do balão apontando para o Rasguinho
  for (const [x, y, c] of [[39, 136, 'a'], [39, 137, 'a'], [38, 136, 'a'], [38, 137, 'a'], [37, 137, 'a'],
    [38, 135, 's'], [37, 136, 's'], [36, 137, 's'], [37, 138, 's'], [38, 138, 's'], [39, 138, 's'], [39, 135, 's'],
    [37, 139, 's'], [38, 139, 's']]) g.paint(x, y, c === 'a' ? p.accent : p.shadow);

  // QR, código de barras
  qr(g, 89, 129, num * 31, p.shadow);
  barcode(g, 15, 152, num * 17, p.shadow);

  pouch(g, p);

  // raster
  canvas.width = W * S;
  canvas.height = H * S;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = g.cells[y * W + x];
    if (!c) continue;
    ctx.fillStyle = c;
    ctx.fillRect(x * S, y * S, S, S);
  }

  // textos
  const cx = canvas.width / 2, sh = p.shadow;
  txt(ctx, 'RASGUE AQUI', cx, (BODY.t + CRIMP + 5) * S, '700 22px Inter', '#FFFFFFCC', sh + '99', 4, 4);
  txt(ctx, 'RASGOU', cx, 42 * S, kvTitle(ctx, 'RASGOU', 86, (BODY.r - BODY.l - 30) * S, 2), '#FFFFFF', sh, 12, 2);
  txt(ctx, `LINHA ${p.line} · KV ${p.kv.toUpperCase()}`, cx, 49 * S, '800 22px Inter', p.accent, sh, 4, 4);

  const tab = (label, y) => {
    ctx.font = '800 20px Inter';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
    const w = ctx.measureText(label).width;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    pixelPill(ctx, cx, y * S + S / 2, Math.ceil((w + 40) / S) * S, 4 * S, p.accent, sh);
    txt(ctx, label, cx + 2, y * S + S / 2 + 7, '800 20px Inter', p.ink, null, 0, 4);
  };
  tab('COMO FUNCIONA', 55);
  STEPS.forEach(([title, sub], i) => {
    const r = ROWS[i];
    txt(ctx, String(i + 1), 23.5 * S, (r + 6.5) * S, kvFont(42), p.ink);
    txt(ctx, title, 31 * S, (r + 4) * S, kvTitle(ctx, title, 32, (108 - 31) * S, 1), '#FFFFFF', sh, 4, 1, 'left');
    txt(ctx, sub, 31 * S, (r + 7.5) * S, '600 21px Inter', p.accent, null, 0, 0, 'left');
  });

  tab('RARIDADES', 106);
  RARITIES.forEach((r, i) => {
    const x = (SEG.x + i * (SEG.w + SEG.gap) + SEG.w / 2) * S;
    txt(ctx, r, x, 125 * S, '800 15px Inter', i === idx ? '#FFFFFF' : p.accent + 'AA', i === idx ? sh : null, 4, 1);
  });

  txt(ctx, 'BOA SORTE', 61.5 * S, 137.5 * S, kvTitle(ctx, 'BOA SORTE', 30, (84 - 39 - 5) * S, 1), p.ink, null, 0, 1);
  txt(ctx, 'no rasgo!', 61.5 * S, 141.5 * S, '700 22px Inter', p.ink);

  txt(ctx, 'rasgou.com', 100.5 * S, 156 * S, '700 18px Inter', '#FFFFFF', sh, 4, 1);
  txt(ctx, `7 89${String(num).padStart(2, '0')}26 ${p.line.padEnd(5, '0').slice(0, 5).replace(/[A-Z]/g, c => c.charCodeAt(0) % 10)} ${num % 10}`,
    33.5 * S, 165 * S - 4, '700 15px Inter', sh, null, 0, 2);
  txt(ctx, 'CONTÉM 1 CARTA FÍSICA', 70 * S, 157 * S, '800 15px Inter', '#FFFFFF', sh, 4, 1);
  txt(ctx, `LOTE ${p.line}-${String(num).padStart(2, '0')}-26`, 70 * S, 160.5 * S, '700 15px Inter', p.accent, null, 0, 1);
  txt(ctx, 'EMBALAGEM CONCEITO', 70 * S, 164 * S, '700 15px Inter', p.accent, null, 0, 1);
}
