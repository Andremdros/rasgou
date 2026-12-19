// Rasgou — fundo "céu pixel + chuva de cartas" (variação "sutil").
// - Home: camada atrás do topo (.hx), do tamanho do topo e na largura toda da página.
// - Abertura (propostas/carta/abertura.html): o mesmo céu na tela inteira, mais apagado (OPEN_OPACITY).
// Pixel art de verdade: desenha numa grade pequena (1 px de arte = S px de tela) e amplia sem suavizar.
// As cartas ficam só nos espaços livres: nunca em cima do texto, dos botões ou do 3D.
// Para desligar: troque SKY_ON para false.

const SKY_ON = true;
const S = 5;                         // tamanho do "pixel" de arte, em px de tela
const OPEN_OPACITY = .38;            // força do céu na tela de abrir (1 = igual à home)

// Chuva: quantas cartas ao mesmo tempo e a velocidade (px de tela por segundo) de perto e de longe.
const RAIN_COUNT = 8, SPEED_NEAR = 26, SPEED_FAR = 9;
// (listas antigas de cartas paradas; a chuva as substitui)
const OPEN_CARDS = [               // na abertura: dos lados do pacote
  [.13, .22, .8, .3, 0], [.27, .58, .6, -.4, 1], [.09, .8, .3, .25, 0], [.86, .24, .5, -.3, 1],
  [.76, .62, .85, .45, 0], [.92, .78, .2, -.35, 0], [.64, .14, .9, .2, 0],
];
const CARDS = [
  [.30, .14, .85, .3, 0], [.57, .10, .8, -.4, 1], [.80, .12, .72, .5, 0],
  [.465, .80, .6, -.35, 0], [.965, .42, .15, .3, 1], [.42, .93, .25, -.25, 0], [.06, .88, .45, .2, 0],
];

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const ramp = (cols, t, x, y) => { t = Math.max(0, Math.min(.9999, t)) * (cols.length - 1); const i = Math.floor(t); return (t - i) > bay(x, y) ? cols[i + 1] : cols[i]; };
const BLUES = ['#071d78', '#0a2a9a', '#0b35bb', '#0a3fd0', '#1a52e0'];
let SKY = BLUES;                      // faixas do céu; na abertura vêm das cores do pacote (?cor=&cor2=)

// cores do pacote na abertura: 5 faixas do escuro (cor2) ao claro (cor), no mesmo jeito do azul
const hexOk = h => /^#[0-9a-f]{6}$/i.test(h || '');
function packSky() {
  const q = new URLSearchParams(location.search), c = q.get('cor'), c2 = q.get('cor2');
  if (!hexOk(c) || !hexOk(c2)) return null;
  return { faixas: [mix(c2, '#04061a', .35), c2, mix(c2, c, .5), c, mix(c, '#ffffff', .12)], fundo: mix(c2, '#04061a', .7) };
}

  // carta: verso com Rasguinho ou frente holo; quanto mais longe, mais azulada
function card(px, cx, cy, w, h, ang, face, fog, sd) {
    const f = c => mix(c, SKY[1], fog * .58);   // névoa na cor do céu (azul na home, a do pacote na abertura)
    const ink = f('#06102e'), edge = f('#e8ecf6'), back = f('#2a3f9a'), oval = f('#5470cc'), top = f('#e8e2d0');
    const holo = ['#b08ad8', '#7aa8e8', '#7ad8c0', '#e8d48a', '#e88ab8'].map(f);
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.hypot(w, h) / 2) + 1;
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const u = x * ca + y * sa + w / 2, v = -x * sa + y * ca + h / 2;
      if (u < 0 || v < 0 || u >= w || v >= h) continue;
      let c;
      if (u < 1 || v < 1 || u >= w - 1 || v >= h - 1) c = ink;
      else if (u < 2 || v < 2 || u >= w - 2 || v >= h - 2) c = edge;
      else if (face) c = v < 4 ? top : ramp(holo, ((u + v) / (w + h) + sd * .37) % 1, x, y);
      else {
        const ou = (u - w / 2) / (w * .3), ov = (v - h / 2) / (h * .26), inn = ou * ou + ov * ov < 1;
        c = inn ? oval : back;
        if (inn && Math.abs(ov) < .35 && (Math.abs(ou - .35) < .15 || Math.abs(ou + .35) < .15)) c = ink;
      }
      px(cx + x, cy + y, c);
    }
    if (fog < .35) for (let i = 0; i < 3; i++) px(cx - w / 2 * ca + 2 + i, cy - h / 2 + 3 + i, '#ffffff88');
  }

