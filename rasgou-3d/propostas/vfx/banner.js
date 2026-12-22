// Rasgou VFX (versão holo: fita lisa com volume, confete liso) — fita da raridade na revelação, com confete em pixel por trás.
// Fita clássica de pixel art: faixa reta com as pontas dobradas, 3 tons chapados da cor da raridade,
// contorno escuro e sombra dura. O nome da carta vem numa plaquinha logo abaixo.
// Cria o próprio elemento e o CSS; as cores vêm da paleta da raridade (packs.js).
// API igual à da faixa antiga: mountBanner() → { el, set, run, fit, hide }.

import { fitKv } from './fit.js';

const CSS = `
.vfx-banner { position: fixed; left: 0; right: 0; top: 58%; z-index: 30; pointer-events: none; visibility: hidden;
  display: grid; justify-items: center;
  --b0: #C9D1EA; --b1: #FFFFFF; --b2: #EEF1F8; --b3: #AAB3CF; --bi: #0A0D24; --bs: #8C96B8;
  --edge: color-mix(in srgb, var(--b3) 55%, #000);
  --px-font: "Luckiest", "Lexend", sans-serif;
  --tail: clamp(40px, 6vw, 78px); --drop: clamp(10px, 1.4vw, 16px); --bh: clamp(60px, 8vw, 96px); }
/* fita lisa com volume: brilho em cima, degrau escuro embaixo, pontas dobradas para trás */
.vfx-banner .rib { position: relative; display: grid; place-items: center; max-width: calc(100vw - var(--tail) * 2 - 16px);
  filter: drop-shadow(0 18px 24px #000a); }
.vfx-banner .band { position: relative; z-index: 2; height: var(--bh); padding: 0 clamp(26px, 4vw, 52px); display: grid; place-items: center; min-width: 0;
  border-radius: 18px; background: linear-gradient(180deg, var(--b1), var(--b2) 48%, var(--b3));
  box-shadow: inset 0 3px 0 #ffffffb0, inset 0 -6px 0 color-mix(in srgb, var(--b3) 70%, #000), 0 6px 0 var(--edge), 0 0 40px -6px var(--b2); }
.vfx-banner .band::before { content: ""; position: absolute; left: 14px; right: 14px; top: 6px; height: 38%; border-radius: 12px 12px 40% 40% / 12px 12px 100% 100%;
  background: linear-gradient(180deg, #ffffff88, #fff0); pointer-events: none; }
.vfx-banner .band::after { content: none; }
.vfx-banner .band b { position: relative; z-index: 1; font: 400 clamp(26px, 4.6vw, 54px)/1 var(--px-font); white-space: nowrap; color: var(--bi);
  letter-spacing: .03em; text-transform: uppercase; translate: 0 .06em; text-shadow: 0 3px 0 color-mix(in srgb, var(--b1) 60%, transparent); }
.vfx-banner .tail { position: absolute; z-index: 0; top: var(--drop); width: var(--tail); height: var(--bh); border-radius: 12px;
  background: linear-gradient(180deg, var(--b2), var(--b3)); box-shadow: inset 0 -5px 0 color-mix(in srgb, var(--b3) 60%, #000); }
.vfx-banner .tail::before { content: none; }
.vfx-banner .tail.l { right: calc(100% - 18px); clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 32% 50%); border-radius: 0 12px 12px 0; }
.vfx-banner .tail.r { left: calc(100% - 18px); clip-path: polygon(0 0, 100% 0, 68% 50%, 100% 100%, 0 100%); border-radius: 12px 0 0 12px; }
.vfx-banner .fold { position: absolute; z-index: 1; bottom: calc(var(--drop) * -1); width: 18px; height: var(--drop); background: color-mix(in srgb, var(--b3) 45%, #000); }
.vfx-banner .fold.l { left: 0; clip-path: polygon(0 0, 100% 0, 100% 100%); }
.vfx-banner .fold.r { right: 0; clip-path: polygon(0 0, 100% 0, 0 100%); }
.vfx-banner .name { margin-top: 22px; padding: 9px 18px 8px; border-radius: 999px; background: #0E0C22e6; max-width: 88vw;
  box-shadow: inset 0 1px 0 #ffffff22, 0 0 0 1.5px color-mix(in srgb, var(--b2) 60%, transparent), 0 8px 20px -6px #000; }
.vfx-banner .name span { display: block; font: 700 clamp(13px, 1.4vw, 17px)/1.2 "Lexend", sans-serif; color: #fff; letter-spacing: 0; white-space: nowrap; }
@media (max-width: 639px) { .vfx-banner { --tail: 34px; --bh: 66px; } .vfx-banner .band { padding: 0 20px; }
  .vfx-banner .band b { font-size: 30px; } .vfx-banner .name span { font-size: 13px; } }

/* enquanto a fita está na tela, a carta cresce um pouco e sobe, para aparecer mais */
.stage { transition: scale .32s cubic-bezier(.2,.8,.2,1), translate .32s cubic-bezier(.2,.8,.2,1); }
html.vfx-fita-on .stage { scale: 1.16; translate: 0 -5%; }
@media (prefers-reduced-motion: reduce) { .stage { transition: none; } }

/* confete em pixel, atrás da carta e na frente do fundo */
.vfx-confetti { position: fixed; inset: 0; z-index: 0; pointer-events: none; width: 100vw; height: 100vh; opacity: 0; transition: opacity .4s ease; }
.vfx-confetti.on { opacity: 1; }
`;

const CONF_COLORS = ['#e8b94a', '#e88aa8', '#7fd6b8', '#8fb0ef', '#f2ede2', '#c49af0'];
const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');

