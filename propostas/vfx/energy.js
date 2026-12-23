// Rasgou VFX — "ataque de energia" na abertura (versão holo).
// Três momentos, todos na cor do pacote:
//   beam()  ao rasgar: um feixe de energia sai da boca do pacote e sobe, com raios em volta;
//   charge() antes de virar: a energia se junta numa esfera em volta da carta (miolo escuro,
//            borda acesa e raios estalando na superfície, como uma bola de energia);
//   blast() ao virar: a esfera estoura — onda de choque, raios para fora, riscos de velocidade
//            e cortes em arco; depois fica uma aura() pulsando em volta da carta.
// A força (0 Comum … 4 Mítico) muda a quantidade de raios, anéis, espirais, cortes e o tremor:
// quanto mais rara, mais cheio de detalhes. Mítico ganha um brilho arco-íris por cima.
// Dois canvas fixos na tela: um atrás da carta (feixe, esfera, anéis) e um na frente (raios e
// cortes finos, que não tampam a carta). Só desenha enquanto há efeito vivo.

import { THEMES, themeOf, spawn, step, draw as drawPart, ringPath } from './themes.js';

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeOut = t => 1 - (1 - t) ** 3;
function rgb(hex) { const n = parseInt(String(hex).replace('#', '').slice(0, 6), 16) || 0xA46BFF; return [n >> 16, n >> 8 & 255, n & 255]; }
const mixc = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${clamp(a, 0, 1)})`;
const hsl = (h, a) => `hsla(${h},100%,68%,${clamp(a, 0, 1)})`;

// quanto de cada detalhe por raridade
const LV = [
  //  raios  anéis espirais cortes riscos tremor  arcos da esfera  rastro
  { bolts: 2,  rings: 1, spirals: 0, slashes: 0, streaks: 10, shake: 0,  arcs: 2,  sparks: 14 },
  { bolts: 4,  rings: 2, spirals: 1, slashes: 0, streaks: 18, shake: 3,  arcs: 3,  sparks: 22 },
  { bolts: 6,  rings: 2, spirals: 2, slashes: 2, streaks: 28, shake: 6,  arcs: 5,  sparks: 34 },
  { bolts: 9,  rings: 3, spirals: 3, slashes: 4, streaks: 40, shake: 9,  arcs: 7,  sparks: 48 },
  { bolts: 12, rings: 4, spirals: 4, slashes: 6, streaks: 56, shake: 12, arcs: 10, sparks: 64 },
];

// raio em zigue-zague entre dois pontos (deslocamento do ponto médio), com galhos
function boltPath(x1, y1, x2, y2, rough, depth = 5) {
  let pts = [[x1, y1], [x2, y2]];
  let off = rough;
  for (let d = 0; d < depth; d++) {
    const next = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const mx = (ax + bx) / 2, my = (ay + by) / 2, dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1;
      const o = rnd(-off, off);
      next.push([mx - dy / l * o, my + dx / l * o], pts[i + 1]);
    }
    pts = next; off *= .55;
  }
  return pts;
}
function strokePath(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); }
// raio aceso: halo largo na cor, meio claro, miolo branco
function drawBolt(c, pts, w, col, a) {
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = rgba(col, .18 * a); c.lineWidth = w * 7; strokePath(c, pts);
  c.strokeStyle = rgba(col, .55 * a); c.lineWidth = w * 2.6; strokePath(c, pts);
  c.strokeStyle = `rgba(255,255,255,${.95 * a})`; c.lineWidth = w; strokePath(c, pts);
}
function glow(c, x, y, r, col, a, inner = 0) {
  const g = c.createRadialGradient(x, y, r * inner, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}

export function createEnergy({ color = '#A46BFF', reduced = false } = {}) {
  const C = rgb(color), LIGHT = mixc(C, [255, 255, 255], .55), DARK = mixc(C, [8, 4, 24], .78), HOT = mixc(C, [255, 255, 255], .82);
  // tema do estouro pela cor do pacote (fogo, água, raio, planta, terra, psíquico, sombra, cristal, metal)
  const THEME = themeOf(C), TH = THEMES[THEME], TP = TH.pal.map(rgb);
  const runParts = (list, c, dt) => { for (let i = list.length - 1; i >= 0; i--) { const q = list[i]; if (!step(q, dt)) { list.splice(i, 1); continue; } drawPart(c, q, TH.pal); } c.globalAlpha = 1; c.globalCompositeOperation = 'lighter'; };
  const mk = z => { const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = `position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;pointer-events:none;z-index:${z}`; document.body.append(cv); return cv; };
  // atrás: mesma camada do fundo (.bg, z -1), mas depois dele no DOM — fica por cima do fundo e por baixo do palco,
  // sem mexer na ordem do palco (antes ele subia o palco e a tira do rasgo tampava os botões)
  const back = mk(-1), front = mk(19);
  const stage = document.getElementById('stage');
  const bc = back.getContext('2d'), fc = front.getContext('2d');
  let W = 0, H = 0, DPR = 1;
  const size = () => { DPR = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    for (const cv of [back, front]) { cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); } };
  size(); addEventListener('resize', size);

  const fxs = []; let raf = 0, last = 0, shakeAmp = 0;
  const shakeEl = document.querySelector('.stage-wrap') || stage;
  function loop(now) {
    const dt = Math.min(50, now - (last || now)); last = now;
    for (const c of [bc, fc]) { c.setTransform(DPR, 0, 0, DPR, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'lighter'; }
    for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i]; f.t += dt; if (f.draw(f.t, dt) === false || (f.dur && f.t > f.dur)) fxs.splice(i, 1); }
    if (shakeEl) {
      if (shakeAmp > .3 && !reduced) { shakeEl.style.translate = `${rnd(-shakeAmp, shakeAmp)}px ${rnd(-shakeAmp, shakeAmp) * .7}px`; shakeAmp *= .9; }
      else if (shakeEl.style.translate) { shakeEl.style.translate = ''; shakeAmp = 0; }
    }
    if (fxs.length) raf = requestAnimationFrame(loop); else { raf = 0; last = 0; for (const c of [bc, fc]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, back.width, back.height); } }
  }
  const add = f => { f.t = 0; fxs.push(f); if (!raf) raf = requestAnimationFrame(loop); return f; };
  const rect = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, top: r.top }; };
  const lv = n => LV[clamp(n | 0, 0, 4)];

  /** feixes saindo da boca do pacote em várias direções, que depois giram até a carta sair (x, y = boca; w = largura do pacote) */
  function beam({ x, y, w, dur = 2300, level = 0 }) {
    const L = lv(level), n = 5 + level * 2, reach = Math.hypot(W, H);
    const rays = Array.from({ length: n }, (_, i) => ({ a: i / n * TAU + rnd(-.18, .18), len: rnd(.55, 1), wid: rnd(.7, 1.25), ph: rnd(0, TAU) }));
    const sparks = Array.from({ length: L.sparks }, () => ({ a: rnd(0, TAU), d: rnd(0, 1), v: rnd(.5, 1.3), s: rnd(1, 2.6) }));
    let spin = 0, bolts = [], nextBolt = 0;
    return add({ dur, draw(t, dt) {
      const k = t / dur, grow = easeOut(clamp(k / .16, 0, 1)), fade = 1 - clamp((k - .7) / .3, 0, 1);
      // começa parado; a partir de ~20% acelera o giro (mais rápido nas raridades altas)
      const speed = clamp((k - .18) / .4, 0, 1) ** 2 * (.0032 + level * .0007);
      spin += speed * dt;
      const base = w * (.16 + level * .02);
      for (const r of rays) {
        const a = r.a + spin, len = reach * r.len * grow, bw = base * r.wid * (1 + Math.sin(t * .02 + r.ph) * .12) * (.6 + .4 * fade);
        const cx = Math.cos(a), cy = Math.sin(a), px = -cy, py = cx, ex = x + cx * len, ey = y + cy * len;
        // feixe em cunha: fino na boca do pacote, abrindo para fora; halo, corpo e miolo
        for (const [mul, col, al] of [[3, C, .12], [1.7, C, .28], [.9, LIGHT, .5], [.3, [255, 255, 255], .85]]) {
          const g = bc.createLinearGradient(x, y, ex, ey);
          g.addColorStop(0, rgba(col, al * fade)); g.addColorStop(.55, rgba(col, al * .55 * fade)); g.addColorStop(1, rgba(col, 0));
          bc.fillStyle = g; bc.beginPath();
          bc.moveTo(x + px * bw * mul * .12, y + py * bw * mul * .12);
          bc.lineTo(ex + px * bw * mul * 2.2, ey + py * bw * mul * 2.2); bc.lineTo(ex - px * bw * mul * 2.2, ey - py * bw * mul * 2.2);
          bc.lineTo(x - px * bw * mul * .12, y - py * bw * mul * .12); bc.fill();
        }
      }
      glow(bc, x, y, w * (.9 + level * .1), C, .6 * fade);              // clarão na boca do pacote
      glow(bc, x, y, w * .35, [255, 255, 255], .75 * fade);
      // anel de energia girando na boca (Incomum para cima)
      for (let s = 0; s < L.spirals; s++) {
        const rr = w * (.35 + s * .14);
        bc.strokeStyle = rgba(s % 2 ? HOT : LIGHT, .5 * fade * grow); bc.lineWidth = 2 + level * .4;
        bc.beginPath(); bc.ellipse(x, y, rr, rr * .55, 0, spin * (s % 2 ? -1.5 : 1.5) + s, spin * (s % 2 ? -1.5 : 1.5) + s + Math.PI * 1.2); bc.stroke();
      }
      // faíscas correndo pelos feixes
      for (const p of sparks) { p.d += p.v * .01; if (p.d > 1) { p.d = 0; p.a = rays[(Math.random() * n) | 0].a; }
        const d = reach * .45 * p.d * grow, a = p.a + spin;
        bc.fillStyle = rgba(HOT, .9 * fade * (1 - p.d)); bc.beginPath(); bc.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, p.s, 0, TAU); bc.fill(); }
      // raios estalando ao longo dos feixes (na frente)
      if (t > nextBolt && fade > .2) { nextBolt = t + rnd(60, 120) - level * 8;
        bolts = Array.from({ length: Math.ceil(L.bolts / 2) }, () => { const r = rays[(Math.random() * n) | 0], a = r.a + spin, d1 = rnd(.08, .3) * reach * grow, d2 = d1 + rnd(60, 170);
          return boltPath(x + Math.cos(a) * d1, y + Math.sin(a) * d1, x + Math.cos(a + rnd(-.15, .15)) * d2, y + Math.sin(a + rnd(-.15, .15)) * d2, 22 + level * 4, 4); }); }
      for (const b of bolts) drawBolt(fc, b, 1.3 + level * .25, C, .8 * fade);
      if (level >= 2) shakeAmp = Math.max(shakeAmp, L.shake * .15 * grow * fade);
    } });
  }

  /** a energia se junta numa esfera em volta da carta (el = carta) */
  function charge({ el, dur = 600, level = 0 }) {
    const L = lv(level); let arcs = [], nextArc = 0;
    const pulls = Array.from({ length: 10 + L.streaks }, () => ({ a: rnd(0, TAU), d: rnd(.9, 1.8), v: rnd(.6, 1.3) }));
    const parts = []; let nextPart = 0;
    return add({ dur: dur + 160, draw(t, dt) {
      const { x, y, w, h } = rect(el), R = Math.max(w, h) * (.62 + level * .05), k = clamp(t / dur, 0, 1), g = easeOut(k), r = R * (.35 + .65 * g);
      const pulse = 1 + Math.sin(t * .045) * .04 * (1 + level * .3);
      // esfera: borda acesa, miolo escuro (fica atrás da carta, aparece em volta dela)
      glow(bc, x, y, r * 1.6 * pulse, C, .32 * g);
      const sg = bc.createRadialGradient(x, y, r * .2, x, y, r * pulse);
      sg.addColorStop(0, rgba(DARK, .0)); sg.addColorStop(.62, rgba(DARK, .35 * g)); sg.addColorStop(.86, rgba(C, .55 * g)); sg.addColorStop(.97, rgba(HOT, .85 * g)); sg.addColorStop(1, rgba(C, 0));
      bc.fillStyle = sg; bc.beginPath(); bc.arc(x, y, r * pulse, 0, TAU); bc.fill();
      // energia sendo puxada para dentro
      bc.lineCap = 'round';
      for (const p of pulls) { p.d -= p.v * .012 * (1 + level * .15); if (p.d < .45) { p.d = rnd(1.3, 1.9); p.a = rnd(0, TAU); }
        const x1 = x + Math.cos(p.a) * R * p.d, y1 = y + Math.sin(p.a) * R * p.d, x2 = x + Math.cos(p.a) * R * (p.d + .18), y2 = y + Math.sin(p.a) * R * (p.d + .18);
        bc.strokeStyle = rgba(LIGHT, .7 * g); bc.lineWidth = 2; bc.beginPath(); bc.moveTo(x1, y1); bc.lineTo(x2, y2); bc.stroke(); }
      // arcos estalando na superfície (na frente da carta, finos)
      if (t > nextArc) { nextArc = t + rnd(40, 90) - level * 6;
        arcs = Array.from({ length: L.arcs }, () => { const a = rnd(0, TAU), b = a + rnd(.4, 1.3) * (Math.random() < .5 ? -1 : 1);
          return boltPath(x + Math.cos(a) * r, y + Math.sin(a) * r * .95, x + Math.cos(b) * r, y + Math.sin(b) * r * .95, r * .16, 4); }); }
      if (TH.bolts) for (const p of arcs) drawBolt(fc, p, 1.2 + level * .2, C, .9 * g);
      // elementos do tema sendo sugados para a esfera (chamas, gotas, folhas, pedras…)
      if (t > nextPart && t < dur) { nextPart = t + 110 - level * 15;
        for (let i = 0; i < 1 + level; i++) { const a = rnd(0, TAU), q = spawn(THEME, x, y, R, a, 0, level), d = R * rnd(1.15, 1.6), sp = R * .02;
          q.x = x + Math.cos(a) * d; q.y = y + Math.sin(a) * d * .9; q.vx = -Math.cos(a) * sp; q.vy = -Math.sin(a) * sp; q.g = 0; q.drag = 1; q.orbit = 0; q.life = d / sp * 16.7 * .75; parts.push(q); } }
      runParts(parts, fc, dt);
      if (level >= 2) shakeAmp = Math.max(shakeAmp, L.shake * .25 * g);
    } });
  }

  /** a esfera estoura quando a carta vira */
  function blast({ el, level = 0 }) {
    const L = lv(level), dur = 900 + level * 260, rain = level >= 4;
    const { x, y, w, h } = rect(el), R = Math.max(w, h);
    shakeAmp = L.shake;
    const nb = Math.round(L.bolts * TH.bolts);
    const np = Math.round(16 + level * 22);
    const parts = Array.from({ length: np }, (_, i) => spawn(THEME, x, y, R, i / np * TAU + rnd(-.2, .2), R * .016 * (1 + level * .22), level));
    const bolts = Array.from({ length: nb }, (_, i) => { const a = i / L.bolts * TAU + rnd(-.25, .25), l = R * rnd(.7, 1.3) * (1 + level * .12);
      return { pts: boltPath(x + Math.cos(a) * R * .3, y + Math.sin(a) * R * .3, x + Math.cos(a) * l, y + Math.sin(a) * l, R * .12, 5), life: rnd(.35, .6) }; });
    const wide = TH.ring === 'dust' || TH.ring === 'smoke';
    const streaks = Array.from({ length: L.streaks }, () => ({ a: rnd(0, TAU), d: rnd(.35, .7), v: rnd(1.4, 3), l: rnd(.12, .35) }));
    const slashes = Array.from({ length: L.slashes }, (_, i) => ({ a: rnd(0, TAU), span: rnd(1.6, 2.6), r: R * rnd(.55, .9), dir: i % 2 ? 1 : -1, delay: i * 70 }));
    return add({ dur: dur + 500, draw(t, dt) {
      const k = Math.min(1, t / dur), f = 1 - k;
      const hue = (t * .25) % 360;
      // clarão inicial
      if (t < 380) { const q = 1 - t / 380; glow(bc, x, y, R * (1.2 + level * .25), C, .6 * q); glow(bc, x, y, R * (.9 + level * .15), TP[1], .45 * q); glow(bc, x, y, R * .7, [255, 255, 255], .8 * q * q); }
      // ondas de choque
      for (let i = 0; i < L.rings; i++) { const ki = clamp((t - i * 110) / (dur * .7), 0, 1); if (!ki || ki >= 1) continue;
        const rr = R * (.4 + easeOut(ki) * (1.6 + level * .35 + i * .3)), a = (1 - ki) * .9;
        // anel no estilo do tema (ondulado na água, serrilhado no raio, labaredas no fogo, poeira na terra…)
        bc.lineWidth = ((wide ? 34 : 10) + level * 3) * (1 - ki) + 1.5;
        bc.strokeStyle = rain && i % 2 ? hsl((hue + i * 70) % 360, a) : rgba(TP[i % 2 ? 1 : 2], a * (wide ? .45 : 1));
        bc.lineJoin = 'round'; ringPath(bc, TH.ring, x, y, rr, t); bc.stroke();
        if (!wide) { bc.lineWidth = 2; bc.strokeStyle = rgba(TP[0], a * .8); ringPath(bc, TH.ring, x, y, rr, t); bc.stroke(); } }
      // riscos de velocidade saindo do centro
      bc.lineCap = 'round';
      for (const s of streaks) { s.d += s.v * .02; const d1 = R * s.d, d2 = R * (s.d + s.l), a = f * .8;
        bc.strokeStyle = rain && Math.random() < .3 ? hsl(rnd(0, 360), a) : rgba(TP[1], a); bc.lineWidth = 2 + level * .4;
        bc.beginPath(); bc.moveTo(x + Math.cos(s.a) * d1, y + Math.sin(s.a) * d1); bc.lineTo(x + Math.cos(s.a) * d2, y + Math.sin(s.a) * d2); bc.stroke(); }
      // raios para fora (na frente, finos)
      for (const b of bolts) { const q = 1 - clamp(t / (dur * b.life), 0, 1); if (q > 0) drawBolt(fc, b.pts, 1.6 + level * .3, C, q); }
      // cortes em arco girando em volta da carta (Raro para cima)
      for (const s of slashes) { const ks = clamp((t - s.delay) / (dur * .55), 0, 1); if (!ks || ks >= 1) continue;
        const a0 = s.a + s.dir * ks * 1.4, a1 = a0 + s.dir * s.span * easeOut(Math.min(1, ks * 2)), q = 1 - ks;
        for (const [lw, col, al] of [[14 + level * 3, TP[2], .25], [6, TP[1], .6], [2.2, [255, 255, 255], .95]]) {
          fc.lineWidth = lw * q + .5; fc.strokeStyle = rgba(col, al * q); fc.beginPath();
          fc.ellipse(x, y, s.r * (1 + ks * .35), s.r * (1 + ks * .35) * .9, 0, Math.min(a0, a1), Math.max(a0, a1)); fc.stroke(); } }
      // elementos do tema voando para fora
      runParts(parts, fc, dt);
    } });
  }

  /** aura que fica pulsando em volta da carta revelada (raros ganham raiozinhos de vez em quando) */
  function aura({ el, level = 0 }) {
    const L = lv(level); let arcs = [], nextArc = 0, nextPart = 400; const parts = [];
    return add({ dur: 0, draw(t, dt) {
      const { x, y, w, h } = rect(el), R = Math.max(w, h) * .62, k = clamp(t / 600, 0, 1), p = .75 + Math.sin(t * .0025) * .25;
      glow(bc, x, y, R * (1.05 + level * .07) * (1 + p * .05), C, (.14 + level * .045) * k * p);
      if (level >= 1 && t > nextPart) { nextPart = t + 520 - level * 90;     // de vez em quando um elemento do tema solto em volta
        const a = rnd(0, TAU), q = spawn(THEME, x, y, R, a, R * .004, level); q.x = x + Math.cos(a) * R * .62; q.y = y + Math.sin(a) * R * .62; q.life = rnd(1200, 1900); q.s *= .75; parts.push(q); }
      runParts(parts, fc, dt);
      if (level < 2 || !TH.bolts) return;
      if (t > nextArc) { nextArc = t + rnd(900, 1600) - level * 200; const n = level - 1;
        arcs = Array.from({ length: n }, () => { const a = rnd(0, TAU), b = a + rnd(.3, .7);
          return { pts: boltPath(x + Math.cos(a) * R * .85, y + Math.sin(a) * R * .9, x + Math.cos(b) * R * .85, y + Math.sin(b) * R * .9, R * .1, 4), t0: t }; }); }
      for (const a of arcs) { const q = 1 - (t - a.t0) / 220; if (q > 0) drawBolt(fc, a.pts, 1.1, C, q * k); }
    } });
  }

  function clear() { fxs.length = 0; shakeAmp = 0; if (shakeEl) shakeEl.style.translate = ''; }
  return { beam, charge, blast, aura, clear, rect, theme: THEME };
}
