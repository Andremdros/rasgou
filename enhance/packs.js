// ---------------------------------------------------------------------------
// Embalagens KV pixel nos pacotes do site ("Escolha seu pacote", /packs, página
// do pacote, mesas da Arena, faixa de drops, "Como funciona").
// Mapeamento editável: nome do pacote no site → PNG em enhance/packs-kv/, gerado
// de propostas/pixel/kv.js com o NOME do pacote no lugar da linha (ECO/FLUXO…).
// fc/fc2: cores do pacote (versão holo: a cor da embalagem 3D e um tom escuro dela) — fundo da página do pacote e janela das cartas.
// Ordem: pacotes do mais barato ao mais caro → KVs 01..10 por raridade; o
// 09-Eclipse fica de fora (são 9 pacotes para 10 KVs).
// Para desligar: RX_KV_ON = false (o site volta ao pacote "rasgou" do build).
// ---------------------------------------------------------------------------
const RX_KV_ON = true;
// Versão holo: nome de exibição e nível de cada pacote (pela ordem de preço, 3 por nível).
// O nível só muda as chances de cada raridade; nenhuma é garantida.
export const HOLO_TIERS = {
  comum:    { nm: 'Comum',    sub: 'Básico',   n: 1, c: '#3DDC84' },
  incomum:  { nm: 'Incomum',  sub: 'Evolução', n: 2, c: '#2FA8FF' },
  raro:     { nm: 'Raro',     sub: 'Especial', n: 3, c: '#A46BFF' },
  epico:    { nm: 'Épico',    sub: 'Poderoso', n: 4, c: '#FF4FA3' },
  lendario: { nm: 'Lendário', sub: 'Secreto',  n: 5, c: '#FFCE2E' },
};
export const HOLO_NAMES = {
  'Picote': { n: 'Broto', t: 'comum' },     'Faísca': { n: 'Faísca', t: 'comum' },   'Vinco': { n: 'Gota', t: 'comum' },
  'Estalo': { n: 'Casulo', t: 'incomum' },  'Pique': { n: 'Pulso', t: 'incomum' },   'Rasante': { n: 'Núcleo', t: 'incomum' },
  'Rebote': { n: 'Prisma', t: 'raro' },     'Tranco': { n: 'Eclipse', t: 'raro' },   'Reviravolta': { n: 'Fulgor', t: 'raro' },
  'Atalho': { n: 'Titã', t: 'epico' },      'Alvoroço': { n: 'Vórtice', t: 'epico' }, 'Vertigem': { n: 'Coroa', t: 'epico' },
  'Estouro': { n: 'Gênesis', t: 'lendario' }, 'Racha': { n: 'Zênite', t: 'lendario' }, 'Último Lacre': { n: 'Eterno', t: 'lendario' },
};
export const RX_KV = {
  'Picote':       { file: 'picote',       kv: '01-mare',       priceMinor: 300, fc: '#3DDC84', fc2: '#133431' },
  'Faísca':       { file: 'faisca',       kv: '02-musgo',      priceMinor: 500, fc: '#A6E23A', fc2: '#2A3621' },
  'Vinco':        { file: 'vinco',        kv: '01-mare',       priceMinor: 849, fc: '#22D3C0', fc2: '#0D323F' },
  'Estalo':       { file: 'estalo',       kv: '03-terracota',  priceMinor: 1000, fc: '#2FA8FF', fc2: '#10294C' },
  'Pique':        { file: 'pique',        kv: '02-musgo',      priceMinor: 1590, fc: '#4A7BFF', fc2: '#161F4C' },
  'Rasante':      { file: 'rasante',      kv: '04-abissal',    priceMinor: 1800, fc: '#1FC5F0', fc2: '#0C2F49' },
  'Rebote':       { file: 'rebote',       kv: '05-tempestade', priceMinor: 2500, fc: '#9B5CFF', fc2: '#28184C' },
  'Tranco':       { file: 'tranco',       kv: '04-abissal',    priceMinor: null, fc: '#5E48F0', fc2: '#1A1449' },
  'Reviravolta':  { file: 'reviravolta',  kv: '06-rubi',       priceMinor: 5000, fc: '#C45CFF', fc2: '#31184C' },
  'Atalho':       { file: 'atalho',       kv: '08-prisma',     priceMinor: null, fc: '#FF3D6E', fc2: '#3E112C' },
  'Alvoroço':     { file: 'alvoroco',     kv: '07-tesouro',    priceMinor: 10000, fc: '#FF4FA3', fc2: '#3E1538' },
  'Vertigem':     { file: 'vertigem',     kv: '06-rubi',       priceMinor: 14990, fc: '#F2367E', fc2: '#3B1030' },
  'Estouro':      { file: 'estouro',      kv: '08-prisma',     priceMinor: 50000, fc: '#FFCE2E', fc2: '#3E311E' },
  'Racha':        { file: 'racha',        kv: '07-tesouro',    priceMinor: 62990, fc: '#FFAE1F', fc2: '#3E2A1B' },
  'Último Lacre': { file: 'ultimo-lacre', kv: '10-solar',      priceMinor: 500000, fc: '#EFE3B8', fc2: '#3A363D' },
};