/** Confete em pixel (canvas de baixa resolução ampliado sem suavizar). */
function makeConfetti() {
  const S = 6, cv = document.createElement('canvas'); cv.className = 'vfx-confetti'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);                       // primeiro no body: fica atrás do palco
  const g = cv.getContext('2d');
  let parts = [], raf = 0, until = 0, W = 0, H = 0;
  const size = () => { W = Math.ceil(innerWidth / S); H = Math.ceil(innerHeight / S); cv.width = W * S; cv.height = H * S; };
  const spawn = (n, extra = []) => {
    const cols = [...CONF_COLORS, ...extra];
    for (let i = 0; i < n; i++) {
      const strip = i % 4 === 0;
      parts.push({ x: Math.random() * W, y: -Math.random() * H * .9, vy: .35 + Math.random() * .5, vx: (Math.random() - .5) * .25,
        a: Math.random() * Math.PI, va: (Math.random() - .5) * .12, len: strip ? 5 : 2 + (Math.random() * 3 | 0), sq: i % 5 === 0,
        c: cols[i % cols.length] });
    }
  };
  const drawAll = () => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    for (const p of parts) {
      // deixa um vão no meio, para não cobrir a carta
      if (Math.abs(p.x - W / 2) < W * .1 && Math.abs(p.y - H * .48) < H * .28) continue;
      if (p.y < H * .13 && Math.abs(p.x - W / 2) < W * .3) continue;       // nem o título lá em cima
      // versão holo: confete liso (fitinhas e quadradinhos girando, com brilho)
      g.save(); g.setTransform(S, 0, 0, S, 0, 0); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c;
      if (p.sq) { g.beginPath(); g.roundRect(-1.1, -1.1, 2.2, 2.2, .5); g.fill(); }
      else { const w = p.len * .9; g.beginPath(); g.roundRect(-w / 2, -.45, w, .9 * (.4 + Math.abs(Math.sin(p.a * 2)) * .6), .4); g.fill(); }
      g.restore();
    }
  };
  const tick = () => {
    for (const p of parts) { p.y += p.vy; p.x += p.vx + Math.sin(p.y * .08) * .15; p.a += p.va; }
    parts = parts.filter(p => p.y < H + 6 || performance.now() < until);
    drawAll();
    raf = parts.length ? requestAnimationFrame(tick) : 0;
  };
  return {
    start(ms, extra) {
      size(); parts = []; spawn(Math.round(W * H / 260), extra);
      cv.classList.add('on');
      if (reducedMQ.matches) { parts.forEach(p => { p.y = Math.random() * H; }); drawAll(); return; }   // parado
      until = performance.now() + ms; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    },
    stop() { cv.classList.remove('on'); },
    clear() { cancelAnimationFrame(raf); raf = 0; parts = []; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); cv.classList.remove('on'); },
  };
}

export function mountBanner(parent = document.body) {
  if (!document.getElementById('vfx-banner-css')) {
    const st = document.createElement('style'); st.id = 'vfx-banner-css'; st.textContent = CSS; document.head.append(st);
  }
  const el = document.createElement('div');
  el.className = 'vfx-banner'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="rib"><i class="tail l"></i><i class="tail r"></i><div class="band"><i class="fold l"></i><i class="fold r"></i><b></b></div></div>' +
    '<div class="name"><span></span></div>';
  parent.append(el);
  const big = el.querySelector('b'), sub = el.querySelector('.name span'), rib = el.querySelector('.rib');
  const confetti = makeConfetti();
  let pal = null;

  return {
    el,
    /** Texto grande (raridade), subtítulo (nome da carta) e paleta { band:[4 cores], ink, inkShadow }. */
    set(rarity, name, p) {
      pal = p; sub.textContent = name;
      const up = String(rarity).toUpperCase(), esc = c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] || c);
      big.innerHTML = [...up].map(c => (esc(c))).join('');
      big.setAttribute('aria-label', up); this.fit();
      p.band.forEach((c, i) => el.style.setProperty(`--b${i}`, c));
      el.style.setProperty('--bi', p.ink); el.style.setProperty('--bs', p.inkShadow);
    },
    /**
     * Entra, segura e sai. `play(el, keyframes, ms, opts)` e `wait(ms)` vêm da página,
     * para que Turbo / movimento reduzido e o cancelamento valham aqui também.
     * Entrada em degraus (como sprite), sem giro; o confete cai enquanto a fita está na tela.
     */
    async run({ play, wait, hold = 1400, onIn }) {
      el.style.visibility = 'visible';
      document.documentElement.classList.add('vfx-fita-on');
      confetti.start(hold + 2400, pal ? [pal.band[0], pal.band[2]] : []);
      await play(rib, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .7 }, { transform: 'scale(1)', opacity: 1 }],
        420, { easing: 'cubic-bezier(.2, 1.4, .4, 1)' });
      play(el.querySelector('.name'), [{ transform: 'translateY(-20px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], 260, { easing: 'cubic-bezier(.2, .8, .2, 1)' });
      onIn?.();
      await wait(hold);
      await play(el, [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-24px)', opacity: 0 }], 320, { easing: 'cubic-bezier(.2, .8, .2, 1)' });
      el.style.visibility = 'hidden';
      document.documentElement.classList.remove('vfx-fita-on');
      confetti.stop();
    },
    /** Encolhe raridade e nome para caberem numa linha na largura da tela. */
    fit() {
      const tail = el.querySelector('.tail').offsetWidth || 60;
      fitKv(big, Math.min(innerWidth - tail * 2 - 64, innerWidth * .8)); fitKv(sub, innerWidth * .8);
    },
    hide() { el.style.visibility = 'hidden'; document.documentElement.classList.remove('vfx-fita-on'); confetti.clear(); },
  };
}
