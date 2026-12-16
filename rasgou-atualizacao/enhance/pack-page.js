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
import { RX_KV } from './packs.js';

const app = document.querySelector('#app');
const root = document.documentElement;
const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => reducedMQ.matches;
const EASE = 'cubic-bezier(.65,0,.25,1)';
const onPackPage = () => /^\/packs\/[^/]+\/?$/.test(location.pathname);
const norm = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const NAMES = Object.keys(RX_KV).sort((a, b) => b.length - a.length);
const kvOf = text => { const t = norm(text); const n = NAMES.find(k => t.includes(norm(k))); return n ? RX_KV[n] : null; };

if (app) { packBackground(); packSwap(); cardReel(); }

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
  queue();
}

/* ---------- 1b. troca de pacote ----------------------------------------- */
function packSwap() {
  let busy = false;
  // fase de captura: roda antes do roteador do site, que ignora cliques já "preventDefault"
  document.addEventListener('click', e => {
    const link = e.target.closest?.('.pd-nb[href]');
    if (!link || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (busy || reduced()) { setTint(kvOf(link.getAttribute('aria-label'))); return; }   // sem animação: só troca a cor
    e.preventDefault();
    swap(link).catch(err => { console.warn('[pack-page] troca sem animação', err); cleanup(); });
  }, true);

  let ghost = null;
  function cleanup() {
    ghost?.remove(); ghost = null; busy = false;
    root.classList.remove('rx-swapping');
  }

  async function swap(link) {
    busy = true;
    const dir = link.classList.contains('r') ? 1 : -1;
    const href = link.getAttribute('href');
    const targetKv = kvOf(link.getAttribute('aria-label'));
    const top = document.querySelector('.pd-top');
    if (!top) { busy = false; return navigate(href); }

    // "fantasma" da parte de cima, parado no lugar, enquanto o site carrega o próximo pacote
    const r = top.getBoundingClientRect();
    ghost = top.cloneNode(true);
    ghost.classList.add('rx-ghost'); ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
    Object.assign(ghost.style, { position: 'absolute', left: `${r.left + scrollX}px`, top: `${r.top + scrollY}px`, width: `${r.width}px`, height: `${r.height}px`, margin: '0' });
    document.body.append(ghost);
    const old = snapshot(top);
    root.classList.add('rx-swapping');
    setTint(targetKv);

    // o pacote clicado vai para o centro; o do meio sai para o outro lado
    const q = s => ghost.querySelector(s);
    const main = q('.pd-main'), next = q(dir > 0 ? '.pd-nb.r' : '.pd-nb.l'), prev = q(dir > 0 ? '.pd-nb.l' : '.pd-nb.r');
    const mR = main?.getBoundingClientRect(), nR = next?.getBoundingClientRect();
    const D = 620, moves = [];
    if (main && nR) {
      const dx = (nR.left + nR.width / 2) - (mR.left + mR.width / 2);
      moves.push(main.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${dx * .9}px) scale(.42)`, opacity: 0 }], { duration: D, easing: EASE, fill: 'forwards' }));
    }
    if (next && mR) {
      const k = mR.width / nR.width;
      const dx = (mR.left + mR.width / 2) - (nR.left + nR.width / 2), dy = (mR.top + mR.height / 2) - (nR.top + nR.height / 2);
      next.style.zIndex = 3;
      moves.push(next.animate([{ transform: 'none', opacity: .42, filter: 'saturate(.75)' }, { transform: `translate(${dx}px, ${dy}px) rotate(${-dir * 6}deg) scale(${k})`, opacity: 1, filter: 'none' }],
        { duration: D, easing: EASE, fill: 'forwards' }));
    }
    if (prev) moves.push(prev.animate([{ transform: 'none', opacity: .42 }, { transform: `translateX(${-dir * 60}px)`, opacity: 0 }], { duration: D * .6, easing: 'ease-in', fill: 'forwards' }));
    const buy = q('.pd-buy');
    if (buy) moves.push(buy.animate([{ opacity: 1, transform: 'none' }, { opacity: .15, transform: `translateX(${-dir * 16}px)` }], { duration: 260, easing: 'ease-in', fill: 'forwards' }));

    navigate(href);
    const [fresh] = await Promise.all([waitForPack(targetKv, top), ...moves.map(a => a.finished)]);
    if (!fresh) { cleanup(); return; }

    // o novo pacote já está no centro, embaixo do fantasma: troca e anima o resto
    root.classList.remove('rx-swapping');
    const out = ghost; ghost = null;
    out.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-out', fill: 'forwards' }).finished.then(() => out.remove());
    const nt = fresh;
    for (const [sel, from] of [['.pd-nb.l', -1], ['.pd-nb.r', 1]]) {
      nt.querySelector(sel)?.animate([{ opacity: 0, transform: `translateX(${from * dir > 0 ? 50 : -50}px)` }, { opacity: .42, transform: 'none' }],
        { duration: 480, delay: 60, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    }
    const newBuy = nt.querySelector('.pd-buy');
    if (newBuy) [...newBuy.children].forEach((el, i) => el.animate([{ opacity: 0, transform: `translateX(${dir * 14}px)` }, { opacity: 1, transform: 'none' }],
      { duration: 420, delay: 40 + i * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    countUp(nt, old);
    meters(nt, old);
    for (const sec of document.querySelectorAll('.pd-sec')) sec.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 120, easing: 'ease-out', fill: 'backwards' });
    busy = false;
  }

  // usa o roteador do próprio site (sem recarregar): um <a> temporário que ele intercepta
  function navigate(href) {
    const a = document.createElement('a'); a.href = href; a.hidden = true;
    document.body.append(a); a.click(); a.remove();
  }

  // espera o painel do pacote novo aparecer (até 6 s)
  function waitForPack(kv, before) {
    return new Promise(res => {
      const t0 = performance.now();
      const look = () => {
        const top = document.querySelector('.pd-top'), h = top?.querySelector('.pd-buy h1');
        if (h && top !== before && (!kv || kvOf(h.textContent) === kv) && top.querySelector('.pd-odd-meter i')) return res(top);
        if (performance.now() - t0 > 6000) return res(null);
        requestAnimationFrame(look);
      };
      look();
    });
  }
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
    reel = makeReel(cards, key, viewer);
    grid.before(reel.el);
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
    const mid = el.clientWidth / 2, half = el.clientWidth / 2 || 1;
    for (const b of items) {
      const cx = b.offsetLeft + b.offsetWidth / 2 - offset;
      const d = Math.abs(cx - mid) / half;                       // 0 no meio, 1 na borda
      const k = Math.exp(-((d * 2.6) ** 2));                     // pico estreito no centro
      b.style.setProperty('--s', (1 + .42 * k).toFixed(3));
      b.style.setProperty('--f', (.55 + .45 * Math.min(1, k * 1.6 + .25)).toFixed(3));
      b.style.zIndex = Math.round(k * 10);
      b.classList.toggle('is-mid', k > .82);
    }
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    const goal = paused || dragging || reduced() || !visible ? 0 : target;
    speed += (goal - speed) * Math.min(1, dt * 4);               // acelera e freia suave
    if (Math.abs(speed) > .001) { offset += SPEED * speed * dt; place(); }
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
    viewer.show(cards[i], from, () => { paused = false; from.focus({ preventScroll: true }); });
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
        <div class="rx-v-face rx-v-back"><img alt="" src="/assets/card-back.jpg"><span class="rx-v-back-fallback" aria-hidden="true"><img alt="" src="/nyzor/mascote/rasguinho.svg"></span></div>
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
const hiRes = src => /[?&]w=\d+/.test(src) ? src.replace(/([?&]w=)\d+/, '$1900') : src;