const app = document.querySelector('#app');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const cardSelector = '.tf-card img, .cz-card img, img.hw-card, .tf-rowi img, .live-drop img.live-drop__img';
const detailImageSelector = 'img[src*="/cdn/assets/cart"], img[src*="repositorio.sbrauble.com"]';

if (app) enhance(app);

function enhance(app) {
  const packs = new Map();
  const cards = new Map();
  const watchedWidths = new Map();
  const entered = new WeakSet();
  const moving = new Set();
  let hero = null;
  let heroModule;
  let scanFrame = 0;
  let motionFrame = 0;
  let lastFrame = 0;
  let phase = 0;

  const entrance = new IntersectionObserver(entries => {
    let index = 0;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      entrance.unobserve(target);
      entered.add(target);
      target.style.setProperty('--rx-delay', `${Math.min(index++, 7) * 48}ms`);
      target.classList.replace('rx-enter-wait', 'rx-enter');
    }
  }, { threshold: .12 });

  const widths = new ResizeObserver(entries => {
    for (const { target, contentRect } of entries) {
      // Observe the art slot when it defines the width, so wrapping the image
      // cannot resize the thing that decides whether it should be wrapped.
      const record = watchedWidths.get(target);
      if (!record) continue;
      const wide = contentRect.width > 80 && ((record.image.clientWidth || contentRect.width) > 80);
      if (record.wide === wide) continue;
      record.wide = wide;
      queueScan();
    }
  });

  function queueScan() {
    if (!scanFrame) scanFrame = requestAnimationFrame(scan);
  }

  function scan() {
    scanFrame = 0;
    const packNodes = new Map();
    for (const target of app.querySelectorAll('.ps-item, .hx-slide.on')) {
      const art = target.querySelector('.ps-pack');
      if (art) packNodes.set(target, art);
    }
    for (const [target, effect] of packs) {
      if (packNodes.get(target) === effect.surface) continue;
      removeEffect(effect);
      target.classList.remove('rx-pack-host', 'rx-enter-wait', 'rx-enter');
      target.style.removeProperty('--rx-delay');
      effect.surface.classList.remove('rx-pack');
      entrance.unobserve(target);
      packs.delete(target);
    }
    for (const [target, art] of packNodes) {
      const tier = packTier(target);
      if (target.dataset.rxTier !== tier) target.dataset.rxTier = tier;
      if (packs.has(target)) continue;
      target.classList.add('rx-pack-host');
      art.classList.add('rx-pack');
      packs.set(target, attach(target, art, target, 10));
      if (target.matches('a.ps-item') && !entered.has(target)) {
        target.classList.add('rx-enter-wait');
        entrance.observe(target);
      }
    }

    const images = new Set(app.querySelectorAll(cardSelector));
    const detail = /^\/packs\/[^/]+\/?$/.test(location.pathname);
    const candidates = new Map();
    if (detail) {
      for (const image of app.querySelectorAll('main img, [role="main"] img')) {
        if (!image.matches(detailImageSelector) || image.closest('.ps-pack')) continue;
        const slot = image.closest('.pd-card-art') || image;
        candidates.set(slot, image);
      }
      // The same art slot can receive a new img after a data refresh.
      for (const [slot, image] of candidates) {
        let record = watchedWidths.get(slot);
        if (record?.image !== image) {
          record = { image, wide: (image.clientWidth || slot.clientWidth) > 80 };
          watchedWidths.set(slot, record);
          widths.observe(slot);
        }
        if (record.wide) images.add(image);
      }
    }
    for (const slot of watchedWidths.keys()) {
      if (candidates.has(slot)) continue;
      widths.unobserve(slot);
      watchedWidths.delete(slot);
    }
    for (const [image, effect] of cards) {
      if (images.has(image) && image.parentNode === effect.surface && app.contains(effect.surface)) continue;
      removeEffect(effect);
      if (image.parentNode === effect.surface && effect.surface.parentNode) effect.surface.replaceWith(image);
      else effect.surface.remove();
      effect.target.classList.remove('rx-card-host');
      cards.delete(image);
    }
    for (const image of images) {
      if (!image.parentNode || !app.contains(image)) continue;
      if (!cards.has(image)) cards.set(image, wrapCard(image));
      cards.get(image).surface.dataset.rxFoil = foilLevel(image);
    }

    const section = app.querySelector('.rp[data-route="inicio"] .hx');
    if (hero?.section !== section) {
      hero?.dispose?.();
      hero = section ? { section } : null;
      if (hero) loadHero(hero);
    }
    hero?.refresh?.();
  }

  async function loadHero(current) {
    heroModule ??= import('./hero3d.js').catch(() => null);
    const module = await heroModule;
    if (current !== hero || !app.contains(current.section) || !module) return;
    Object.assign(current, module.mountHero(current.section, reduced));
  }

  function wrapCard(image) {
    const rarityHost = image.closest('.live-drop');
    const row = image.closest('.tf-rowi');
    const slot = image.closest('.tf-card, .cz-card, .pd-card-art');
    const wrapper = document.createElement('span');
    wrapper.className = 'rx-card';
    if (row) wrapper.classList.add('rx-mini');
    wrapper.style.setProperty('--rx-phase', `-${(phase++ % 13) * .61}s`);
    image.before(wrapper);
    wrapper.append(image);
    const target = rarityHost || slot || wrapper;
    if (slot) slot.classList.add('rx-card-host');
    const focusTarget = wrapper.closest('a, button, [tabindex]') || target;
    return attach(target, wrapper, wrapper, row ? 0 : 14, focusTarget, rarityHost ? -4 : 0);
  }

  function attach(target, surface, activeOn, limit, focusTarget = target, pop = 0) {
    const controller = new AbortController();
    const { signal } = controller;
    const state = { target, surface, activeOn, limit, pop, controller, x: 0, y: 0,
      vx: 0, vy: 0, tx: 0, ty: 0, id: null, hover: false, focused: false };
    function activate() {
      activeOn.classList.toggle('rx-active', state.hover || state.focused || state.id !== null);
    }
    function sample(event) {
      state.point = [event.clientX, event.clientY];
      animate(state);
    }
    target.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
      state.hover = true;
      state.bounds = null;
      activate();
      sample(event);
    }, { signal });
    target.addEventListener('pointermove', event => {
      if (event.pointerType !== 'touch' || event.pointerId === state.id) sample(event);
    }, { signal });
    target.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      state.id = event.pointerId;
      state.bounds = null;
      target.classList.add('rx-pressed');
      // Leave mouse targeting alone so links and the bundle's hover fan keep working.
      window.addEventListener('pointerup', endPress, { signal });
      window.addEventListener('pointercancel', endPress, { signal });
      activate();
      sample(event);
    }, { signal });
    function endPress(event) {
      if (state.id !== event.pointerId) return;
      state.id = null;
      window.removeEventListener('pointerup', endPress);
      window.removeEventListener('pointercancel', endPress);
      target.classList.remove('rx-pressed');
      activate();
      if (!state.hover) reset(state);
    }
    target.addEventListener('pointerleave', () => {
      state.hover = false;
      if (state.id === null) reset(state);
      activate();
    }, { signal });
    focusTarget.addEventListener('focusin', event => {
      if (!event.target.matches(':focus-visible')) return;
      state.focused = true;
      activate();
      animate(state);
    }, { signal });
    focusTarget.addEventListener('focusout', () => {
      state.focused = false;
      activate();
      if (!state.hover && state.id === null) reset(state);
    }, { signal });
    return state;
  }

  function reset(state) {
    state.point = null;
    state.bounds = null;
    state.tx = state.ty = 0;
    animate(state);
  }

  function removeEffect(state) {
    state.controller.abort();
    moving.delete(state);
    if (!moving.size && motionFrame) {
      cancelAnimationFrame(motionFrame);
      motionFrame = 0;
    }
    state.activeOn.classList.remove('rx-active');
    state.target.classList.remove('rx-pressed');
    for (const prop of ['--rx-x', '--rx-y', '--mx', '--my', '--angle',
      '--rx-shadow-x', '--rx-shadow-y', '--rx-pop']) state.surface.style.removeProperty(prop);
  }

  function animate(state) {
    if (reduced.matches) return;
    moving.add(state);
    if (!motionFrame) {
      lastFrame = 0;
      motionFrame = requestAnimationFrame(render);
    }
  }

  function render(time) {
    const dt = lastFrame ? Math.min((time - lastFrame) / 1000, .032) : 1 / 60;
    lastFrame = time;
    // Complete all geometry reads before writing CSS variables.
    for (const state of moving) {
      if (!state.point) continue;
      const [clientX, clientY] = state.point;
      const bounds = state.bounds ??= state.target.getBoundingClientRect();
      const x = normalized(clientX, bounds.left, bounds.width);
      const y = normalized(clientY, bounds.top, bounds.height);
      const strength = state.limit / Math.max(1, Math.hypot(x, y));
      state.tx = -y * strength;
      state.ty = x * strength;
      state.light = [x, y];
      state.point = null;
    }
    for (const state of moving) {
      const { surface, tx, ty } = state;
      const engaged = state.hover || state.id !== null || state.focused;
      for (const axis of ['x', 'y']) {
        const goal = axis === 'x' ? tx : ty;
        const v = `v${axis}`;
        state[v] = (state[v] + (goal - state[axis]) * dt * 220) * Math.exp(-dt * 22);
        state[axis] += state[v] * dt;
      }
      const settled = Math.abs(state.x - tx) + Math.abs(state.y - ty)
        + Math.abs(state.vx) + Math.abs(state.vy) < .045;
      if (settled) {
        state.x = tx;
        state.y = ty;
        state.vx = state.vy = 0;
        moving.delete(state);
      }
      const [x, y] = engaged && state.light ? state.light : [0, 0];
      const css = surface.style;
      css.setProperty('--mx', `${50 + x * 50}%`);
      css.setProperty('--my', `${50 + y * 50}%`);
      css.setProperty('--angle', `${115 + x * 29 - y * 17}deg`);
      css.setProperty('--rx-x', `${state.x.toFixed(3)}deg`);
      css.setProperty('--rx-y', `${state.y.toFixed(3)}deg`);
      css.setProperty('--rx-shadow-x', `${-state.y * .55}px`);
      css.setProperty('--rx-shadow-y', `${5 + state.x * .5}px`);
      if (state.pop) css.setProperty('--rx-pop', `${engaged ? state.pop : 0}px`);
    }
    motionFrame = moving.size ? requestAnimationFrame(render) : 0;
  }

  new MutationObserver(records => {
    if (hero && !app.contains(hero.section)) {
      hero.dispose?.();
      hero = null;
    }
    if (records.some(record => record.type === 'childList' || record.attributeName !== 'class'
      || record.target.matches('.hx-slide, .live-drop'))) queueScan();
  }).observe(app, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'src', 'data-route'] });
  window.addEventListener('popstate', queueScan);
  window.addEventListener('resize', () => {
    for (const effect of [...packs.values(), ...cards.values()]) effect.bounds = null;
  }, { passive: true });
  reduced.addEventListener('change', () => {
    if (motionFrame) cancelAnimationFrame(motionFrame);
    motionFrame = 0;
    moving.clear();
    for (const effect of [...packs.values(), ...cards.values()]) reset(effect);
  });
  queueScan();
}

