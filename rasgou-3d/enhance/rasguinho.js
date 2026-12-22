/*
 * Rasguinho (versão holo: desenho liso em vetor) no lugar do mascote desenhado pelo build.
 *
 * O build cria <div class="mascot"> e desenha o mascote antigo num canvas lá dentro.
 * Aqui escondemos esse desenho e colocamos o sprite novo num canvas 32×32 ampliado
 * em escala inteira (pixels nítidos). Os olhos andam até 2 pixels na direção do
 * ponteiro e piscam de vez em quando. O mascote do cabeçalho fica parado, como antes.
 * As <img> do mascote usam /nyzor/mascote/rasguinho.svg, que já é o desenho novo.
 */
const BODY = [
  '................................',
  '......a.a.a.a.a.a.a.............',
  '.....abababababababa............',
  '.....abbbbbbbbbbbbaa............',
  '.....acbbbbbbbbbbdbaa...........',
  '....accbbbbbbbbbbbddba..........',
  '....accbbbbbbbbbbbbdddaa........',
  '....accbbbbbbbbbbbbbbddda.......',
  '....accbbbbbbbbbbbbbbbeefa......',
  '....accbbbbbbbbbbbbbbbeefa......',
  '....accbbbbbbbbbbbbbbbeefaa.....',
  '....accbbbbbbbbbbbbbbbeefaa.....',
  '....accbbbbbbbbbbbbbbbeefaa.....',
  '....accbbbbbbbbbbbbbbbeefaa.....',
  '....accbbbbbbbbbbbbbbbeefaa.....',
  '....accbbbbbbbbbbbbbbbeefaa.....',
  '....accbbbbbbbbbbbbbbbeefaa.....',
  '....accbbbbbbbbbbbbbbbeefaa.....',
  '....accbbbbbbbbbbbbbbbeefaa.....',
  '....accbbbbbbbbbbbbbbbeefaa.....',
  '....accbbbbbbbbbbbbbbbeefaa.....',
  '....accbbbbbbbbbbbbbbbeefaa.....',
  '....accbbbbbbbbbbbbbbbeefaa.....',
  '....accbbbbbbbbbbbbbbbeefaa.....',
  '....aeeeeeeeeeeeeeeeeeeefaa.....',
  '.....aeeeeeeeeeeeeeeeeeeaaa.....',
  '.....affffffffffffffffffaaa.....',
  '.....afafafafafafafafafaaa......',
  '......aaaaaaaaaaaaaaaaaaaa......',
  '......aaaaaaaaaaaaaaaaaaa.......',
  '.......a.a.a.a.a.a.a.a.a........',
  '................................'
];
const EYE = ['.a.', 'aca', 'aaa', 'aaa', 'aaa', 'aaa', '.a.'];
const EYE_SHUT = ['...', '...', '...', '...', 'aaa', '...', '...'];
const EYES_X = [10, 17], EYES_Y = 11, REACH = 2;
const BASE = { a: '#2e3140', b: '#f4f6fa', c: '#ffffff', d: '#c3c9d4', e: '#d3d8e1', f: '#b4bbc8' };

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
// mascotes coloridos do build (seção "como funciona"): corpo tingido, olhos e contorno iguais
function palette(tint) {
  if (!tint) return BASE;
  return { ...BASE, b: tint, c: mix(tint, '#ffffff', .35), e: mix(tint, '#000000', .14), d: mix(tint, '#000000', .2), f: mix(tint, '#000000', .3) };
}
function tintFor(el) {
  if (el.closest('.cz-m.l')) return '#8A4BF0';
  if (el.closest('.cz-m.r')) return '#E8378F';
  return null;
}

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const items = new Set();
let pointer = null, dirty = false;

// Versão holo: Rasguinho liso (vetor), mesmo desenho do sprite, sem pixels.
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function bodyPath(c, ox, oy) {
  // papel com a borda de cima rasgada (dentinhos), cantos de baixo arredondados
  c.beginPath(); c.moveTo(ox + 6, oy + 5);
  for (let i = 0; i < 7; i++) { c.lineTo(ox + 7 + i * 2.6, oy + 3.4); c.lineTo(ox + 8.3 + i * 2.6, oy + 5); }
  c.lineTo(ox + 24.4, oy + 5); c.quadraticCurveTo(ox + 25.6, oy + 5.4, ox + 25.6, oy + 7);
  c.lineTo(ox + 25.6, oy + 25); c.quadraticCurveTo(ox + 25.6, oy + 28, ox + 22.6, oy + 28);
  c.lineTo(ox + 9, oy + 28); c.quadraticCurveTo(ox + 6, oy + 28, ox + 6, oy + 25); c.closePath();
}
function draw(it) {
  const { ctx: c, pal, cv } = it; const k = cv.width / 32;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(k, 0, 0, k, 0, 0);
  c.lineJoin = 'round';
  bodyPath(c, 1.6, 1.6); c.fillStyle = pal.f; c.fill();                       // degrau 3D
  bodyPath(c, 0, 0);
  const g = c.createLinearGradient(6, 4, 25, 28); g.addColorStop(0, pal.c); g.addColorStop(.55, pal.b); g.addColorStop(1, pal.e);
  c.fillStyle = g; c.fill(); c.lineWidth = 1.1; c.strokeStyle = pal.a; c.stroke();
  bodyPath(c, 1.6, 1.6); // contorno do degrau
  c.save(); c.globalCompositeOperation = 'destination-over'; c.lineWidth = 1.1; c.strokeStyle = pal.a; c.stroke(); c.restore();
  c.fillStyle = '#ffffff99'; rr(c, 8, 8, 1.6, 9, .8); c.fill();               // brilho
  for (const ex of EYES_X) {
    const x = ex + it.dx, y = EYES_Y + it.dy;
    c.fillStyle = pal.a;
    if (it.shut) { rr(c, x, y + 3.6, 3, 1.2, .6); c.fill(); continue; }
    rr(c, x, y, 3, 7, 1.5); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 1.5, y + 1.7, .75, 0, 7); c.fill();
  }
}