function draw(W, H, avoid, cards = CARDS) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const px = (x, y, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); };
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // céu em faixas de dither + estrelas
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) px(x, y, ramp(SKY, y / H * 1.02, x, y));
  for (let i = 0; i < W * H / 650; i++) { const x = rnd() * W, y = rnd() * H * .45; if (!avoid(x, y, 1)) px(x, y, rnd() < .3 ? '#ffffff' : '#ffffff66'); }

  // nuvens com contorno
  function cloud(x0, y0, blobs) {
    const inside = (x, y) => blobs.some(([bx, by, r]) => Math.hypot(x - x0 - bx, (y - y0 - by) * 1.25) < r) && y <= y0 + 2;
    for (let y = y0 - 30; y <= y0 + 3; y++) for (let x = x0 - 25; x <= x0 + 90; x++) {
      if (inside(x, y)) px(x, y, y > y0 - 3 ? '#b9c8f5' : '#e9efff');
      else if (inside(x + 1, y) || inside(x - 1, y) || inside(x, y + 1) || inside(x, y - 1)) px(x, y, '#06185a');
    }
  }

  const trail = (cx, cy, h, ang) => { for (let i = 0; i < 4; i += 2) { const yy = cy - h / 2 - 3 - i * 3; px(cx - 3 - Math.sin(ang) * i * 3, yy, '#ffffff55'); px(cx + 3 - Math.sin(ang) * i * 3, yy - 1, '#ffffff33'); } };

  cloud(10, H - 4, [[0, 0, 14], [18, -7, 17], [38, -2, 13], [56, 1, 10]]);
  cloud(W - 80, H - 2, [[0, 0, 11], [18, -9, 17], [40, -4, 15], [60, 0, 12]]);
  const smallClouds = [[W * .42 | 0, Math.round(H * .26)], [W - 40, Math.round(H * .22)]];
  smallClouds.forEach(([x, y]) => { if (!avoid(x + 8, y - 3, 12)) cloud(x, y, x > W - 60 ? [[0, 0, 5], [8, -3, 6], [16, 0, 5]] : [[0, 0, 6], [9, -3, 7], [18, 0, 5]]); });

  cards.map(([fx, fy, d, a, face], i) => ({ x: Math.round(W * fx), y: Math.round(H * fy), d, a, face, i }))
    .sort((p, q) => q.d - p.d)                                  // de longe para perto
    .forEach(c => {
      const s = 1.5 - c.d * .95, w = Math.round(14 * s), h = Math.round(20 * s);
      if (avoid(c.x, c.y, Math.max(w, h) / 2 + 3)) return;      // não cobre texto, botões nem 3D
      if (c.d < .5) trail(c.x, c.y, h, c.a);
      card(px, c.x, c.y, w, h, c.a, c.face, c.d, c.i);
      if (c.d < .5) rect(c.x - w / 2 + 2, c.y + h / 2 + 2, w - 2, 1, '#00000033');
    });

  // pé: some em dither para emendar com o resto da página
  for (let y = H - 14; y < H; y++) for (let x = 0; x < W; x++) if ((y - (H - 14)) / 14 > bay(x, y)) g.clearRect(x, y, 1, 1);
  return cv;
}