function normalized(position, start, width) {
  return width ? Math.max(-1, Math.min(1, (position - start) / width * 2 - 1)) : 0;
}

// Acabamento da embalagem pelo preço do pacote:
// base < R$ 10 · foil < R$ 50 · holo < R$ 500 · prisma a partir de R$ 500.
function packTier(item) {
  const text = item.querySelector('.ps-price, .hx-lp')?.textContent || '';
  const value = Number(text.match(/([\d.]+(?:,\d+)?)/)?.[1]?.replaceAll('.', '').replace(',', '.'));
  if (!value) return 'foil';
  return value >= 500 ? 'prisma' : value >= 50 ? 'holo' : value >= 10 ? 'foil' : 'base';
}

function foilLevel(image) {
  if (image.closest('.tf-card')) return 'max';
  const rarity = image.closest('.live-drop, .pd-card');
  for (const level of ['mythic', 'epic', 'uncommon']) {
    if (rarity?.matches(`.${level}, .r-${level}`)) return level;
  }
  const group = image.closest('.cz-card, .hw-scene, .pd-card, .tf-rowi, .live-drops__item')
    || image.closest('a, article, li');
  const price = group?.querySelector('.money, .price, strong')?.textContent || group?.getAttribute('title') || '';
  const value = Number(price.match(/R\$\s*([\d.,]+)/)?.[1]?.replaceAll('.', '').replace(',', '.'));
  if (value >= 150) return 'mythic';
  return value >= 65 ? 'epic' : value >= 20 ? 'uncommon' : 'normal';
}

