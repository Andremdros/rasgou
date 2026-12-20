// ---------------------------------------------------------------------------
// Página do pacote (/packs/<id>):
// 1. Troca de pacote sem tranco: ao clicar no pacote do lado, ele desliza para o
//    centro, o fundo muda para a cor do novo pacote e os números do painel
//    (valores, chances, preço) contam do antigo até o novo.
// 2. "O que pode vir" vira uma esteira de cartas que corre sozinha em loop, com a
//    carta do meio maior. Clicar numa carta para a esteira e abre o visualizador
//    (carta grande, botão para ver o verso e "X" para fechar).
// Tudo por cima do build (assets/ não é editado). Respeita prefers-reduced-motion.
// ---------------------------------------------------------------------------
import { KV } from './packs.js';

const app = document.querySelector('#app');
const root = document.documentElement;
const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => reducedMQ.matches;
const EASE = 'cubic-bezier(.65,0,.25,1)';
// Prévia estática (pacote.html?id=<id>, no GitHub Pages): a página é montada por enhance/estatico.js
// e a troca de pacote muda o ?id= em vez do caminho /packs/<id>.
const ESTATICO = root.dataset.tela === 'pacote';
const idDe = href => { const m = String(href || '').match(/\/packs\/([^/?#]+)|[?&]id=([^&#]+)/); return m ? decodeURIComponent(m[1] || m[2]) : null; };
const packId = () => (ESTATICO ? idDe(location.search) : location.pathname.split('/packs/')[1]?.replace(/\/$/, '')) || null;
const packHref = id => (ESTATICO ? `pacote.html?id=${encodeURIComponent(id)}` : `/packs/${id}`);
const daqui = p => new URL(p, import.meta.url).href;        // caminhos do projeto que funcionam no Pages (/rasgou/)
const onPackPage = () => (ESTATICO ? !!packId() : /^\/packs\/[^/]+\/?$/.test(location.pathname));
const norm = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// pacote (com KV e cores) citado num texto: catálogo de enhance/packs.js, com todos os pacotes do site
const kvOf = text => KV.find(text);


/* ---------- 1a. fundo na cor do pacote ---------------------------------- */
function setTint(kv) {
  if (!kv) return;
  root.style.setProperty('--rx-pd-a', kv.fc2);
  root.style.setProperty('--rx-pd-b', kv.fc);
}
function packBackground() {
  let frame = 0;
  const apply = () => {
    frame = 0;
    const on = onPackPage();
    root.classList.toggle('rx-pd', on);
    if (!on || root.classList.contains('rx-swapping')) return;
    const kv = kvOf(document.querySelector('.pd-buy h1')?.textContent);
    if (kv) setTint(kv);
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(apply); };
  new MutationObserver(queue).observe(app, { subtree: true, childList: true, characterData: true });
  addEventListener('popstate', queue);
  KV.ready.then(queue);
  queue();
}

/* ---------- 1b. seleção de pacote: uma fileira fixa que desliza ---------- */
// Todos os pacotes ficam numa fileira, sempre na ordem padrão (do mais barato ao mais caro, em loop).
// O do centro é o selecionado. Clicar em outro (ou arrastar) desliza a fileira até ele ficar no centro;
// o site carrega o pacote por baixo, sem recarregar a página. A fileira é nossa e não some na troca,
// então o movimento é contínuo mesmo com a internet lenta.
let ORDER = null;                                            // [{id, name, url, fc, fc2, design}] do catálogo
const orderReady = KV.ready.then(k => {
  ORDER = k.order.length > 1 && k.order.every(o => o.url) ? k.order : null;   // sem arte para algum pacote: deixa o site como está
  if (ORDER) for (const o of ORDER) new Image().src = o.url;   // já deixa as artes baixadas
}).catch(() => {});

// Camadas que se movem por cima da página (fileira de pacotes, cópia do painel) ficam dentro da área da
// página do site (.rp), que é isolada: assim o cabeçalho fixo (z-index 60 lá dentro) fica sempre na frente.
const layerHost = () => document.querySelector('#app .rp') || document.body;
function hostOffset(el) {
  if (el === document.body || getComputedStyle(el).position === 'static') return { x: 0, y: 0 };
  const r = el.getBoundingClientRect();
  return { x: r.left + scrollX + el.clientLeft, y: r.top + scrollY + el.clientTop };
}

function packSwap() {
  let car = null, els = [], geo = null, pos = 0, target = 0, anim = null, raf = 0, token = 0, drag = null;
  const N = () => ORDER.length;
  const wrapIdx = i => ((Math.round(i) % N()) + N()) % N();
  const wrapD = d => { const n = N(); d = ((d % n) + n) % n; return d > n / 2 ? d - n : d; };   // distância mais curta no loop
  const pageId = packId;

  function build() {
    car = document.createElement('div'); car.className = 'rx-car';
    car.setAttribute('role', 'group'); car.setAttribute('aria-label', 'Pacotes');
    els = ORDER.map((o, i) => {
      const a = document.createElement('a');
      a.className = 'rx-car-item'; a.href = packHref(o.id); a.setAttribute('aria-label', o.name); a.draggable = false;
      a.innerHTML = '<img alt="" draggable="false">'; a.firstChild.src = o.url;
      a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (drag?.moved) return; select(i); });
      car.append(a); return a;
    });
    // arrastar / deslizar o dedo também move a fileira
    car.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, p: pos, moved: false, id: e.pointerId }; });
    car.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id || !geo) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 8) { drag.moved = true; car.setPointerCapture(e.pointerId); anim = null; }
      if (drag.moved) { pos = drag.p - dx / geo.gap; draw(); }
    });
    const up = () => {
      if (!drag) return; const d = drag; setTimeout(() => { if (drag === d) drag = null; }, 0);
      if (d.moved) select(wrapIdx(pos + Math.sign(pos - d.p) * .3), true);
    };
    car.addEventListener('pointerup', up); car.addEventListener('pointercancel', up);
    layerHost().append(car);
  }

  // posição e tamanho das três vagas, medidos no palco do próprio site (que fica invisível por baixo)
  function measure() {
    const st = document.querySelector('.pd-top .pd-stage');
    const m = st?.querySelector('.pd-main .pouch-skin'), sd = st?.querySelector('.pd-nb .pouch-skin');
    if (!m) return false;
    const R = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY, w: el.offsetWidth, h: el.offsetHeight }; };
    const M = R(m), S = sd ? R(sd) : { x: M.x + M.w * .8, y: M.y, w: M.w * .45 }, sr = st.getBoundingClientRect();
    geo = { M, k: S.w / M.w, gap: Math.max(40, Math.abs(S.x - M.x)) * (innerWidth <= 720 ? 1.2 : 1), sy: S.y - M.y,   // no celular os laterais ficam mais afastados
      // a área da fileira: folga em cima/embaixo; sem rolagem lateral (corta na borda da janela)
      // largura da janela inteira: os pacotes não são recortados na borda do palco, só na borda da tela
      left: scrollX, right: document.documentElement.clientWidth + scrollX,
      top: sr.top + scrollY - 90, bottom: sr.bottom + scrollY + 90 };
    if (car.parentElement !== layerHost()) layerHost().append(car);           // o site pode recriar a página
    const o = hostOffset(car.parentElement);
    Object.assign(car.style, { left: `${geo.left - o.x}px`, top: `${geo.top - o.y}px`, width: `${geo.right - geo.left}px`, height: `${geo.bottom - geo.top}px` });
    return true;
  }

  function draw() {
    if (!geo) return;
    const { M, k, gap, sy } = geo, cx = M.x - geo.left, cy = M.y - geo.top;
    els.forEach((el, i) => {
      const d = wrapD(i - pos), a = Math.abs(d), sg = Math.sign(d) || 0;
      const near = Math.min(a, 1), far = Math.max(0, a - 1);
      const x = sg * (gap * near + gap * .72 * far), y = sy * near;
      const sc = (1 + (k - 1) * near) * (1 - .22 * Math.min(far, 1));
      const op = a <= 1 ? 1 - .58 * a : Math.max(0, .42 * (1 - far));
      el.style.width = `${M.w}px`; el.style.height = `${M.h}px`;
      el.style.transform = `translate(${cx - M.w / 2 + x}px, ${cy - M.h / 2 + y}px) rotate(${sg * Math.min(a, 1.4) * 6}deg) scale(${sc})`;
      el.style.opacity = op; el.style.zIndex = String(100 - Math.round(a * 10));
      // sem filter aqui: no Safari do iPhone, filter + transform + opacity nos pacotes laterais fazia
      // eles não serem desenhados (só o do meio aparecia). A transparência já os distingue.
      el.style.visibility = op < .01 ? 'hidden' : '';
      el.tabIndex = a < .5 || (a > .5 && a < 1.5) ? 0 : -1;
      el.classList.toggle('is-main', a < .5);
      el.toggleAttribute('aria-current', a < .5);
    });
  }

  function loop(now) {
    raf = 0;
    if (anim) {
      const t = Math.min(1, (now - anim.t0) / anim.dur), e = t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      pos = anim.from + (anim.to - anim.from) * e;
      if (t >= 1) { pos = anim.to; anim = null; }
      draw();
    }
    if (anim) raf = requestAnimationFrame(loop);
  }
  function slideTo(to, instant) {
    if (instant || reduced()) { anim = null; pos = target = to; draw(); return; }
    target = to;
    anim = { from: pos, to, t0: performance.now(), dur: 420 + 160 * Math.min(3, Math.abs(to - pos)) };
    if (!raf) raf = requestAnimationFrame(loop);
  }

  // escolhe o pacote i: desliza até ele e manda o site abrir a página dele
  function select(i, fromDrag) {
    const d = wrapD(i - target);
    if (Math.abs(d) < .5) { if (fromDrag) slideTo(target); return; }   // soltou perto do mesmo: volta ao lugar
    slideTo(target + d);
    const o = ORDER[i];
    setTint(o);
    if (o.id === pageId()) return;
    const top = document.querySelector('.pd-top'), id = ++token;
    const old = top ? snapshot(top) : null;
    fadeOutPanel(top, Math.sign(d));
    navigate(packHref(o.id));
    waitForPack(o, top).then(fresh => {
      if (!fresh || id !== token) return;
      measure(); draw();
      root.classList.remove('rx-swapping');
      const nb = fresh.querySelector('.pd-buy');
      if (nb) [...nb.children].forEach((el, j) => el.animate([{ opacity: 0, transform: `translateX(${Math.sign(d) * 18}px)` }, { opacity: 1, transform: 'none' }],
        { duration: 380, delay: j * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
      if (old) { countUp(fresh, old); meters(fresh, old); }
      for (const sec of document.querySelectorAll('.pd-sec')) sec.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 80, easing: 'ease-out', fill: 'backwards' });
    });
  }

  // o texto do painel antigo some enquanto o novo carrega
  let ghost = null;
  function fadeOutPanel(top, dir) {
    ghost?.remove(); ghost = null;
    const buy = top?.querySelector('.pd-buy'); if (!buy) return;
    const r = buy.getBoundingClientRect();
    ghost = buy.cloneNode(true); ghost.classList.add('rx-buy-ghost'); ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
    const host = layerHost(), o = hostOffset(host);
    Object.assign(ghost.style, { left: `${r.left + scrollX - o.x}px`, top: `${r.top + scrollY - o.y}px`, width: `${r.width}px` });
    host.append(ghost);
    const g = ghost;
    g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 18}px)` }], { duration: 240, easing: 'ease-in', fill: 'forwards' })
      .finished.then(() => { g.remove(); if (ghost === g) ghost = null; });
    root.classList.add('rx-swapping');
  }

  // usa o roteador do próprio site (sem recarregar): um <a> temporário que ele intercepta
  function navigate(href) {
    const a = document.createElement('a'); a.href = href; a.hidden = true;
    document.body.append(a); a.click(); a.remove();
  }
  function waitForPack(kv, before) {
    return new Promise(res => {
      const t0 = performance.now();
      const look = () => {
        const top = document.querySelector('.pd-top'), h = top?.querySelector('.pd-buy h1');
        if (h && top !== before && (!kv || kvOf(h.textContent) === kv) && top.querySelector('.pd-odd-meter i')) return res(top);
        if (performance.now() - t0 > 10000) { root.classList.remove('rx-swapping'); return res(null); }
        requestAnimationFrame(look);
      };
      look();
    });
  }

  // liga/desliga conforme a página e acompanha voltar/avançar do navegador
  let frame = 0;
  const sync = () => {
    frame = 0;
    const on = onPackPage() && ORDER && !document.querySelector('.pd-err, .pd .empty');
    root.classList.toggle('rx-car-on', !!on);
    if (!on) { if (car) car.hidden = true; return; }
    if (!car) build();
    car.hidden = false;
    const hasStage = measure();
    if (!geo) return;                                         // ainda sem medida: espera o palco aparecer
    const i = ORDER.findIndex(o => o.id === pageId());
    if (i >= 0 && wrapIdx(target) !== i) {
      const d = wrapD(i - target);
      slideTo(target + d, !car.dataset.ready);                // primeira vez: já começa no lugar
      setTint(ORDER[i]);
    }
    car.dataset.ready = '1';
    if (hasStage && !anim) draw();
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(sync); };
  orderReady.then(() => {
    new MutationObserver(queue).observe(app, { subtree: true, childList: true });
    addEventListener('popstate', queue);
    addEventListener('resize', () => { if (car && !car.hidden) { measure(); draw(); } });
    queue();
  });
  // as setas do site (pacote anterior/próximo) também passam pela fileira
  document.addEventListener('click', e => {
    const link = e.target.closest?.('.pd-nb[href]');
    if (!link || !car || car.hidden || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = idDe(link.getAttribute('href'));
    const i = ORDER.findIndex(o => o.id === id);
    if (i < 0) return;
    e.preventDefault(); select(i);
  }, true);
}

/* números e barras do painel antes da troca */
function snapshot(top) {
  return {
    texts: textNodes(top.querySelector('.pd-buy')).map(n => n.nodeValue),
    meters: [...top.querySelectorAll('.pd-odd-meter i')].map(i => i.style.width),
  };
}
function textNodes(el) {
  const out = []; if (!el) return out;
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) if (/\d/.test(n.nodeValue)) out.push(n);
  return out;
}
const NUM = /\d{1,3}(?:\.\d{3})*(?:,\d+)?|\d+(?:,\d+)?/g;
const parseBR = s => Number(s.replace(/\./g, '').replace(',', '.'));
const fmtBR = (v, dec) => v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
// cada texto com número conta do valor antigo até o novo (mesma posição no painel)
function countUp(top, old) {
  const nodes = textNodes(top.querySelector('.pd-buy'));
  const jobs = [];
  nodes.forEach((n, i) => {
    const to = n.nodeValue, from = old.texts[i];
    if (!from || from === to) return;
    const a = to.match(NUM), b = from.match(NUM);
    if (!a || !b || a.length !== b.length) return;
    jobs.push({ n, to, parts: a.map((s, k) => ({ to: parseBR(s), from: parseBR(b[k]), dec: (s.split(',')[1] || '').length })), last: null });
  });
  if (!jobs.length) return;
  const D = 650, t0 = performance.now();
  const step = now => {
    const k = Math.min(1, (now - t0) / D), e = 1 - (1 - k) ** 3;
    for (const j of jobs) {
      if (j.last !== null && j.n.nodeValue !== j.last) { j.dead = true; continue; }   // o site reescreveu (ex.: quantidade): deixa
      if (j.dead) continue;
      let i = 0;
      const v = k < 1 ? j.to.replace(NUM, () => { const p = j.parts[i++]; return fmtBR(p.from + (p.to - p.from) * e, p.dec); }) : j.to;
      j.n.nodeValue = v; j.last = v;
    }
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
// barras das chances crescem/encolhem do tamanho antigo para o novo
function meters(top, old) {
  [...top.querySelectorAll('.pd-odd-meter i')].forEach((i, k) => {
    const from = old.meters[k]; if (!from || from === i.style.width) return;
    i.animate([{ width: from }, { width: i.style.width }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
  });
}

/* ---------- 2. esteira "O que pode vir" + visualizador ------------------ */
function cardReel() {
  let reel = null, frame = 0;
  const viewer = makeViewer();
  const allCards = makeAllCards();

  const scan = () => {
    frame = 0;
    const grid = onPackPage() && [...document.querySelectorAll('.pd-sec')].find(s => /pode vir/i.test(s.querySelector('h2')?.textContent || ''))?.querySelector('.pd-grid');
    if (!grid) { if (reel) { reel.destroy(); reel = null; } root.classList.remove('rx-reel-on'); return; }
    // mostra todas as cartas (o site lista 12 de início) e esconde a grade
    const more = grid.parentElement.querySelector('.pd-more');
    if (more && /ver todas/i.test(more.textContent)) { more.click(); return; }
    const cards = [...grid.querySelectorAll('.pd-card')].map(c => ({
      src: c.querySelector('img')?.getAttribute('src'), name: c.querySelector('img')?.alt || c.querySelector('b')?.textContent || '',
      price: c.querySelector('.money')?.textContent || '', rar: [...c.classList].find(x => x.startsWith('r-')) || '',
    })).filter(c => c.src);
    const key = cards.map(c => c.src).join('|');
    if (reel?.key === key && reel.el.isConnected) return;
    reel?.destroy();
    root.classList.add('rx-reel-on');
    // clicar numa carta da esteira abre o modal já no bloco de informações dela
    reel = makeReel(cards, key, { show: (card, from, done, i) => allCards.open(cards, from, { at: i, onClose: done }) });
    grid.before(reel.el);
    // botão "Ver todas as cartas" embaixo da esteira: abre a lista completa num modal
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'rx-all-btn';
    btn.innerHTML = `<span>Ver todas as ${cards.length} cartas</span><svg viewBox="0 0 8 8" aria-hidden="true" shape-rendering="crispEdges"><path d="M0 0h3v3H0zM5 0h3v3H5zM0 5h3v3H0zM5 5h3v3H5z" fill="currentColor"/></svg>`;
    btn.addEventListener('click', () => allCards.open(cards, btn));
    reel.el.after(btn);
    const destroy = reel.destroy; reel.destroy = () => { destroy(); btn.remove(); };
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(scan); };
  new MutationObserver(queue).observe(app, { subtree: true, childList: true });
  addEventListener('popstate', queue);
  queue();
}

function makeReel(cards, key, viewer) {
  const el = document.createElement('div');
  el.className = 'rx-reel'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Cartas que podem vir. Clique numa carta para ver de perto.');
  const track = document.createElement('div'); track.className = 'rx-reel-track'; el.append(track);
  let items = [], setW = 0, offset = 0, speed = 0, target = 1, raf = 0, last = 0, paused = false, visible = true, dragging = null;
  const SPEED = 46;                                   // px por segundo

  function build() {
    track.textContent = '';
    const w = el.clientWidth || innerWidth;
    const one = cards.length;
    // repete a lista até cobrir a largura duas vezes, para o loop não ter buraco
    const probe = Math.max(1, one);
    let copies = 2; const est = probe * cardW();
    while (est * copies < w * 2 + est) copies++;
    items = [];
    for (let c = 0; c < copies; c++) cards.forEach((card, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = `rx-reel-card ${card.rar}`;
      if (c) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
      b.setAttribute('aria-label', `${card.name}, ${card.price}. Ver de perto`);
      b.innerHTML = '<span class="rx-reel-art"><img alt="" loading="lazy" decoding="async"></span><b></b><span class="money"></span>';
      b.querySelector('img').src = card.src; b.querySelector('b').textContent = card.name; b.querySelector('.money').textContent = card.price;
      b.addEventListener('click', ev => { if (dragging?.moved) return ev.preventDefault(); open(i, b); });
      b.addEventListener('focus', () => { if (!c) { const x = b.offsetLeft + b.offsetWidth / 2 - el.clientWidth / 2; offset = ((x % setW) + setW) % setW; place(); } });
      track.append(b); items.push(b);
    });
    setW = cards.length ? items[cards.length]?.offsetLeft - items[0].offsetLeft || est : 0;
    place();
  }
  function cardW() { const v = getComputedStyle(el).getPropertyValue('--rx-cw'); return (parseFloat(v) || 150) + (parseFloat(getComputedStyle(el).getPropertyValue('--rx-gap')) || 28); }

  // posição + carta do meio maior
  function place() {
    if (!setW) return;
    offset = ((offset % setW) + setW) % setW;
    track.style.transform = `translate3d(${-offset}px,0,0)`;
    const mid = el.clientWidth / 2, pitch = cardW() || 150;
    for (const b of items) {
      const cx = b.offsetLeft + b.offsetWidth / 2 - offset;
      const d = Math.abs(cx - mid) / pitch;                      // distância em "cartas" até o meio
      const k = 1 / (1 + (d / 2.45) ** 8);                       // platô: as 5 do meio (até 2 cartas de cada lado) ficam em destaque
      b.style.setProperty('--s', (1 + .26 * k).toFixed(3));
      b.style.setProperty('--f', (.6 + .4 * k).toFixed(3));
      b.style.setProperty('--lab', Math.max(0, Math.min(1, (k - .35) * 2.2)).toFixed(2));
      b.style.zIndex = Math.round(k * 10);
      b.classList.toggle('is-mid', k > .6);
    }
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    if (jump) {                                                  // pulo das setas: anda rápido e suave até o alvo
      const t = Math.min(1, (now - jump.t0) / jump.dur), e = t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      offset = jump.from + (jump.to - jump.from) * e; place();
      if (t >= 1) { jump = null; speed = 0; }
      return;
    }
    const goal = paused || dragging || reduced() || !visible ? 0 : target;
    speed += (goal - speed) * Math.min(1, dt * 4);               // acelera e freia suave
    if (Math.abs(speed) > .001) { offset += SPEED * speed * dt; place(); }
  }

  // setas: a primeira carta cortada na borda direita vai para a borda esquerda (e o contrário)
  let jump = null;
  function step(dir) {
    const W = el.clientWidth, pad = Math.max(24, W * .04);
    const boxes = items.map(b => ({ x: b.offsetLeft - offset, w: b.offsetWidth }));
    let shift;
    if (dir > 0) {
      const c = boxes.filter(b => b.x + b.w > W - pad && b.x < W).sort((a, b) => a.x - b.x)[0];
      shift = c ? c.x - pad : W * .8;
    } else {
      const c = boxes.filter(b => b.x < pad && b.x + b.w > 0).sort((a, b) => b.x - a.x)[0];
      shift = c ? (c.x + c.w) - (W - pad) : -W * .8;
    }
    if (Math.abs(shift) < 8) shift = dir * (cardW() || 150);
    const from = jump ? jump.to : offset;
    jump = { from: offset, to: from + shift, t0: performance.now(), dur: reduced() ? 1 : 650 };
  }
  for (const dir of [-1, 1]) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = `rx-reel-arrow ${dir < 0 ? 'l' : 'r'}`;
    b.setAttribute('aria-label', dir < 0 ? 'Cartas anteriores' : 'Próximas cartas');
    // seta em pixel art (8x8), virada para a esquerda na seta da esquerda
    b.innerHTML = `<svg viewBox="0 0 8 8" aria-hidden="true" shape-rendering="crispEdges"${dir < 0 ? ' style="transform:scaleX(-1)"' : ''}><path d="M3 0h1v1h1v1h1v1h1v2H6v1H5v1H4v1H3V6h1V5H0V3h4V2H3z" fill="currentColor"/></svg>`;
    b.addEventListener('pointerdown', e => e.stopPropagation());           // não começa arraste
    b.addEventListener('click', e => { e.stopPropagation(); step(dir); });
    el.append(b);
  }

  // arrastar com o dedo/mouse também move a esteira
  el.addEventListener('pointerdown', e => { if (e.button) return; dragging = { x: e.clientX, o: offset, moved: false, id: e.pointerId }; });
  el.addEventListener('pointermove', e => {
    if (!dragging || e.pointerId !== dragging.id) return;
    const dx = e.clientX - dragging.x;
    if (Math.abs(dx) > 6 && !dragging.moved) { dragging.moved = true; el.setPointerCapture(e.pointerId); el.classList.add('dragging'); }
    if (dragging.moved) { offset = dragging.o - dx; place(); }
  });
  const endDrag = () => { if (!dragging) return; const d = dragging; el.classList.remove('dragging'); setTimeout(() => { if (dragging === d) dragging = null; }, 0); };
  el.addEventListener('pointerup', endDrag); el.addEventListener('pointercancel', endDrag);
  el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') target = .35; });   // passa o mouse: desacelera
  el.addEventListener('pointerleave', () => { target = 1; });
  el.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); offset += (e.key === 'ArrowRight' ? 1 : -1) * cardW(); place();
  });

  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
  io.observe(el);
  const ro = new ResizeObserver(() => { const keep = setW ? offset / setW : 0; build(); offset = keep * setW; place(); });
  ro.observe(el);
  const onVis = () => { last = 0; };
  document.addEventListener('visibilitychange', onVis);

  function open(i, from) {
    paused = true; speed = 0;
    viewer.show(cards[i], from, () => { paused = false; from.focus({ preventScroll: true }); }, i);
  }

  requestAnimationFrame(() => { build(); raf = requestAnimationFrame(loop); });
  return {
    el, key,
    destroy() { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', onVis); el.remove(); },
  };
}

function makeViewer() {
  const dlg = document.createElement('dialog');
  dlg.className = 'rx-viewer'; dlg.setAttribute('aria-label', 'Carta');
  dlg.innerHTML = `
    <button class="rx-v-x" type="button" aria-label="Fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="3" stroke-linecap="square"/></svg></button>
    <div class="rx-v-stage">
      <div class="rx-v-card">
        <div class="rx-v-face rx-v-front"><img alt=""></div>
        <div class="rx-v-face rx-v-back"><img alt="" src="${daqui('../assets/card-back.jpg')}"><span class="rx-v-back-fallback" aria-hidden="true"><img alt="" src="${daqui('../nyzor/mascote/rasguinho.svg')}"></span></div>
      </div>
    </div>
    <div class="rx-v-info"><b class="rx-v-name"></b><span class="money rx-v-price"></span></div>
    <button class="btn white rx-v-flip" type="button" aria-pressed="false">Ver verso</button>`;
  document.body.append(dlg);
  const $ = s => dlg.querySelector(s);
  const card = $('.rx-v-card'), flipBtn = $('.rx-v-flip'), front = $('.rx-v-front img'), backImg = $('.rx-v-back > img');
  backImg.addEventListener('error', () => dlg.classList.add('no-back'));   // sem o verso oficial no clone público
  let onClose = null, flipped = false;

  const setFlip = v => {
    flipped = v; card.classList.toggle('flipped', v);
    flipBtn.textContent = v ? 'Ver frente' : 'Ver verso'; flipBtn.setAttribute('aria-pressed', v);
    $('.rx-v-front').setAttribute('aria-hidden', v); $('.rx-v-back').setAttribute('aria-hidden', !v);
  };
  flipBtn.addEventListener('click', () => setFlip(!flipped));
  card.addEventListener('click', () => setFlip(!flipped));
  $('.rx-v-x').addEventListener('click', () => close());
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });      // clique fora da carta
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });       // Esc
  // inclina a carta com o mouse
  dlg.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reduced()) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    card.style.setProperty('--ry', `${Math.max(-1, Math.min(1, x)) * 14}deg`); card.style.setProperty('--rx', `${Math.max(-1, Math.min(1, -y)) * 10}deg`);
  });
  dlg.addEventListener('pointerleave', () => { card.style.removeProperty('--ry'); card.style.removeProperty('--rx'); });

  let fromEl = null;
  function show(c, from, done) {
    onClose = done; fromEl = from; setFlip(false);
    front.src = c.src;                                             // a pequena já está em cache: aparece na hora
    front.alt = c.name; $('.rx-v-name').textContent = c.name; $('.rx-v-price').textContent = c.price;
    dlg.setAttribute('aria-label', c.name);
    const big = hiRes(c.src);
    if (big !== c.src) { const im = new Image(); im.onload = () => { if (front.alt === c.name) front.src = big; }; im.src = big; }
    dlg.showModal(); flipBtn.focus({ preventScroll: true });
    if (reduced()) return;
    // a carta sai do lugar dela na esteira e cresce até o centro
    const a = from.querySelector('.rx-reel-art').getBoundingClientRect(), b = card.getBoundingClientRect();
    const k = a.width / b.width, dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
    card.parentElement.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${k})` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
    dlg.animate([{ backgroundColor: 'rgba(3,5,18,0)' }, { backgroundColor: 'rgba(3,5,18,.9)' }], { duration: 300, easing: 'ease-out' });
    for (const s of ['.rx-v-info', '.rx-v-flip', '.rx-v-x']) $(s).animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 200, fill: 'backwards', easing: 'ease-out' });
  }
  async function close() {
    if (!dlg.open) return;
    if (!reduced() && fromEl?.isConnected) {
      const a = fromEl.querySelector('.rx-reel-art').getBoundingClientRect(), b = card.getBoundingClientRect();
      const k = a.width / b.width, dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
      for (const s of ['.rx-v-info', '.rx-v-flip', '.rx-v-x']) $(s).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' });
      const bg = dlg.animate([{ backgroundColor: 'rgba(3,5,18,.9)' }, { backgroundColor: 'rgba(3,5,18,0)' }], { duration: 320, fill: 'forwards' });
      await card.parentElement.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) scale(${k})`, opacity: flipped ? 0 : 1 }],
        { duration: 320, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }).finished.catch(() => {});
      dlg.getAnimations({ subtree: true }).forEach(x => x.cancel()); bg.cancel();
    }
    dlg.close(); setFlip(false);
    const f = onClose; onClose = null; f?.();
  }
  return { show };
}
/* ---------- 2b. modal "Ver todas as cartas": grade com todas as cartas do pacote e os dados de cada uma ---------- */
// Dados: a própria API do site (/v1/offers/<id>) — nome, valor e, quando vierem, coleção, número, idioma,
// condição, graduação, jogo e tipo. A faixa (raridade), a chance da faixa e os valores da faixa saem das
// faixas do pacote. As imagens são as mesmas que o site já resolveu na grade (mesma ordem da lista).
const RAR_PT = { common: 'Comum', uncommon: 'Incomum', rare: 'Raro', epic: 'Épico', legendary: 'Lendário', mythic: 'Mítico' };
const brl = minor => (minor / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const pctBps = bps => `${(bps / 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;
const offerCache = new Map();
async function offerData(id) {
  if (!offerCache.has(id)) offerCache.set(id, fetch(`/v1/offers/${id}`).then(r => (r.ok ? r.json() : null)).catch(() => null));
  return offerCache.get(id);
}
function cardFacts(item, bands, packName) {
  const ref = item?.referenceMinor;
  const band = ref != null && bands?.length ? (bands.find(b => ref >= b.minMinor && ref <= b.maxMinor) || bands[bands.length - 1]) : null;
  const pick = (...keys) => { for (const k of keys) { const v = k.split('.').reduce((o, p) => o?.[p], item); if (v != null && v !== '') return v; } return null; };
  const grading = pick('grading');
  const facts = [
    ['Coleção', pick('set', 'setName', 'card.set', 'collection')],
    ['Número', pick('number', 'card.number', 'collectorNumber')],
    ['Jogo', pick('game', 'card.game')],
    ['Tipo', pick('type', 'supertype', 'card.type')],
    ['Idioma', pick('language', 'card.language')],
    ['Condição', pick('condition', 'card.condition')],
    ['Graduação', grading && typeof grading === 'object' ? [grading.company, grading.scale ?? grading.grade].filter(Boolean).join(' ') : (grading || (item ? 'Sem graduação' : null))],
    ['Faixa', band ? (RAR_PT[band.rarity] || band.rarity) : null],
    ['Chance da faixa', band?.chanceBps != null ? pctBps(band.chanceBps) : null],
    ['Valores da faixa', band ? `${brl(band.minMinor)} a ${brl(band.maxMinor)}` : null],
    ['Pacote', packName || null],
  ].filter(([, v]) => v != null && v !== '');
  return { band, facts };
}

function makeAllCards() {
  const dlg = document.createElement('dialog');
  dlg.className = 'rx-all'; dlg.setAttribute('aria-labelledby', 'rx-all-title');
  dlg.innerHTML = `
    <div class="rx-all-panel">
      <header class="rx-all-head">
        <div><p class="rx-all-kick"></p><h2 id="rx-all-title">O que pode vir</h2></div>
        <button class="rx-all-x" type="button" aria-label="Fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="3" stroke-linecap="square"/></svg></button>
      </header>
      <div class="rx-all-tools" role="toolbar" aria-label="Filtrar e ordenar">
        <div class="rx-all-chips" role="group" aria-label="Faixa"></div>
        <button class="rx-all-sort" type="button" aria-label="Ordenar por valor"></button>
      </div>
      <div class="rx-all-body">
        <ul class="rx-all-grid" role="list"></ul>
        <section class="rx-all-detail" hidden aria-live="polite"></section>
      </div>
    </div>`;
  document.body.append(dlg);
  const $ = sel => dlg.querySelector(sel);
  const grid = $('.rx-all-grid'), detail = $('.rx-all-detail'), chips = $('.rx-all-chips'), sortBtn = $('.rx-all-sort');
  let items = [], filter = 'all', desc = true, from = null, lastTile = null;

  const close = () => { if (dlg.open) dlg.close(); };
  dlg.addEventListener('close', () => { showGrid(); const f = onClose; onClose = null; if (f) f(); else from?.focus({ preventScroll: true }); });
  $('.rx-all-x').addEventListener('click', close);
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  dlg.addEventListener('cancel', e => { if (!detail.hidden) { e.preventDefault(); showGrid(); } });   // Esc no detalhe volta à lista
  sortBtn.addEventListener('click', () => { desc = !desc; renderGrid(); });

  let onClose = null;
  async function open(domCards, opener, { at = null, onClose: closed = null } = {}) {
    from = opener; onClose = closed;
    const id = packId();
    const packName = document.querySelector('.pd-buy h1')?.textContent?.trim() || '';
    $('.rx-all-kick').textContent = packName ? `Pacote ${packName}` : '';
    dlg.style.setProperty('--pk', getComputedStyle(root).getPropertyValue('--rx-pd-b') || '#0A3FD0');
    dlg.style.setProperty('--pk2', getComputedStyle(root).getPropertyValue('--rx-pd-a') || '#0A1440');
    // abre já com o que a página tem; completa com os dados da API quando chegarem
    items = domCards.map((c, i) => ({ i, src: c.src, name: c.name, priceText: c.price, rar: c.rar.replace(/^r-/, ''), data: null, facts: null }));
    filter = 'all'; desc = true;
    renderAll(packName, null);
    dlg.showModal();
    if (at != null && items[at]) { lastTile = at; showDetail(items[at], false); }
    if (!reduced()) dlg.querySelector('.rx-all-panel').animate([{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    const offer = id ? await offerData(id) : null;
    if (!offer || !dlg.open) return;
    const bands = offer.slots?.[0]?.bands || [];
    const show = offer.showcase || [];
    items.forEach((it, i) => {
      const d = show[i] && show[i].name === it.name ? show[i] : show.find(x => x.name === it.name) || null;
      it.data = d;
      const { band, facts } = cardFacts(d, bands, packName);
      it.facts = facts; it.ref = d?.referenceMinor;
      if (band) it.rar = band.rarity;
    });
    renderAll(packName, bands);
  }

  function renderAll(packName, bands) {
    $('#rx-all-title').textContent = `O que pode vir · ${items.length} cartas`;
    // filtros por faixa (só as que existem neste pacote)
    const order = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
    const have = order.filter(r => items.some(it => it.rar === r));
    chips.innerHTML = '';
    for (const r of ['all', ...have]) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = `rx-all-chip${r === 'all' ? '' : ` r-${r}`}`; b.dataset.r = r;
      const n = r === 'all' ? items.length : items.filter(it => it.rar === r).length;
      b.innerHTML = `${r === 'all' ? '' : '<i class="rx-gem" aria-hidden="true"></i>'}<span>${r === 'all' ? 'Todas' : RAR_PT[r] || r}</span><small>${n}</small>`;
      b.setAttribute('aria-pressed', r === filter);
      b.addEventListener('click', () => { filter = r; renderAll(packName, bands); });
      chips.append(b);
    }
    renderGrid();
    if (!detail.hidden && lastTile != null) showDetail(items[lastTile], false);
  }

  function renderGrid() {
    sortBtn.innerHTML = `<span>Valor</span><b aria-hidden="true">${desc ? '▼' : '▲'}</b>`;
    sortBtn.setAttribute('aria-label', desc ? 'Ordenado do maior para o menor valor. Inverter' : 'Ordenado do menor para o maior valor. Inverter');
    const val = it => it.ref ?? (parseFloat(String(it.priceText).replace(/[^\d,]/g, '').replace(',', '.')) * 100 || 0);
    const list = items.filter(it => filter === 'all' || it.rar === filter).sort((a, b) => (desc ? val(b) - val(a) : val(a) - val(b)));
    grid.innerHTML = '';
    for (const it of list) {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button'; b.className = `rx-all-tile r-${it.rar}`;
      const sub = it.facts?.find(([k]) => k === 'Coleção')?.[1];
      const num = it.facts?.find(([k]) => k === 'Número')?.[1];
      b.innerHTML = `<span class="rx-all-art"><img alt="" loading="lazy" decoding="async"></span>
        <span class="rx-all-tag"><i class="rx-gem" aria-hidden="true"></i></span>
        <b class="rx-all-name"></b><span class="rx-all-sub"></span><span class="rx-all-val"></span>`;
      b.querySelector('img').src = it.src;
      b.querySelector('.rx-all-tag').append(RAR_PT[it.rar] || it.rar || '—');
      b.querySelector('.rx-all-name').textContent = it.name;
      b.querySelector('.rx-all-sub').textContent = [sub, num ? `#${num}` : null].filter(Boolean).join(' · ');
      b.querySelector('.rx-all-val').textContent = it.ref != null ? brl(it.ref) : it.priceText;
      b.setAttribute('aria-label', `${it.name}, ${RAR_PT[it.rar] || ''}, ${b.querySelector('.rx-all-val').textContent}. Ver dados da carta`);
      b.addEventListener('click', () => { lastTile = items.indexOf(it); showDetail(it, true); });
      li.append(b); grid.append(li);
    }
    for (const c of chips.children) c.setAttribute('aria-pressed', c.dataset.r === filter);
  }

  function showGrid() {
    detail.hidden = true; grid.hidden = false; $('.rx-all-tools').hidden = false;
    if (lastTile != null) grid.querySelectorAll('.rx-all-tile')[[...grid.querySelectorAll('.rx-all-tile')].findIndex(t => t.querySelector('.rx-all-name').textContent === items[lastTile]?.name)]?.focus({ preventScroll: false });
    lastTile = null;
  }

  function showDetail(it, animate) {
    grid.hidden = true; $('.rx-all-tools').hidden = true; detail.hidden = false;
    const facts = it.facts || [['Faixa', RAR_PT[it.rar] || it.rar], ['Pacote', document.querySelector('.pd-buy h1')?.textContent?.trim()]].filter(([, v]) => v);
    detail.className = `rx-all-detail r-${it.rar}`;
    detail.innerHTML = `
      <button class="rx-all-back" type="button"><svg viewBox="0 0 8 8" aria-hidden="true" shape-rendering="crispEdges"><path d="M4 1h1v1H4zM3 2h1v1H3zM2 3h5v2H2zM3 5h1v1H3zM4 6h1v1H4z" fill="currentColor"/></svg>Todas as cartas</button>
      <div class="rx-all-d">
        <div class="rx-all-dcard"><div class="rx-all-flip"><img class="f" alt=""><span class="b"><img alt="" src="${daqui('../assets/card-back.jpg')}"></span></div>
          <button class="rx-all-flipbtn" type="button" aria-pressed="false">Ver verso</button></div>
        <div class="rx-all-dinfo">
          <span class="rx-all-tag big"><i class="rx-gem" aria-hidden="true"></i></span>
          <h3 class="rx-all-dname"></h3>
          <p class="rx-all-dsub"></p>
          <div class="rx-all-price"><span>Valor de referência</span><b></b></div>
          <dl class="rx-all-facts"></dl>
        </div>
      </div>`;
    const big = it.src && /[?&]w=\d+/.test(it.src) ? it.src.replace(/([?&]w=)\d+/, '$1900') : it.src;
    detail.querySelector('img.f').src = it.src; detail.querySelector('img.f').alt = it.name;
    if (big !== it.src) { const im = new Image(); im.onload = () => { const f = detail.querySelector('img.f'); if (f) f.src = big; }; im.src = big; }
    detail.querySelector('.b img').addEventListener('error', e => { e.target.replaceWith(Object.assign(document.createElement('span'), { className: 'rx-all-backfb' })); });
    detail.querySelector('.rx-all-tag').append(RAR_PT[it.rar] || it.rar || '—');
    detail.querySelector('.rx-all-dname').textContent = it.name;
    const sub = facts.find(([k]) => k === 'Coleção')?.[1], num = facts.find(([k]) => k === 'Número')?.[1];
    detail.querySelector('.rx-all-dsub').textContent = [sub, num ? `#${num}` : null].filter(Boolean).join(' · ');
    detail.querySelector('.rx-all-price b').textContent = it.ref != null ? brl(it.ref) : it.priceText;
    const dl = detail.querySelector('.rx-all-facts');
    for (const [k, v] of facts) {
      if (k === 'Coleção' || k === 'Número') continue;
      const d = document.createElement('div'); d.className = 'rx-all-fact';
      d.innerHTML = '<dt></dt><dd></dd>'; d.firstChild.textContent = k; d.lastChild.textContent = v; dl.append(d);
    }
    const flip = detail.querySelector('.rx-all-flip'), fb = detail.querySelector('.rx-all-flipbtn');
    const toggle = () => { const on = !flip.classList.contains('on'); flip.classList.toggle('on', on); fb.textContent = on ? 'Ver frente' : 'Ver verso'; fb.setAttribute('aria-pressed', on); };
    fb.addEventListener('click', toggle); flip.addEventListener('click', toggle);
    detail.querySelector('.rx-all-back').addEventListener('click', showGrid);
    $('.rx-all-body').scrollTop = 0;
    if (animate && !reduced()) detail.animate([{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
    detail.querySelector('.rx-all-back').focus({ preventScroll: true });
  }
  return { open };
}

const hiRes = src => /[?&]w=\d+/.test(src) ? src.replace(/([?&]w=)\d+/, '$1900') : src;

/* ---------- 3. "Testar grátis" abre a abertura do projeto ---------------- */
// No site publicado o botão vai para /rasgar, que não faz parte deste repositório (dá "Fora de órbita").
// Aqui ele abre propostas/carta/abertura.html com o KV do pacote, e o "Voltar" de lá traz de volta.
function demoOpening() {
  document.addEventListener('click', e => {
    const btn = e.target.closest?.('.pd-demo');
    if (!btn || btn.disabled || !onPackPage()) return;
    const kv = kvOf(document.querySelector('.pd-buy h1')?.textContent);
    if (!kv?.design) return;                                   // pacote sem KV: deixa o comportamento do site
    e.preventDefault(); e.stopPropagation();
    const back = location.pathname + location.search;
    // cor e cor2: o fundo da abertura fica nas cores do pacote (ceu-cartas.js), como a página dele
    const cores = kv.fc && kv.fc2 ? `&cor=${encodeURIComponent(kv.fc)}&cor2=${encodeURIComponent(kv.fc2)}` : '';
    location.href = `${daqui('../propostas/carta/abertura.html')}?pack=${encodeURIComponent(kv.design)}&nome=${encodeURIComponent(kv.name)}&volta=${encodeURIComponent(back)}${cores}${btn.dataset.compra ? '&compra=1' : ''}${btn.dataset.guia ? '&guia=1' : ''}`;
  }, true);
}

/* ---------- 4. painel em blocos: marca a faixa mais provável e carrega as fontes pixel --------- */
function blockPanel() {
  if (!document.querySelector('link[data-rx-pxfont]')) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.rxPxfont = '';
    l.href = 'https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap';
    document.head.append(l);
  }
  let frame = 0;
  const mark = () => {
    frame = 0;
    const odds = [...document.querySelectorAll('.pd-buy .pd-odd')];
    if (!odds.length) return;
    const pct = el => parseFloat((el.querySelector('b')?.textContent || '0').replace(/\./g, '').replace(',', '.')) || 0;
    const top = odds.reduce((a, b) => (pct(b) > pct(a) ? b : a));
    // as outras faixas em pares: as 2 primeiras vão antes da mais provável, o resto depois;
    // se um grupo ficar ímpar, a última dele ocupa a linha toda (sem buraco)
    const rest = odds.filter(o => o !== top), before = rest.slice(0, 2), after = rest.slice(2);
    const lone = new Set([before.length % 2 ? before.at(-1) : null, after.length % 2 ? after.at(-1) : null]);
    const want = o => ({ 'rx-top': o === top, 'rx-before': before.includes(o), 'rx-wide': lone.has(o) });
    for (const o of odds) for (const [c, on] of Object.entries(want(o))) if (o.classList.contains(c) !== on) o.classList.toggle(c, on);
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(mark); };
  new MutationObserver(queue).observe(app, { subtree: true, childList: true, characterData: true });
  queue();
}

/* ---------- 6. chances dentro do botão "Ver chances" ------------------------------------------
   As faixas de valor e chance ficam fechadas; um botão no painel abre e fecha (aria-expanded).
   Aberto ou fechado vale para todos os pacotes até recarregar a página. */
let refit = () => {};
function oddsToggle() {
  let aberto = false, frame = 0;
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'rx-odds-btn'; btn.setAttribute('aria-controls', 'rx-odds');
  btn.innerHTML = '<i class="pd-gem" aria-hidden="true"></i><span class="rx-odds-t"></span><small class="rx-odds-s"></small><i class="rx-odds-seta" aria-hidden="true"></i>';
  const pinta = () => {
    const buy = document.querySelector('.pd-buy');
    const odds = buy?.querySelectorAll('.pd-odd') || [];
    btn.setAttribute('aria-expanded', String(aberto));
    btn.querySelector('.rx-odds-t').textContent = aberto ? 'Esconder chances' : 'Ver chances';
    const top = buy?.querySelector('.pd-odd.rx-top b')?.textContent;
    btn.querySelector('.rx-odds-s').textContent = top ? `${odds.length} faixas · mais provável ${top}` : `${odds.length} faixas de valor`;
  };
  const place = () => {
    frame = 0;
    const buy = document.querySelector('.pd-buy'), list = buy?.querySelector('.pd-odds');
    if (!list) return;
    list.id = 'rx-odds';
    if (btn.nextElementSibling !== list) list.before(btn);
    buy.classList.toggle('rx-odds-on', aberto);
    pinta();
  };
  btn.addEventListener('click', () => {
    aberto = !aberto;
    const buy = document.querySelector('.pd-buy');
    buy?.classList.toggle('rx-odds-on', aberto);
    if (aberto && !reduced()) {                   // as faixas entram uma depois da outra
      buy.querySelectorAll('.pd-odd').forEach(o => { o.classList.remove('rx-odd-entra'); void o.offsetWidth; o.classList.add('rx-odd-entra'); });
    }
    pinta(); refit();
  });
  const queue = () => { if (!frame) frame = requestAnimationFrame(place); };
  new MutationObserver(queue).observe(app, { subtree: true, childList: true, characterData: true });
  queue();
}

/* ---------- 7. linha do topo: título "Pacotes" à esquerda e "O que pode vir" à direita ---------
   Abre a lista com todas as cartas do pacote ("Ver todas as cartas"). Se a pessoa chegou com
   #o-que-pode-vir no endereço (botão da lista de pacotes no celular), a lista abre sozinha. */
function verCartas() {
  let frame = 0;
  const btn = document.createElement('button');
  // um ícone de cartas ao lado do nome do pacote (sem texto, para os pacotes subirem na tela)
  btn.type = 'button'; btn.className = 'rx-ver-cartas'; btn.title = 'O que pode vir';
  btn.setAttribute('aria-label', 'O que pode vir: ver todas as cartas do pacote');
  btn.innerHTML = '<svg viewBox="0 0 12 12" width="18" height="18" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" opacity=".55" d="M4 0h8v9h-1V1H4z"/><path fill="currentColor" d="M0 3h9v9H0zm1 1v7h7V4z"/><path fill="currentColor" d="M3 6h3v3H3z"/></svg>';
  const abre = () => {
    const all = document.querySelector('.rx-all-btn');
    if (all) { all.click(); return true; }
    const sec = [...document.querySelectorAll('.pd-sec')].find(s => /pode vir/i.test(s.querySelector('h2, h3')?.textContent || ''));
    sec?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    return !!sec;
  };
  btn.addEventListener('click', abre);
  const titulo = document.createElement('p');
  titulo.className = 'rx-pd-titulo'; titulo.setAttribute('role', 'heading'); titulo.setAttribute('aria-level', '2');
  titulo.textContent = 'Pacotes';
  const place = () => {
    frame = 0;
    if (!onPackPage()) return;
    const nome = document.querySelector('.pd-buy h1');
    if (nome && btn.parentElement !== nome) nome.append(btn);
    titulo.remove();
    if (location.hash === '#o-que-pode-vir' && document.querySelector('.rx-all-btn') && !document.querySelector('.rx-all-dlg[open], dialog[open]')) {
      history.replaceState(history.state, '', location.pathname + location.search);
      setTimeout(abre, 350);
    }
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(place); };
  new MutationObserver(queue).observe(app, { subtree: true, childList: true });
  addEventListener('popstate', queue);
  queue();
}

/* ---------- 5. valores grandes não cortam: o texto encolhe até caber ----------------------------
   O total do "Abrir por" (ex.: R$ 50.000,00 em 10x) e as faixas de valor das chances
   ficam menores quando não cabem, em vez de serem cortados com "…". */
function fitValues() {
  let frame = 0;
  // encolhe até `min`; se ainda não couber e `wrap`, quebra em 2 linhas (ex.: "R$ 25.001 a / R$ 138.000")
  const shrink = (el, box, min, wrap = false) => {
    if (!el.getClientRects().length) return;      // escondido (chances fechadas): mede quando abrir
    el.style.fontSize = ''; el.style.whiteSpace = ''; el.style.textOverflow = '';
    let fs = parseFloat(getComputedStyle(el).fontSize);
    // quando o próprio elemento é a caixa, mede o texto (a sobra pode invadir o padding sem aparecer no scrollWidth)
    const textOver = () => {
      const cs = getComputedStyle(el), r = document.createRange(); r.selectNodeContents(el);
      return r.getBoundingClientRect().width > el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) + 1;
    };
    const over = () => (box === el ? textOver() : box.scrollWidth > box.clientWidth + 1);
    if (!over()) return;
    fs = Math.max(min, Math.floor(fs * box.clientWidth / box.scrollWidth));    // primeiro palpite
    el.style.fontSize = fs + 'px';
    while (over() && fs > min) { fs -= 1; el.style.fontSize = fs + 'px'; }
    if (over() && wrap) { el.style.whiteSpace = 'normal'; el.style.textOverflow = 'clip'; }
  };
  const run = () => {
    frame = 0;
    const btn = document.querySelector('.pd-buy .btn.white'), money = btn?.querySelector('.money');
    if (money) {                                  // primeiro o valor (até 12px); depois o "Abrir por" também
      btn.style.fontSize = '';
      shrink(money, btn, 12);
      let fs = parseFloat(getComputedStyle(btn).fontSize);
      while (btn.scrollWidth > btn.clientWidth + 1 && fs > 9) { fs -= 1; btn.style.fontSize = fs + 'px'; }
      if (btn.scrollWidth > btn.clientWidth + 1) shrink(money, btn, 9);
    }
    for (const r of document.querySelectorAll('.pd-buy .pd-odd:not(.rx-top) .pd-odd-range')) shrink(r, r, 9, true);
    for (const r of document.querySelectorAll('.pd-buy .pd-odd.rx-top .pd-odd-range')) shrink(r, r, 8, true);
    for (const b of document.querySelectorAll('.pd-buy .pd-range b')) shrink(b, b, 8);   // blocos de menor/maior valor
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(run); };
  refit = queue;
  new MutationObserver(queue).observe(app, { subtree: true, childList: true, characterData: true });
  addEventListener('resize', queue);
  document.fonts?.ready.then(queue);
  document.fonts?.addEventListener?.('loadingdone', queue);
  queue();
}

// liga tudo (no fim do arquivo, depois de todas as declarações)
if (app) { packBackground(); packSwap(); cardReel(); demoOpening(); blockPanel(); oddsToggle(); verCartas(); fitValues(); }