function mountOpening() {
  const bg = document.querySelector('body > .bg');
  if (!bg) return;
  let layer = bg.querySelector('.rx-sky');
  if (!layer) {
    layer = document.createElement('div'); layer.className = 'rx-sky';
    Object.assign(layer.style, { position: 'absolute', inset: '0', opacity: String(OPEN_OPACITY), backgroundRepeat: 'no-repeat' });
    const cor = packSky();
    if (cor) SKY = cor.faixas;
    bg.replaceChildren(layer); bg.style.background = cor ? cor.fundo : '#060918';      // tira os estilhaços do fundo antigo
    if (cor) document.body.style.background = cor.fundo;
  }
  const Wpx = innerWidth, Hpx = innerHeight, key = `${Wpx}x${Hpx}`;
  if (layer.dataset.key === key) return;
  layer.dataset.key = key;
  const boxes = ['#stage', '.ttl', '.tools', '#back', '.actions'].flatMap(sel => [...document.querySelectorAll(sel)]).map(el => {
    const r = el.getBoundingClientRect(), g = el.id === 'stage' ? .12 : 0;
    return { l: (r.left - r.width * g) / S, r: (r.right + r.width * g) / S, t: (r.top - r.height * g) / S, b: (r.bottom + r.height * g) / S };
  }).filter(b => b.r > b.l && b.b > b.t);
  const avoid = (x, y, m) => boxes.some(b => x > b.l - m && x < b.r + m && y > b.t - m && y < b.b + m);
  paint(layer, Wpx, Hpx, avoid, []);
}

/* ---------- chuva de cartas: caem do topo devagar, sem parar, em 3 profundidades ---------- */
const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
function sprite(d, face, ang, sd) {          // carta pré-desenhada (uma vez) num canvas pequeno
  const s = 1.5 - d * .95, w = Math.round(14 * s), h = Math.round(20 * s), R = Math.ceil(Math.hypot(w, h) / 2) + 6;
  const c = document.createElement('canvas'); c.width = c.height = R * 2;
  const g = c.getContext('2d'), px = (x, y, col) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, 1, 1); };
  if (d < .5) for (let i = 0; i < 4; i += 2) { px(R - 3 - Math.sin(ang) * i * 3, R - h / 2 - 3 - i * 3, '#ffffff55'); px(R + 3 - Math.sin(ang) * i * 3, R - h / 2 - 4 - i * 3, '#ffffff33'); }
  card(px, R, R, w, h, ang, face, d, sd);
  return { c, R };
}
function startRain(layer, W, H, holes = () => []) {
  let cv = layer.querySelector('canvas.rx-rain');
  if (!cv) {
    cv = document.createElement('canvas'); cv.className = 'rx-rain';
    Object.assign(cv.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', imageRendering: 'pixelated' });
    layer.append(cv);
  }
  cv.width = W; cv.height = H; cv.style.width = W * S + 'px'; cv.style.height = H * S + 'px';
  const g = cv.getContext('2d');
  const make = (fresh) => {
    const d = Math.random() ** .8, ang = (Math.random() - .5) * 1.1, face = Math.random() < .35;
    const sp = sprite(d, face, ang, Math.random() * 9 | 0);
    return { d, sp, x: Math.random() * W, y: fresh ? -sp.R : Math.random() * (H + sp.R * 2) - sp.R,
      v: (SPEED_FAR + (SPEED_NEAR - SPEED_FAR) * (1 - d)) / S, drift: (Math.random() - .5) * .25 };
  };
  const n = innerWidth < 640 ? Math.ceil(RAIN_COUNT * .6) : RAIN_COUNT;   // menos cartas no celular
  const cards = Array.from({ length: n }, () => make(false)).sort((a, b) => b.d - a.d);
  const frame = () => {
    g.clearRect(0, 0, W, H);
    for (const c of cards) g.drawImage(c.sp.c, Math.round(c.x - c.sp.R), Math.round(c.y - c.sp.R));
    for (const b of holes()) g.clearRect(b.l, b.t, b.r - b.l, b.b - b.t);   // celular: carta some atrás do texto
  };
  cancelAnimationFrame(layer._rain || 0);
  if (reducedMQ.matches) { frame(); return; }                      // movimento reduzido: fica parado
  let last = performance.now();
  const tick = now => {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i]; c.y += c.v * dt; c.x += c.drift * dt;
      if (c.y - c.sp.R > H) { cards[i] = make(true); cards.sort((a, b) => b.d - a.d); }
    }
    frame();
    layer._rain = requestAnimationFrame(tick);
  };
  layer._rain = requestAnimationFrame(tick);
}