// Pele pixel (enhance/pixel-skin.css): pequenos acertos de texto que o CSS
// sozinho não faz. Só age enquanto o <link> da pele estiver na página, então
// remover a linha do index.html desliga isto também.
if (app && document.querySelector('link[href*="pixel-skin.css"]')) pixelSkinTweaks(app);

function pixelSkinTweaks(app) {
  let frame = 0;

  function apply() {
    frame = 0;
    // Faixa "Maior em 24h" sem dado: o CSS troca o "—" por um convite.
    for (const value of document.querySelectorAll('.live-drops__online-value')) {
      value.classList.toggle('rx-empty', value.textContent.trim() === '—');
    }
    // Aba do navegador com o nome do pacote em /packs/<id>.
    if (/^\/packs\/[^/]+\/?$/.test(location.pathname)) {
      const name = document.querySelector('.pd-buy h1')?.textContent.trim();
      if (name) {
        const title = `${name} | Rasgou`;
        if (document.title !== title) document.title = title;
      }
    }
  }
  const queue = () => { if (!frame) frame = requestAnimationFrame(apply); };
  new MutationObserver(queue).observe(document.documentElement, { subtree: true, childList: true, characterData: true });
  window.addEventListener('popstate', queue);
  queue();
}

/* ---------------------------------------------------------------------------
 * Catálogo de KVs: todos os pacotes do site, cada um com uma embalagem pixel.
 * Pacotes do RX_KV usam o PNG pronto (enhance/packs-kv/). Pacote novo, que ainda
 * não está no RX_KV, ganha um KV desenhado na hora com propostas/pixel/kv.js e o
 * nome dele, num dos 10 desenhos escolhido pela posição de preço (sem repetir o
 * desenho dos vizinhos). Assim nenhum pacote fica sem arte nem "pega" a do outro.
 * ------------------------------------------------------------------------- */
