// Rasgou VFX — partículas em canvas 2D (faíscas, estrelas, pixels, confete, brasas).
// As posições são relativas a um elemento "palco" (0..1 em x e y), e o canvas
// pode ser maior que o palco para as faíscas saírem das bordas.

const TAU = Math.PI * 2;

function star(ctx, s) {
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.quadraticCurveTo(0, 0, s, 0); ctx.quadraticCurveTo(0, 0, 0, s);
  ctx.quadraticCurveTo(0, 0, -s, 0); ctx.quadraticCurveTo(0, 0, 0, -s); ctx.fill();
}

/**
 * @param {HTMLCanvasElement} canvas  camada das partículas
 * @param {HTMLElement} stage         referência para as coordenadas 0..1
 * @param {{colors?: string[], shape?: 'stars'|'pixel'|'confetti'|'embers'|'chip', reduced?: boolean}} opts
 */
export function createParticles(canvas, stage, { colors = ['#FFFFFF'], shape = 'stars', reduced = false } = {}) {
  const ctx = canvas.getContext('2d');
  let parts = [], raf = 0, W = 0, H = 0;
  const look = { colors, shape };

  function size() {
    const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height; canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  size(); addEventListener('resize', size);

  function at(px, py) {
    const s = stage.getBoundingClientRect(), f = canvas.getBoundingClientRect();
    return [s.left - f.left + px * s.width, s.top - f.top + py * s.height];
  }

  function emit(px, py, n, { speed = 4, up = 0, spread = TAU, dir = 0, size = [2, 6], life = [40, 80], grav = .12, colors, shape } = {}) {
    if (reduced) n = Math.ceil(n / 4);
    const [x, y] = at(px, py), cs = colors || look.colors, sh = shape || look.shape;
    for (let i = 0; i < n; i++) {
      const a = dir + (Math.random() - .5) * spread, v = speed * (.4 + Math.random());
      // brasas sobem devagar; confete cai balançando
      const g = sh === 'embers' ? -Math.abs(grav) * .35 : sh === 'confetti' ? grav * .7 : grav;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, s: size[0] + Math.random() * (size[1] - size[0]),
        life: 0, max: life[0] + Math.random() * (life[1] - life[0]), c: cs[i % cs.length], rot: Math.random() * 6,
        spin: (Math.random() - .5) * .3, kind: sh === 'stars' ? (Math.random() < .45 ? 'star' : 'dot') : sh, grav: g, ph: Math.random() * TAU });
    }
    if (!raf && parts.length) raf = requestAnimationFrame(tick);
  }

  function tick() {
    ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
    parts = parts.filter(p => ++p.life < p.max);
    for (const p of parts) {
      p.vy += p.grav; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.rot += .08 + p.spin;
      const k = 1 - p.life / p.max; ctx.globalAlpha = Math.min(1, k * 1.6); ctx.fillStyle = p.c;
      if (p.kind === 'ring') {                  // onda de choque: elipse de bloquinhos que cresce e some
        ctx.globalCompositeOperation = 'source-over';
        const e = 1 - (1 - p.life / p.max) ** 3, r = p.r0 + (p.r1 - p.r0) * e, n = Math.max(14, Math.round(r * .55)), b = p.s;
        for (let i = 0; i < n; i++) {
          const a = i / n * TAU;
          ctx.fillRect(Math.round((p.x + Math.cos(a) * r) / b) * b, Math.round((p.y + Math.sin(a) * r * p.flat) / b) * b, b, b);
        }
        ctx.globalCompositeOperation = 'lighter';
      } else if (p.kind === 'star') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); star(ctx, p.s * 1.6); ctx.restore(); }
      else if (p.kind === 'pixel') {             // bloquinhos alinhados a uma grade de 3 px, sem rotação
        const s = Math.max(2, Math.round(p.s * (.5 + k * .7) / 1.5) * 1.5);
        ctx.fillRect(Math.round(p.x / 3) * 3 - s / 2, Math.round(p.y / 3) * 3 - s / 2, s, s);
      } else if (p.kind === 'chip') {           // lasca de papel/foil: bloco reto que "vira" (largura pulsa), sem brilho somado
        ctx.globalCompositeOperation = 'source-over';
        const s = Math.max(2, Math.round(p.s / 2) * 2), w = Math.max(1, Math.round(s * Math.abs(Math.cos(p.life * .25 + p.ph))));
        const x = Math.round(p.x), y = Math.round(p.y);
        ctx.fillRect(x - w / 2, y - s / 2, w, s);
        ctx.globalAlpha *= .5; ctx.fillStyle = '#05071A'; ctx.fillRect(x - w / 2, y + s / 2, w, Math.max(1, s / 3));   // sombra dura embaixo
        ctx.globalCompositeOperation = 'lighter';
      } else if (p.kind === 'confetti') {
        ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.translate(p.x + Math.sin(p.life * .15 + p.ph) * 2, p.y); ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.life * .2 + p.ph)); ctx.fillRect(-p.s, -p.s * .45, p.s * 2, p.s * .9); ctx.restore();
        ctx.globalCompositeOperation = 'lighter';
      } else if (p.kind === 'embers') {
        p.vx += Math.sin(p.life * .12 + p.ph) * .08;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (.35 + k * .45), 0, TAU); ctx.fill();
        ctx.globalAlpha *= .35; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 1.3 * k, 0, TAU); ctx.fill();
      } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.s * k * .7, 0, TAU); ctx.fill(); }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    raf = parts.length ? requestAnimationFrame(tick) : 0;
  }

  /** Onda de choque em pixel (elipse achatada, como no chão). Raios em px de tela. */
  function ring(px, py, { color = '#FFFFFF', r0 = 8, r1 = 120, life = 34, flat = .32, block = 3 } = {}) {
    const [x, y] = at(px, py);
    parts.push({ kind: 'ring', x, y, r0, r1, flat, s: block, life: 0, max: reduced ? life * .6 : life, c: color, vx: 0, vy: 0, grav: 0, rot: 0, spin: 0 });
    if (!raf) raf = requestAnimationFrame(tick);
  }

  return {
    emit, ring,
    /** Troca cores e formato padrão (ex.: ao trocar de pacote). */
    setLook(next) { Object.assign(look, next); },
    clear() { parts = []; ctx.clearRect(0, 0, W, H); },
    get count() { return parts.length; },
  };
}