// canvas no tamanho real (pixels do aparelho), desenho escalado
function fit(it) {
  const box = it.host.getBoundingClientRect().width || parseFloat(it.host.style.width) || 96;
  const dpr = window.devicePixelRatio || 1;
  const px = Math.max(32, Math.round(box * dpr));
  if (it.cv.width !== px) { it.cv.width = it.cv.height = px; draw(it); }
  it.cv.style.width = it.cv.style.height = px / dpr + 'px';
}

// Mascote dentro da arte dos pacotes (fica invisível por baixo do KV): não desenha nada ali.
// Qualquer pintura dentro do pacote (que tem máscara e giro 3D) faz o Safari apagar o pacote inteiro.
const HIDDEN_IN = '.pouch.rx-kv';
function park(host) { host.classList.add('rx-rg-off'); host.classList.remove('rx-rg-on'); host.querySelector(':scope > canvas.rx-rg')?.remove(); }

function mount(host) {
  if (host.closest(HIDDEN_IN)) { park(host); return; }
  if (host.querySelector(':scope > canvas.rx-rg')) return;
  const cv = document.createElement('canvas');
  cv.className = 'rx-rg'; cv.width = cv.height = 32;
  cv.setAttribute('aria-hidden', 'true');
  host.classList.add('rx-rg-on');
  host.append(cv);
  const it = { host, cv, ctx: cv.getContext('2d'), pal: palette(tintFor(host)), dx: 0, dy: 0, shut: false,
    follow: !host.closest('.brand, .header'), nextBlink: performance.now() + 1500 + Math.random() * 3500 };
  items.add(it);
  fit(it); draw(it);
  ro.observe(host);
}

const ro = new ResizeObserver(es => { for (const e of es) for (const it of items) if (it.host === e.target) fit(it); });

function scan() {
  for (const it of [...items]) {
    if (!it.host.isConnected || it.host.closest(HIDDEN_IN)) { items.delete(it); ro.unobserve(it.host); if (it.host.isConnected) park(it.host); continue; }
    if (!it.cv.isConnected || it.cv.parentNode !== it.host) { it.host.append(it.cv); it.host.classList.add('rx-rg-on'); }
  }
  document.querySelectorAll('.mascot').forEach(mount);
}

function look(it) {
  if (!it.follow || !pointer) return { dx: 0, dy: 0 };
  const r = it.cv.getBoundingClientRect();
  if (!r.width) return { dx: it.dx, dy: it.dy };
  const cx = r.left + r.width / 2, cy = r.top + r.height * .45;
  const sc = Math.max(r.width, 160);
  let vx = (pointer.x - cx) / sc, vy = (pointer.y - cy) / sc;
  const d = Math.hypot(vx, vy);
  if (d > 1e-6) { const k = Math.tanh(d * 1.4) / d; vx *= k; vy *= k; }
  return { dx: Math.round(vx * REACH * 8) / 8, dy: Math.round(vy * REACH * 8) / 8 };
}

function tick(now) {
  requestAnimationFrame(tick);
  for (const it of items) {
    let change = false;
    if (dirty || !pointer) {
      const { dx, dy } = look(it);
      if (dx !== it.dx || dy !== it.dy) { it.dx = dx; it.dy = dy; change = true; }
    }
    if (!reduce) {
      if (!it.shut && now >= it.nextBlink) { it.shut = true; it.openAt = now + 110; change = true; }
      else if (it.shut && now >= it.openAt) {
        it.shut = false; change = true;
        // às vezes pisca duas vezes seguidas
        it.nextBlink = now + (Math.random() < .2 ? 180 : 2500 + Math.random() * 4000);
      }
    }
    if (change) draw(it);
  }
  dirty = false;
}

const css = document.createElement('style');
css.textContent = `
.mascot.rx-rg-on { display: grid !important; place-items: center; overflow: visible !important; }
.mascot.rx-rg-on > :not(canvas.rx-rg), .mascot.rx-rg-off > * { display: none !important; }
.mascot > canvas.rx-rg { grid-area: 1 / 1; flex: none; filter: none !important; pointer-events: none; }
`;
document.head.append(css);

const setPointer = e => { pointer = { x: e.clientX, y: e.clientY }; dirty = true; };
addEventListener('pointermove', setPointer, { passive: true });
addEventListener('pointerdown', setPointer, { passive: true });
addEventListener('scroll', () => { dirty = true; }, { passive: true });
document.addEventListener('pointerleave', () => { pointer = null; dirty = true; });
addEventListener('blur', () => { pointer = null; dirty = true; });

new MutationObserver(() => { clearTimeout(scan.t); scan.t = setTimeout(scan, 30); })
  .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
addEventListener('resize', () => items.forEach(fit));
scan();
requestAnimationFrame(tick);