const KV_PNG = new URL('./packs-kv/', import.meta.url).href;
const kvNorm = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const lumOf = hex => { const n = parseInt(hex.slice(1, 7), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; };

export const KV = {
  byName: new Map(),        // nome normalizado → { id, name, url, fc, fc2, design, generated }
  byId: new Map(),          // id da oferta → mesma entrada
  order: [],                // do mais barato ao mais caro
  /** Acha o pacote citado num texto ("Anterior: Tranco", "Pacote Tranco"…), o nome mais longo primeiro. */
  find(text) {
    const t = kvNorm(text); if (!t) return null;
    let best = null;
    for (const [n, e] of this.byName) if (t.includes(n) && (!best || n.length > kvNorm(best.name).length)) best = e;
    return best;
  },
  ready: null,
};

KV.ready = (async () => {
  let items = [];
  try { const r = await fetch('/v1/offers'); if (r.ok) items = (await r.json())?.items || []; } catch {}
  items = items.slice().sort((a, b) => a.priceMinor - b.priceMinor);
  const designs = items.length ? await import('../propostas/pixel/kv.js').then(m => m.PACKS.filter(p => p.id !== '09-eclipse')).catch(() => null) : null;
  const designOf = id => designs?.find(d => d.id === id);
  const colorsOf = d => { const r = [...d.ramp].sort((a, b) => lumOf(a) - lumOf(b)); return { fc: r[r.length - 3], fc2: r[0] }; };

  // 1) os que já têm PNG
  const entries = items.map(o => {
    const k = RX_KV_ON && RX_KV[o.name];
    return k ? { id: o.id, name: o.name, url: `${KV_PNG}${k.file}.webp`, fc: k.fc, fc2: k.fc2, design: k.kv, generated: false }
             : { id: o.id, name: o.name, url: null, design: null, generated: true };
  });
  // 2) os novos: desenho pela posição de preço, diferente dos vizinhos
  if (designs) entries.forEach((e, i) => {
    if (e.design) return;
    const want = entries.length > 1 ? Math.round(i * (designs.length - 1) / (entries.length - 1)) : 0;
    const near = new Set([entries[i - 1]?.design, entries[i + 1]?.design].filter(Boolean));
    const order = designs.map((d, j) => [d, Math.abs(j - want)]).sort((a, b) => a[1] - b[1]).map(([d]) => d);
    const d = order.find(x => !near.has(x.id)) || order[0];
    e.design = d.id; Object.assign(e, colorsOf(d));
  });
  for (const e of entries) { KV.byName.set(kvNorm(e.name), e); KV.byId.set(e.id, e); }
  // versão holo: os pacotes aparecem com nomes novos (enhance/holo-names.js); o nome novo também acha o pacote
  for (const e of entries) { const h = HOLO_NAMES[e.name]; if (h) { e.holo = h; KV.byName.set(kvNorm(h.n), e); } }
  KV.order = entries;

  // 3) desenha os KVs que faltam (fonte Bungee + pokébola), recortados como os PNGs
  const missing = entries.filter(e => !e.url && e.design);
  if (missing.length) {
    try {
      const [{ renderPack, pokeballMask }, { loadKvFont }] = await Promise.all([import('../propostas/pixel/kv.js'), import('../nyzor/fonts/kv-font.js')]);
      await loadKvFont();
      await Promise.all([document.fonts.load('700 22px Inter'), document.fonts.load('800 26px Inter')]).catch(() => {});
      const mascot = pokeballMask();     // mesma pokébola dos PNGs novos
      for (const e of missing) {
        const d = designOf(e.design);
        const c = document.createElement('canvas');
        renderPack(c, { ...d, line: e.name.toUpperCase() }, mascot);
        e.url = await cropToBlob(c);
      }
    } catch (err) { console.warn('[packs] não deu para desenhar KV dos pacotes novos', err); }
  }
  return KV;
})();

// recorta a área desenhada (sem a margem transparente), igual aos PNGs prontos
async function cropToBlob(c) {
  const ctx = c.getContext('2d'), { width: w, height: h } = c, px = ctx.getImageData(0, 0, w, h).data;
  let l = w, t = h, r = -1, b = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3]) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
  const o = document.createElement('canvas'); o.width = r - l + 1; o.height = b - t + 1;
  o.getContext('2d').drawImage(c, -l, -t);
  const blob = await new Promise(res => o.toBlob(res, 'image/png'));
  return URL.createObjectURL(blob);
}