function paint(layer, Wpx, Hpx, avoid, cards, holes) {
  const W = Math.ceil(Wpx / S), H = Math.ceil(Hpx / S), small = draw(W, H, avoid, cards);
  const big = document.createElement('canvas'); big.width = W * S; big.height = H * S;
  const g = big.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, W * S, H * S);
  layer.style.backgroundImage = `url(${big.toDataURL()})`;
  layer.style.backgroundSize = `${W * S}px ${H * S}px`;
  startRain(layer, W, H, holes);
}

const onHomePage = () => location.pathname === '/' || /rasgou-home-estatico/.test(location.pathname);

/** Tira o céu (e para a chuva) quando a página não é a home — o site troca de tela sem recarregar. */
function unmountHome() {
  document.querySelectorAll('.rp > .rx-sky').forEach(layer => { cancelAnimationFrame(layer._rain || 0); layer.remove(); });
  document.documentElement.classList.remove('rx-sky-on');
}

function mountHome() {
  const hx = document.querySelector('.hx'), rp = hx?.closest('.rp');
  if (!SKY_ON || !hx || !rp || !onHomePage()) { unmountHome(); return; }
  let layer = rp.querySelector(':scope > .rx-sky');
  if (!layer) {
    layer = document.createElement('div'); layer.className = 'rx-sky'; layer.setAttribute('aria-hidden', 'true');
    Object.assign(layer.style, { position: 'absolute', left: '0', width: '100%', zIndex: '-1', pointerEvents: 'none', backgroundRepeat: 'no-repeat' });
    rp.prepend(layer);
    document.documentElement.classList.add('rx-sky-on');
  }
  const rr = rp.getBoundingClientRect(), hr = hx.getBoundingClientRect();
  const top = hr.top - rr.top, Wpx = rr.width, Hpx = hr.height;
  if (Wpx < 50 || Hpx < 50) return;
  const key = `${Wpx}x${Hpx}x${top}`;
  if (layer.dataset.key === key) return;
  layer.dataset.key = key;
  layer.style.top = top + 'px'; layer.style.height = Hpx + 'px';

  // áreas proibidas (em px de arte, relativas à camada)
  const boxes = ['.hx-copy', '.rp-pack-family', '.rx-stage-nav'].flatMap(sel => [...hx.querySelectorAll(sel)]).map(el => {
    const r = el.getBoundingClientRect(), shrink = el.matches('.rp-pack-family') ? .04 : 0;
    return { l: (r.left - rr.left + r.width * shrink) / S, r: (r.right - rr.left - r.width * shrink) / S, t: (r.top - hr.top) / S, b: (r.bottom - hr.top) / S };
  }).filter(b => b.r > b.l && b.b > b.t);
  const avoid = (x, y, m) => boxes.some(b => x > b.l - m && x < b.r + m && y > b.t - m && y < b.b + m);

  // No celular o texto ocupa a largura toda e as cartas da chuva passam por trás dele.
  // Antes a chuva era apagada em retângulos em cima do texto, mas os recortes pareciam um fundo
  // azul atrás da headline. Agora as cartas passam inteiras e o título e o texto ganham um
  // contorno pixel escuro (celular.css). Os recortes ficaram desligados (lista vazia).
  const holeEls = [];
  const holes = () => {
    if (!holeEls.length) return [];
    const lr = layer.getBoundingClientRect();
    return holeEls.map(el => {
      const r = el.getBoundingClientRect();
      return { l: Math.floor((r.left - lr.left) / S) - 1, r: Math.ceil((r.right - lr.left) / S) + 1, t: Math.floor((r.top - lr.top) / S) - 1, b: Math.ceil((r.bottom - lr.top) / S) + 1 };
    }).filter(b => b.r > b.l && b.b > b.t);
  };

  paint(layer, Wpx, Hpx, avoid, [], holes);
}

const isOpening = () => !!document.querySelector('#stage') && /abertura/.test(location.pathname);
const mount = () => (isOpening() ? mountOpening() : mountHome());

if (SKY_ON) {
  const st = document.createElement('style');
  st.textContent = `html.rx-sky-on .hx .hx-bg { display: none; }`;   // tira os quadradinhos soltos do fundo antigo
  document.head.append(st);
  let t = 0; const later = () => { clearTimeout(t); t = setTimeout(mount, 120); };
  if (!isOpening()) new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
  addEventListener('resize', later);
  addEventListener('popstate', later);
  addEventListener('load', later);
  later();
}
