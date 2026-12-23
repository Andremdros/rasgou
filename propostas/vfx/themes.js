// Rasgou VFX — temas do estouro da carta, escolhidos pela cor do pacote.
// fogo · água · raio · planta · terra · psíquico · sombra · cristal · metal
// Cada tema tem paleta, estilo do anel de choque e partículas próprias (chamas, gotas, folhas,
// pedras, cacos…). A quantidade cresce com a raridade (level 0–4).
// ?tema=fogo na URL da abertura força um tema (para testar).

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];

function hueSat([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, mx ? d / mx : 0];
}

export const THEMES = {
  fogo:     { pal: ['#FFF6C2', '#FFC93A', '#FF7A1F', '#E8321B'], ring: 'flame',  bolts: 0,  kinds: ['flame', 'flame', 'ember'], grav: -.05 },
  agua:     { pal: ['#F0FCFF', '#9BE9FF', '#3BB4FF', '#1F6FE0'], ring: 'wave',   bolts: 0,  kinds: ['drop', 'drop', 'bubble'],  grav: .16 },
  raio:     { pal: ['#FFFFFF', '#FFF59A', '#FFD93D', '#FFB21E'], ring: 'jagged', bolts: 1.6, kinds: ['zap', 'ember'],          grav: 0 },
  planta:   { pal: ['#E4FFB0', '#8EE67C', '#36B556', '#1E7F3C'], ring: 'vine',   bolts: 0,  kinds: ['leaf', 'leaf', 'ember'],  grav: .03 },
  terra:    { pal: ['#F2D9B0', '#C8915A', '#8A5A33', '#563621'], ring: 'dust',   bolts: 0,  kinds: ['rock', 'rock', 'dust'],   grav: .22 },
  psiquico: { pal: ['#FFFFFF', '#D7C8FF', '#9B7BFF', '#FF8AD8'], ring: 'wave',   bolts: .5, kinds: ['orb', 'glyph'],          grav: 0 },
  sombra:   { pal: ['#EBD6FF', '#A66BFF', '#5A2AA8', '#1E0D3D'], ring: 'smoke',  bolts: .6, kinds: ['smoke', 'smoke', 'orb'],  grav: -.02 },
  cristal:  { pal: ['#FFFFFF', '#FFD6F0', '#FF8CCB', '#BDEFFF'], ring: 'jagged', bolts: 0,  kinds: ['shard', 'shard', 'star'], grav: .05 },
  metal:    { pal: ['#FFFFFF', '#EEF1F8', '#B4BCCF', '#6F7A94'], ring: 'gear',   bolts: 0,  kinds: ['blade', 'blade', 'star'], grav: .12 },
};

/** tema pela cor do pacote (r, g, b) */
export function themeOf(c) {
  const forced = new URLSearchParams(location.search).get('tema');
  if (forced && THEMES[forced]) return forced;
  const [h, s] = hueSat(c);
  if (s < .32) return 'metal';
  if (h < 22 || h >= 340) return 'fogo';
  if (h < 42) return 'terra';
  if (h < 92) return 'raio';
  if (h < 162) return 'planta';
  if (h < 216) return 'agua';
  if (h < 262) return 'psiquico';
  if (h < 318) return 'sombra';
  return 'cristal';
}

/** partícula saindo do centro (x, y) em direção a; R = tamanho da carta */
export function spawn(theme, x, y, R, a, speed, level) {
  const T = THEMES[theme], kind = pick(T.kinds), s = R * rnd(.045, .085) * (1 + level * .1);
  const sp = speed * rnd(.6, 1.25);
  const p = { kind, x: x + Math.cos(a) * R * .38, y: y + Math.sin(a) * R * .38, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
    g: T.grav, drag: .965, rot: rnd(0, TAU), vr: rnd(-.12, .12), s, age: 0, life: rnd(700, 1300) + level * 120, col: pick(T.pal) };
  if (kind === 'rock') { p.verts = Array.from({ length: 7 }, (_, i) => [Math.cos(i / 7 * TAU) * rnd(.7, 1.15), Math.sin(i / 7 * TAU) * rnd(.7, 1.15)]); p.s *= 1.3; p.drag = .975; }
  if (kind === 'dust' || kind === 'smoke') { p.s *= 3.2; p.vx *= .45; p.vy *= .45; p.vr *= .3; }
  if (kind === 'bubble') { p.g = -.04; p.s *= .7; }
  if (kind === 'ember') { p.s *= .35; p.g = THEMES[theme].grav < 0 ? -.07 : .02; }
  if (kind === 'glyph' || kind === 'orb') { p.orbit = rnd(.02, .05) * (Math.random() < .5 ? -1 : 1); p.cx = x; p.cy = y; }
  return p;
}

