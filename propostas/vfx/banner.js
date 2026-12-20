// Rasgou VFX — "fita 8-bit" da raridade na revelação, com confete em pixel por trás.
// Fita clássica de pixel art: faixa reta com as pontas dobradas, 3 tons chapados da cor da raridade,
// contorno escuro e sombra dura. O nome da carta vem numa plaquinha logo abaixo.
// Cria o próprio elemento e o CSS; as cores vêm da paleta da raridade (packs.js).
// API igual à da faixa antiga: mountBanner() → { el, set, run, fit, hide }.

import { fitKv } from './fit.js';

const CSS = `
.vfx-banner { position: fixed; left: 0; right: 0; top: 58%; z-index: 30; pointer-events: none; visibility: hidden;
  display: grid; justify-items: center;
  --b0: #C9D1EA; --b1: #FFFFFF; --b2: #EEF1F8; --b3: #AAB3CF; --bi: #0A0D24; --bs: #8C96B8;
  --ol: color-mix(in srgb, var(--bi) 80%, #000);
  --fold: color-mix(in srgb, var(--b3) 62%, #000);
  --px-font: 'Press Start 2P', var(--font-kv, "Russo One"), monospace;
  --u: clamp(3px, .48vw, 5px);             /* 1 "pixel" da fita */
  --tail: clamp(36px, 6.4vw, 84px); --drop: calc(var(--u) * 5); --bh: clamp(58px, 8.4vw, 102px); }
.vfx-banner .rib { position: relative; display: grid; place-items: center; max-width: calc(100vw - var(--tail) * 2 - 16px);
  filter: drop-shadow(0 calc(var(--u) * 2) 0 #000a); }
/* faixa do meio: contorno, luz em cima, corpo e sombra embaixo (só cores chapadas) */
.vfx-banner .band { position: relative; z-index: 2; height: var(--bh); padding: 0 calc(var(--u) * 8); display: grid; place-items: center; min-width: 0;
  background: var(--ol); }
.vfx-banner .band::before { content: ""; position: absolute; inset: var(--u);
  background: linear-gradient(180deg, var(--b1) 0 calc(var(--u) * 2), var(--b2) calc(var(--u) * 2) calc(100% - var(--u) * 3), var(--b3) calc(100% - var(--u) * 3)); }
/* fileira de pontinhos perto das bordas, como costura */
.vfx-banner .band::after { content: ""; position: absolute; left: calc(var(--u) * 3); right: calc(var(--u) * 3); top: calc(var(--u) * 3); bottom: calc(var(--u) * 5);
  background:
    repeating-linear-gradient(90deg, var(--b1) 0 var(--u), #0000 var(--u) calc(var(--u) * 4)) top / 100% var(--u) no-repeat,
    repeating-linear-gradient(90deg, color-mix(in srgb, var(--b3) 70%, var(--b2)) 0 var(--u), #0000 var(--u) calc(var(--u) * 4)) bottom / 100% var(--u) no-repeat; }
.vfx-banner .band b { position: relative; z-index: 1; font: 400 clamp(21px, 4.5vw, 50px)/1 var(--px-font); white-space: nowrap; color: var(--bi);
  letter-spacing: 0; text-transform: uppercase; text-shadow: 0 var(--u) 0 var(--b3), var(--u) var(--u) 0 var(--b3); -webkit-font-smoothing: none; }
/* pontas: mais baixas, com o corte em V na ponta de fora */
.vfx-banner .tail { position: absolute; z-index: 0; top: var(--drop); width: var(--tail); height: var(--bh); background: var(--ol); }
.vfx-banner .tail::before { content: ""; position: absolute; inset: var(--u); background: linear-gradient(180deg, var(--b2) 0 var(--u), var(--b3) var(--u)); }
.vfx-banner .tail.l { right: calc(100% - var(--u) * 2); clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 30% 50%); }
.vfx-banner .tail.r { left: calc(100% - var(--u) * 2); clip-path: polygon(0 0, 100% 0, 70% 50%, 100% 100%, 0 100%); }
.vfx-banner .tail.l::before { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 30% 50%); }
.vfx-banner .tail.r::before { clip-path: polygon(0 0, 100% 0, 70% 50%, 100% 100%, 0 100%); }
/* dobra escura entre a ponta e a faixa */
.vfx-banner .fold { position: absolute; z-index: 1; bottom: calc(var(--drop) * -1); width: calc(var(--u) * 4); height: var(--drop); background: var(--fold); }
.vfx-banner .fold.l { left: 0; clip-path: polygon(0 0, 100% 0, 100% 100%); }
.vfx-banner .fold.r { right: 0; clip-path: polygon(0 0, 100% 0, 0 100%); }
/* plaquinha do nome */
.vfx-banner .name { margin-top: calc(var(--u) * 4); padding: calc(var(--u) * 2.5) calc(var(--u) * 4); background: var(--bi); max-width: 88vw;
  box-shadow: 0 0 0 var(--u) var(--ol), 0 calc(var(--u) * 2.5) 0 var(--u) #000a; }
.vfx-banner .name span { display: block; font: 400 clamp(10px, 1.3vw, 15px)/1.2 var(--px-font); color: #fff; letter-spacing: 0; white-space: nowrap;
  text-shadow: 2px 2px 0 #000; -webkit-font-smoothing: none; }
/* Í em maiúscula: a Press Start espreme o I para caber o acento (fica parecendo "ı");
   aqui vai um I normal com o acento desenhado em 2 blocos de pixel */
.vfx-banner .band b .acc { position: relative; display: inline-block; }
.vfx-banner .band b .acc::before, .vfx-banner .band b .acc::after { content: ""; position: absolute; width: .14em; height: .14em; background: currentColor;
  box-shadow: var(--u) var(--u) 0 var(--b3); }
.vfx-banner .band b .acc::before { left: .5em; top: -.25em; }
.vfx-banner .band b .acc::after { left: .36em; top: -.11em; }
@media (max-width: 639px) { .vfx-banner { --tail: 28px; } .vfx-banner .band { padding: 0 calc(var(--u) * 4); } }

/* enquanto a fita está na tela, a carta cresce um pouco e sobe, para aparecer mais */
.stage { transition: scale .32s steps(4, end), translate .32s steps(4, end); }
html.vfx-fita-on .stage { scale: 1.16; translate: 0 -5%; }
@media (prefers-reduced-motion: reduce) { .stage { transition: none; } }
/* celular: a fita fica logo abaixo da carta (o opening.js mede e põe em --vfx-fita-top) e a carta não cresce,
   para a fita não tapar o nome e o texto da carta */
@media (max-width: 639px) {
  .vfx-banner { top: var(--vfx-fita-top, 58%); }
  html.vfx-fita-on .stage { scale: none; translate: none; }
}

/* confete em pixel, atrás da carta e na frente do fundo */
.vfx-confetti { position: fixed; inset: 0; z-index: 0; pointer-events: none; image-rendering: pixelated; width: 100vw; height: 100vh; opacity: 0; transition: opacity .4s steps(4); }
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
  const size = () => { W = Math.ceil(innerWidth / S); H = Math.ceil(innerHeight / S); cv.width = W; cv.height = H; };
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
    g.clearRect(0, 0, W, H);
    for (const p of parts) {
      // deixa um vão no meio, para não cobrir a carta
      if (Math.abs(p.x - W / 2) < W * .1 && Math.abs(p.y - H * .48) < H * .28) continue;
      if (p.y < H * .13 && Math.abs(p.x - W / 2) < W * .3) continue;       // nem o título lá em cima
      if (p.sq) { g.fillStyle = p.c; g.fillRect(p.x | 0, p.y | 0, 2, 2); g.fillStyle = '#00000055'; g.fillRect(p.x | 0, (p.y | 0) + 2, 2, 1); continue; }
      const ca = Math.cos(p.a), sa = Math.sin(p.a);
      for (let i = 0; i < p.len; i++) { g.fillStyle = p.c; g.fillRect((p.x + ca * i) | 0, (p.y + sa * i) | 0, 1, 1); g.fillStyle = '#00000044'; g.fillRect((p.x + ca * i + 1) | 0, (p.y + sa * i + 1) | 0, 1, 1); }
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
    clear() { cancelAnimationFrame(raf); raf = 0; parts = []; g.clearRect(0, 0, W, H); cv.classList.remove('on'); },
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
      big.innerHTML = [...up].map(c => (c === 'Í' ? '<span class="acc">I</span>' : esc(c))).join('');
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
        420, { easing: 'steps(6, end)' });
      play(el.querySelector('.name'), [{ transform: 'translateY(-20px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], 260, { easing: 'steps(4, end)' });
      onIn?.();
      await wait(hold);
      await play(el, [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-24px)', opacity: 0 }], 320, { easing: 'steps(4, end)' });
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
