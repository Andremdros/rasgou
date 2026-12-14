// Rasgou VFX — faixa diagonal da raridade que atravessa a tela na revelação.
// Cria o próprio elemento e o CSS; as cores vêm da paleta da raridade (packs.js).

import { fitKv } from './fit.js';

const CSS = `
.vfx-banner { position: fixed; left: -10vw; right: -10vw; top: 56%; z-index: 30; pointer-events: none; rotate: -6deg; visibility: hidden;
  --b0: #C9D1EA; --b1: #FFFFFF; --b2: #EEF1F8; --b3: #AAB3CF; --bi: #0A0D24; --bs: #8C96B8; }
.vfx-banner .a { display: grid; place-items: center; height: clamp(84px, 13vw, 130px); overflow: hidden; position: relative;
  background: linear-gradient(90deg, var(--b0), var(--b1) 30%, var(--b2) 60%, var(--b3)); box-shadow: 0 -2px 0 #fff8 inset; }
.vfx-banner .a::after { content: ""; position: absolute; inset: 0; translate: -100% 0;
  background: linear-gradient(100deg, #0000 35%, #ffffffb0 50%, #0000 65%); }
.vfx-banner.shine .a::after { animation: vfx-shine .9s .15s ease-out both; }
@keyframes vfx-shine { to { translate: 100% 0; } }
.vfx-banner .a b { position: relative; z-index: 1; font: 400 clamp(44px, 9vw, 96px)/1.1 var(--font-kv, "Russo One", sans-serif); white-space: nowrap; color: var(--bi);
  letter-spacing: .04em; text-shadow: 0 5px 0 var(--bs); }
.vfx-banner .b { display: grid; place-items: center; height: clamp(46px, 6vw, 62px); background: #0d1130; box-shadow: 0 10px 30px #000a; }
.vfx-banner .b span { font: 400 clamp(16px, 2.2vw, 22px) var(--font-kv, "Russo One", sans-serif); color: #fff; letter-spacing: .04em; white-space: nowrap; }
.vfx-banner::before, .vfx-banner::after { content: ""; position: absolute; left: 0; right: 0; height: 2px; background: var(--b0); opacity: .6; }
.vfx-banner::before { top: -14px; } .vfx-banner::after { bottom: -14px; }
@media (prefers-reduced-motion: reduce) { .vfx-banner.shine .a::after { animation: none; } }
`;

export function mountBanner(parent = document.body) {
  if (!document.getElementById('vfx-banner-css')) {
    const st = document.createElement('style'); st.id = 'vfx-banner-css'; st.textContent = CSS; document.head.append(st);
  }
  const el = document.createElement('div');
  el.className = 'vfx-banner'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="a"><b></b></div><div class="b"><span></span></div>';
  parent.append(el);
  const big = el.querySelector('b'), sub = el.querySelector('span');

  return {
    el,
    /** Texto grande (raridade), subtítulo (nome da carta) e paleta { band:[4 cores], ink, inkShadow }. */
    set(rarity, name, pal) {
      big.textContent = rarity; sub.textContent = name; this.fit();
      pal.band.forEach((c, i) => el.style.setProperty(`--b${i}`, c));
      el.style.setProperty('--bi', pal.ink); el.style.setProperty('--bs', pal.inkShadow);
    },
    /**
     * Entra, segura e sai. `play(el, keyframes, ms, opts)` e `wait(ms)` vêm da página,
     * para que Turbo / movimento reduzido e o cancelamento valham aqui também.
     */
    async run({ play, wait, hold = 1400, onIn }) {
      el.style.visibility = 'visible'; el.classList.remove('shine'); void el.offsetWidth; el.classList.add('shine');
      await play(el, [{ transform: 'translateX(-115%)' }, { transform: 'translateX(0)' }], 520, { easing: 'cubic-bezier(.2,.9,.3,1)' });
      onIn?.();
      await wait(hold);
      await play(el, [{ transform: 'translateX(0)' }, { transform: 'translateX(115%)' }], 450, { easing: 'cubic-bezier(.6,0,.8,.3)' });
      el.style.visibility = 'hidden';
    },
    /** Encolhe raridade e nome para caberem numa linha na largura da tela. */
    fit() { const w = innerWidth * .9; fitKv(big, w); fitKv(sub, w); },
    hide() { el.style.visibility = 'hidden'; el.classList.remove('shine'); },
  };
}