export function step(p, dt) {
  const f = dt / 16.7;
  if (p.orbit) {                                    // psíquico: gira em volta do centro enquanto se afasta
    const dx = p.x - p.cx, dy = p.y - p.cy, a = Math.atan2(dy, dx) + p.orbit * f, d = Math.hypot(dx, dy) + Math.hypot(p.vx, p.vy) * .6 * f;
    p.x = p.cx + Math.cos(a) * d; p.y = p.cy + Math.sin(a) * d; p.vx *= .97; p.vy *= .97;
  } else {
    p.vx *= p.drag ** f; p.vy = p.vy * p.drag ** f + p.g * f; p.x += p.vx * f; p.y += p.vy * f;
  }
  p.rot += p.vr * f; p.age += dt;
  return p.age < p.life;
}

const hex = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };

export function draw(c, p, pal) {
  const k = p.age / p.life, a = Math.max(0, 1 - k) ** 1.2, s = p.s;
  c.save(); c.translate(p.x, p.y); c.globalCompositeOperation = 'source-over';
  const ang = Math.atan2(p.vy, p.vx);
  switch (p.kind) {
    case 'flame': {                                 // língua de fogo apontando para trás do movimento
      c.globalCompositeOperation = 'lighter'; c.rotate(ang + Math.PI);
      const l = s * (2.6 - k * 1.2), g = c.createLinearGradient(0, 0, l, 0);
      g.addColorStop(0, hex(pal[0], .95 * a)); g.addColorStop(.35, hex(pal[1], .8 * a)); g.addColorStop(.75, hex(pal[2], .5 * a)); g.addColorStop(1, hex(pal[3], 0));
      c.fillStyle = g; c.beginPath(); c.moveTo(-s * .6, 0); c.quadraticCurveTo(l * .3, -s * .9, l, Math.sin(p.rot * 3) * s * .4); c.quadraticCurveTo(l * .3, s * .9, -s * .6, 0); c.fill(); break; }
    case 'ember': c.globalCompositeOperation = 'lighter'; c.fillStyle = hex(pal[1], a); c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fill();
      c.fillStyle = hex(pal[0], a); c.beginPath(); c.arc(0, 0, s * .45, 0, TAU); c.fill(); break;
    case 'drop': {                                  // gota esticada no sentido do movimento
      c.rotate(ang); c.globalAlpha = a; const l = s * (1.6 + Math.hypot(p.vx, p.vy) * .08);
      const g = c.createLinearGradient(-l, 0, s, 0); g.addColorStop(0, hex(pal[2], .2)); g.addColorStop(1, hex(pal[1], .95));
      c.fillStyle = g; c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -s, s, 0); c.quadraticCurveTo(0, s, -l, 0); c.fill();
      c.fillStyle = hex(pal[0], .9); c.beginPath(); c.arc(s * .25, -s * .3, s * .25, 0, TAU); c.fill(); break; }
    case 'bubble': c.globalAlpha = a; c.strokeStyle = hex(pal[0], .85); c.lineWidth = Math.max(1, s * .18); c.beginPath(); c.arc(0, 0, s, 0, TAU); c.stroke();
      c.fillStyle = hex(pal[1], .2); c.fill(); c.fillStyle = hex(pal[0], .9); c.beginPath(); c.arc(-s * .35, -s * .35, s * .22, 0, TAU); c.fill(); break;
    case 'leaf': {
      c.rotate(p.rot); c.globalAlpha = a; c.fillStyle = p.col === pal[0] ? pal[1] : p.col;
      c.beginPath(); c.moveTo(-s * 1.4, 0); c.quadraticCurveTo(0, -s * .9, s * 1.4, 0); c.quadraticCurveTo(0, s * .9, -s * 1.4, 0); c.fill();
      c.strokeStyle = hex(pal[0], .8); c.lineWidth = Math.max(1, s * .12); c.beginPath(); c.moveTo(-s * 1.2, 0); c.lineTo(s * 1.2, 0); c.stroke(); break; }
    case 'rock': {
      c.rotate(p.rot); c.globalAlpha = Math.min(1, a * 1.4); c.fillStyle = pick([pal[2], pal[3], pal[2]]) && p.col === pal[0] ? pal[2] : p.col;
      c.beginPath(); p.verts.forEach(([vx, vy], i) => i ? c.lineTo(vx * s, vy * s) : c.moveTo(vx * s, vy * s)); c.closePath(); c.fill();
      c.strokeStyle = hex(pal[0], .55); c.lineWidth = Math.max(1, s * .14); c.beginPath(); c.moveTo(p.verts[5][0] * s, p.verts[5][1] * s); c.lineTo(p.verts[6][0] * s, p.verts[6][1] * s); c.lineTo(p.verts[0][0] * s, p.verts[0][1] * s); c.stroke(); break; }
    case 'dust': case 'smoke': {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, s * (1 + k * .8));
      const col = p.kind === 'dust' ? pal[1] : pal[3], rim = p.kind === 'smoke' ? pal[1] : pal[2];
      g.addColorStop(0, hex(col, .55 * a)); g.addColorStop(.7, hex(rim, .25 * a)); g.addColorStop(1, hex(rim, 0));
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * (1 + k * .8), 0, TAU); c.fill(); break; }
    case 'shard': {                                 // caco de cristal translúcido com borda branca
      c.globalCompositeOperation = 'lighter'; c.rotate(ang); const l = s * 2.4;
      c.fillStyle = hex(p.col === pal[0] ? pal[2] : p.col, .55 * a); c.beginPath(); c.moveTo(l, 0); c.lineTo(0, -s * .5); c.lineTo(-l * .5, 0); c.lineTo(0, s * .5); c.closePath(); c.fill();
      c.strokeStyle = hex(pal[0], .9 * a); c.lineWidth = 1.2; c.stroke(); break; }
    case 'blade': {                                 // lasca de metal com reflexo
      c.rotate(p.rot); c.globalAlpha = a; const g = c.createLinearGradient(-s, -s, s, s);
      g.addColorStop(0, pal[3]); g.addColorStop(.45, pal[1]); g.addColorStop(.55, '#FFFFFF'); g.addColorStop(1, pal[2]);
      c.fillStyle = g; c.beginPath(); c.moveTo(s * 1.8, 0); c.lineTo(-s * .8, -s * .7); c.lineTo(-s * .5, s * .6); c.closePath(); c.fill(); break; }
    case 'star': c.globalCompositeOperation = 'lighter'; c.rotate(p.rot); c.fillStyle = hex(pal[0], a);
      c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * .3 : s * 1.3, t = i / 8 * TAU; c.lineTo(Math.cos(t) * r, Math.sin(t) * r); } c.fill(); break;
    case 'orb': c.globalCompositeOperation = 'lighter'; { const g = c.createRadialGradient(0, 0, 0, 0, 0, s * 1.6);
      g.addColorStop(0, hex(pal[0], .9 * a)); g.addColorStop(.4, hex(pal[2], .6 * a)); g.addColorStop(1, hex(pal[2], 0)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 1.6, 0, TAU); c.fill(); } break;
    case 'glyph': c.globalCompositeOperation = 'lighter'; c.rotate(p.rot); c.strokeStyle = hex(pal[1], .9 * a); c.lineWidth = Math.max(1.2, s * .15);
      c.beginPath(); c.arc(0, 0, s, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-s * .6, 0); c.lineTo(s * .6, 0); c.moveTo(0, -s * .6); c.lineTo(0, s * .6); c.stroke(); break;
    case 'zap': {                                    // pedacinho de raio
      c.globalCompositeOperation = 'lighter'; c.rotate(ang); c.strokeStyle = hex(pal[1], a); c.lineWidth = Math.max(1.5, s * .25); c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-s * 1.6, 0); c.lineTo(-s * .4, -s * .6); c.lineTo(s * .2, s * .4); c.lineTo(s * 1.6, -s * .2); c.stroke();
      c.strokeStyle = hex(pal[0], a); c.lineWidth = Math.max(1, s * .1); c.stroke(); break; }
  }
  c.restore();
}

/** contorno do anel de choque no estilo do tema */
export function ringPath(c, style, x, y, r, t) {
  c.beginPath();
  const n = 96;
  for (let i = 0; i <= n; i++) {
    const a = i / n * TAU; let rr = r;
    if (style === 'wave') rr = r * (1 + Math.sin(a * 9 + t * .012) * .035);
    else if (style === 'jagged') rr = r * (1 + ((i * 7919) % 13 / 13 - .5) * .12);
    else if (style === 'flame') rr = r * (1 + Math.max(0, Math.sin(a * 11 + t * .02)) * .09);
    else if (style === 'vine') rr = r * (1 + Math.sin(a * 5 + t * .006) * .06);
    else if (style === 'gear') rr = r * (Math.sin(a * 18) > 0 ? 1.04 : .98);
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * .92;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
}