if (app && RX_KV_ON) kvSkins(app);

function kvSkins(app) {
  let frame = 0;

  // qual pacote é esta embalagem? Pelo link (id) ou pelo rótulo; o pacote do centro, pelo título da página.
  function entryFor(pouch) {
    const link = pouch.closest('a[href*="/packs/"]');
    const id = link?.getAttribute('href').split('/packs/')[1]?.split(/[?#/]/)[0];
    if (id && KV.byId.has(id)) return KV.byId.get(id);
    const host = pouch.closest('.ps-item, .pd-nb, .cz-row, .ar-row, .at-head, .hx-slide');
    const fromHost = host && KV.find(host.getAttribute('aria-label') || host.textContent);
    if (fromHost) return fromHost;
    if (host?.classList.contains('pd-nb')) return null;        // vizinho sem nome conhecido: nunca usa o do centro
    if (pouch.closest('.pd-main')) return KV.find(document.querySelector('.pd-buy h1')?.textContent);
    if (pouch.closest('.at')) return KV.find(document.querySelector('.at-head')?.textContent);
    const price = pouch.querySelector('.pouch-foot.r')?.textContent;
    if (price) {
      const cents = Math.round(Number(String(price).replace(/[^\d,]/g, '').replace(',', '.')) * 100);
      return KV.order.find(e => RX_KV[e.name]?.priceMinor === cents) || null;
    }
    return null;
  }

  function apply() {
    frame = 0;
    for (const pouch of app.querySelectorAll('.pouch')) {
      const e = entryFor(pouch);
      if (!e?.url) {                                            // sem KV: volta ao desenho do site
        if (pouch.classList.contains('rx-kv')) { pouch.classList.remove('rx-kv'); pouch.style.removeProperty('--rx-kv'); delete pouch.dataset.rxKv; }
        continue;
      }
      // cor do cartão (preço, base) na paleta do KV; reaplica se o build redesenhar o estilo
      const item = pouch.closest('.ps-item');
      if (item && item.style.getPropertyValue('--fc') !== e.fc) { item.style.setProperty('--fc', e.fc); item.style.setProperty('--fc2', e.fc2); }
      if (pouch.dataset.rxKv === e.url && pouch.classList.contains('rx-kv')) continue;
      pouch.dataset.rxKv = e.url;
      pouch.classList.add('rx-kv');
      pouch.style.setProperty('--rx-kv', `url("${e.url}")`);
    }
  }
  const queue = () => { if (!frame) frame = requestAnimationFrame(apply); };
  KV.ready.then(queue);
  new MutationObserver(queue).observe(app, { subtree: true, childList: true, characterData: true,
    attributes: true, attributeFilter: ['href', 'aria-label'] });
  window.addEventListener('popstate', queue);
  queue();
}
