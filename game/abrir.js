// Rasgou game · abertura de 1 ou vários pacotes (abrir.html?id=<pacote>[&demo=1]).
// Lê as cartas sorteadas em sessionStorage 'rx-abrindo' (a compra em app.js já as guardou no Inventário).
// Fluxo: rasgar (arrastar na linha pontilhada, ou tocar / botão) → cartas de costas na cor da raridade →
// toque para virar (ou "Virar todas") → valor sobe → decidir (Vender / Guardar / Pedir envio).
// iPhone: o som só libera num toque (não num arrasto). Com o som ligado, o primeiro toque no pacote
// "pega" o pacote (pulinho com som) e só depois o arrasto rasga, como em propostas/vfx/opening.js (armaPegar).
import { pacote, kvImg, brl, esc, le, decide, demo, reduzido, rasguinho, ICO, RARIDADE } from './app.js';
import { createSound } from '../propostas/vfx/sound.js';
import { pref, savePref } from '../propostas/vfx/prefs.js';

const $ = s => document.querySelector(s);
const q = new URLSearchParams(location.search), id = q.get('id'), ehDemo = q.has('demo');
const espera = ms => new Promise(r => setTimeout(r, reduzido() ? 0 : ms));
let itens = [];
try { itens = JSON.parse(sessionStorage.getItem('rx-abrindo') || '[]'); } catch {}
const xp = Number(sessionStorage.getItem('rx-xp')) || 0;
try { sessionStorage.removeItem('rx-xp'); } catch {}
const o = id ? await pacote(id) : null;
const N = itens.length, um = N === 1;
const voltaHref = o ? `pacote.html?id=${encodeURIComponent(o.id)}` : 'pacotes.html';

/* ---------- cabeçalho com voltar e som */
let somOn = pref('som', true), pegar = false;
const sfx = createSound(() => somOn);
$('.ab-hd a').href = voltaHref;
$('.ab-hd a').insertAdjacentHTML('afterbegin', ICO.voltar);
$('.ab-hd a span').textContent = o?.name || 'Pacotes';
const btSom = $('.ab-hd .som');
const pintaSom = () => { btSom.innerHTML = somOn ? ICO.som : ICO.mudo; btSom.setAttribute('aria-pressed', String(somOn)); btSom.setAttribute('aria-label', somOn ? 'Som ligado. Desligar' : 'Som desligado. Ligar'); };
btSom.onclick = () => { somOn = !somOn; savePref('som', somOn); pintaSom(); if (somOn) { sfx.unlock(); sfx.blip(); } armaPegar(); };
pintaSom();
if (ehDemo) $('.ab-hd').insertAdjacentHTML('beforeend', '<span class="demo">Teste grátis</span>');

const palco = $('.ab'), dica = $('.ab-dica'), acoes = $('.ab-acoes');
const fala = (a, b = '') => { dica.innerHTML = `<b>${a}</b>${b ? `<span>${b}</span>` : ''}`; };

if (!o || !N) {
  $('.ab-hd h1').textContent = 'Abertura';
  fala('Nada para abrir agora', 'Escolha um pacote para abrir.');
  acoes.innerHTML = '<a class="bt pri lg block" href="pacotes.html">Ver pacotes</a>';
} else iniciar();

/* ================================================================ */
function armaPegar() {
  // som ligado e áudio ainda travado: o primeiro gesto é um toque no pacote
  let travado = false;
  try { travado = somOn && !(navigator.userActivation?.isActive) && (window.__rxAudioOk !== true); } catch {}
  pegar = travado && !!document.querySelector('.pac:not(.aberto)');
  document.querySelectorAll('.pac').forEach(p => p.classList.toggle('pegar', pegar));
}

function iniciar() {
  document.title = `Abrindo ${o.name} | Rasgou`;
  $('.ab-hd h1').textContent = um ? `Abrindo ${o.name}` : `${N} pacotes ${o.name}`;
  const colsP = N <= 3 ? N : N === 4 ? 2 : N <= 6 ? 3 : 5;
  const colsC = innerWidth >= 900 ? Math.min(N, 5) : N <= 3 ? N : N === 4 ? 2 : 3;
  palco.insertAdjacentHTML('beforeend', `
    <div class="ab-pacs${um ? ' um' : ''}" style="--cols:${colsP}" aria-hidden="true">${itens.map((_, i) => `
      <div class="pac idle" data-i="${i}"><img class="corpo" src="${kvImg(o.name)}" alt="" draggable="false"><img class="tira" src="${kvImg(o.name)}" alt="" draggable="false"><i class="corte"></i></div>`).join('')}
    </div>`);
  palco.append(acoes);
  const pacs = [...palco.querySelectorAll('.pac')], area = palco.querySelector('.ab-pacs');
  let abertos = 0;

  const dicaInicial = () => (pegar
    ? fala(um ? 'Toque no pacote para pegar' : 'Toque num pacote para pegar', um ? 'Depois arraste na linha pontilhada para rasgar.' : 'Depois arraste por cima deles para rasgar.')
    : fala(um ? 'Arraste na linha pontilhada para rasgar' : 'Arraste por cima dos pacotes', um ? 'Ou toque no pacote.' : 'Rasga todos de uma vez. Ou use o botão.'));
  armaPegar(); dicaInicial();
  acoes.innerHTML = `<button type="button" class="bt pri lg block rasgar">${um ? 'Rasgar o pacote' : `Rasgar os ${N} pacotes`}</button>`;

  const pega = () => {
    window.__rxAudioOk = true; pegar = false; sfx.unlock(); sfx.whoosh();
    pacs.forEach(p => { p.classList.remove('pegar'); if (!reduzido()) { p.classList.remove('pulo'); void p.offsetWidth; p.classList.add('pulo'); } });
    dicaInicial();
  };
  // termina o rasgo de um pacote (a tira sai voando pelo lado do gesto)
  const termina = (p, dir = 1) => {
    if (p.classList.contains('aberto')) return;
    p.style.setProperty('--p', 1); p.style.setProperty('--dir', dir);
    p.classList.remove('idle'); p.classList.add('aberto'); abertos++;
    if (um || abertos === 1 || abertos === N) sfx.tear(); else sfx.grain(abertos / N);
    if (abertos === N) setTimeout(revela, reduzido() ? 0 : 520);
  };
  const auto = async (p, dir = 1) => {
    if (p.classList.contains('aberto') || p._auto) return; p._auto = true;
    p.style.setProperty('--dir', dir); p.style.setProperty('--ox', dir > 0 ? '100%' : '0%');
    if (!reduzido()) for (let k = 1; k <= 6; k++) { p.style.setProperty('--p', k / 6); await espera(40); }
    termina(p, dir);
  };
  acoes.querySelector('.rasgar').onclick = async () => {
    window.__rxAudioOk = true; pegar = false; pacs.forEach(p => p.classList.remove('pegar')); sfx.unlock();
    acoes.innerHTML = '';
    for (const p of pacs) { auto(p, 1); await espera(um ? 0 : 90); }
  };

  /* gesto: 1 pacote → o arrasto horizontal rasga aos poucos (passou da metade, solta e abre);
     vários → passar o dedo por cima de um pacote já rasga ele */
  let drag = null;
  const pacEm = (x, y) => document.elementFromPoint(x, y)?.closest?.('.pac:not(.aberto)');
  area.addEventListener('pointerdown', e => {
    // 1 pacote: o gesto começa no pacote; vários: começa em qualquer ponto da área (vale passar por cima)
    const p = e.target.closest('.pac') || (um ? null : pacs.find(x => !x.classList.contains('aberto')));
    if (!p || (um && p.classList.contains('aberto'))) return;
    const r = p.getBoundingClientRect();
    drag = { x: e.clientX, y: e.clientY, p, moveu: false, w: r.width, fx: (e.clientX - r.left) / r.width, ultimo: 0 };
    try { area.setPointerCapture(e.pointerId); } catch {}
  });
  area.addEventListener('pointermove', e => {
    if (!drag || pegar) return;
    const dx = e.clientX - drag.x;
    if (!drag.moveu && Math.hypot(dx, e.clientY - drag.y) > 8) {
      drag.moveu = true; acoes.innerHTML = ''; fala(um ? 'Isso, continue' : 'Continue passando por cima', '');
      drag.dir = drag.fx < .4 ? -1 : drag.fx > .6 ? 1 : Math.sign(dx) || 1;
    }
    if (!drag.moveu) return;
    if (um) {
      const p = drag.p, v = Math.min(1, Math.abs(dx) / (drag.w * .7));
      p.classList.remove('idle');
      p.style.setProperty('--p', v); p.style.setProperty('--dir', drag.dir);
      // o corte cresce do lado em que o dedo começou; a tira gira presa no lado oposto
      p.style.setProperty('--ox', drag.dir > 0 ? '100%' : '0%');
      if (drag.dir > 0) { p.style.setProperty('--cl', '0'); p.style.setProperty('--cr', 'auto'); } else { p.style.setProperty('--cl', 'auto'); p.style.setProperty('--cr', '0'); }
      const agora = performance.now(); if (agora - drag.ultimo > 70) { drag.ultimo = agora; sfx.grain(v); }
      drag.v = v;
    } else {
      // confere o caminho todo desde o último ponto (o dedo rápido pula pacotes entre dois eventos)
      const lx = drag.lx ?? drag.x, ly = drag.ly ?? drag.y, passos = Math.max(1, Math.ceil(Math.hypot(e.clientX - lx, e.clientY - ly) / 8));
      for (let k = 1; k <= passos; k++) { const p = pacEm(lx + (e.clientX - lx) * k / passos, ly + (e.clientY - ly) * k / passos); if (p) termina(p, Math.sign(dx) || 1); }
      drag.lx = e.clientX; drag.ly = e.clientY;
    }
  });
  const solta = cancelou => {
    if (!drag) return;
    const d = drag; drag = null;
    if (pegar) { if (!d.moveu && !cancelou) pega(); return; }
    if (!d.moveu) { if (!cancelou && !d.p.classList.contains('aberto')) auto(d.p, 1); return; }
    if (um) {
      if ((d.v || 0) > .5 && !cancelou) termina(d.p, d.dir);
      else { d.p.style.setProperty('--p', 0); d.p.classList.add('idle'); dicaInicial(); acoes.innerHTML = `<button type="button" class="bt pri lg block rasgar">Rasgar o pacote</button>`; acoes.querySelector('.rasgar').onclick = () => auto(d.p, 1); }
    } else if (abertos < N) {
      fala(`Faltam ${N - abertos}`, 'Passe o dedo por cima dos que faltam.');
      acoes.innerHTML = '<button type="button" class="bt pri lg block rasgar">Rasgar os que faltam</button>';
      acoes.querySelector('.rasgar').onclick = async () => { acoes.innerHTML = ''; for (const p of pacs) { if (!p.classList.contains('aberto')) { auto(p, 1); await espera(90); } } };
    }
  };
  area.addEventListener('pointerup', () => solta(false));
  area.addEventListener('pointercancel', () => solta(true));

  /* ---------- cartas de costas */
  async function revela() {
    area.classList.add('sai'); sfx.whoosh();
    await espera(320);
    area.remove();
    const cartas = document.createElement('div');
    cartas.className = `ab-cartas${um ? ' um' : ''}`; cartas.style.setProperty('--cols', colsC);
    let melhor = 0; itens.forEach((it, i) => { if (it.valor > itens[melhor].valor) melhor = i; });
    cartas.innerHTML = itens.map((it, i) => {
      const r = RARIDADE[it.faixa] || RARIDADE.common;
      return `<div class="slot r-${esc(it.faixa || 'common')}" style="--i:${i}" data-i="${i}">
        <button type="button" class="ct" aria-label="Carta ${N > 1 ? `${i + 1} de ${N}` : ''} de costas. Toque para virar">
          <span class="in"><span class="costas" aria-hidden="true"><span class="selo">${rasguinho('', '#14161B')}</span><small>RASGOU</small></span>
          <span class="frente">${it.imagem ? `<img src="${esc(it.imagem)}${it.imagem.includes('?') ? '&' : '?'}w=480" alt="${esc(it.nome)}" decoding="async">` : ''}</span></span>
        </button>
        ${um ? '' : `<span class="rot"><b class="money">R$ 0,00</b><small>${esc(r.nome)} · ${esc(it.nome)}</small></span>`}
      </div>`;
    }).join('');
    palco.insertBefore(cartas, acoes);
    // as imagens começam a baixar já (a carta ainda está de costas)
    sfx.rise?.();
    fala(um ? 'Toque na carta para virar' : 'Toque numa carta para virar', um ? '' : 'Ou vire todas de uma vez.');
    acoes.innerHTML = um ? '' : '<button type="button" class="bt pri lg block todas">Virar todas</button>';
    let viradas = 0;
    const vira = async slot => {
      const ct = slot.querySelector('.ct'); if (ct.classList.contains('virada')) return;
      const i = Number(slot.dataset.i), it = itens[i], nv = (RARIDADE[it.faixa] || RARIDADE.common).nv;
      ct.classList.add('virada'); ct.setAttribute('aria-label', `${it.nome}, ${brl(it.valor)}`); ct.disabled = true;
      sfx.flip(); viradas++;
      await espera(380);
      sfx.reveal(Math.min(4, nv));
      if (nv >= 3 && !reduzido()) ct.classList.add('anel');
      if (um) mostraUm(it, nv);
      else { slot.classList.add('vista'); conta(slot.querySelector('.rot b'), it.valor, nv); }
      if (viradas === N && !um) fimVarios(melhor);
    };
    cartas.addEventListener('click', e => { const s = e.target.closest('.slot'); if (s) vira(s); });
    acoes.querySelector('.todas')?.addEventListener('click', async () => {
      acoes.innerHTML = '';
      for (const s of cartas.querySelectorAll('.slot')) { vira(s); await espera(220); }
    });
  }
}

/* valor sobe de R$ 0,00 até o real, desacelerando no fim (reduzir movimento: aparece direto) */
function conta(el, valor, nv) {
  if (reduzido()) { el.textContent = brl(valor); return Promise.resolve(); }
  const dur = 650 + nv * 170, t0 = performance.now();
  return new Promise(res => {
    const passo = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = brl(Math.round(valor * e));
      k < 1 ? requestAnimationFrame(passo) : res();
    };
    requestAnimationFrame(passo);
  });
}

/* ---------- 1 pacote: nome, valor subindo e as três opções */
async function mostraUm(it, nv) {
  const r = RARIDADE[it.faixa] || RARIDADE.common;
  const info = document.createElement('div'); info.className = 'ab-info';
  info.innerHTML = `<span class="chip r-${esc(it.faixa || 'common')}"><i></i>${r.nome}</span><h2>${esc(it.nome)}</h2><p class="val money" aria-live="polite">R$ 0,00</p>${xp ? `<span class="xp">+${xp.toLocaleString('pt-BR')} XP</span>` : ''}`;
  dica.replaceWith(info);
  await conta(info.querySelector('.val'), it.valor, nv);
  if (ehDemo) return fimDemo();
  acoes.innerHTML = `<button type="button" class="bt pri lg block" data-d="kept">Guardar no Inventário</button>
    <div class="linha"><button type="button" class="bt lg" data-d="sold">Vender <span class="money">${brl(it.valor)}</span></button><button type="button" class="bt lg" data-d="shipping">Pedir envio</button></div>
    <p class="note">Se você não decidir, ela é vendida sozinha em 12 horas pelo valor de referência.</p>`;
  acoes.onclick = e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    const d = b.dataset.d; decide([it.id], d);
    const txt = { kept: ['Guardada no seu Inventário', 'Você pode vender ou pedir envio quando quiser.'], sold: [`Vendida por ${brl(it.valor)}`, 'O valor entrou no seu saldo de teste.'], shipping: ['Envio pedido', 'A carta aparece em "Em envio" no Inventário.'] }[d];
    feito(txt[0], txt[1]);
  };
}
function feito(t, s) {
  acoes.onclick = null;
  acoes.innerHTML = `<div class="ab-feito" role="status"><span class="ok">${ICO.check}</span><b>${t}</b><span class="muted">${s}</span></div>
    <a class="bt pri lg block" href="${voltaHref}">Abrir outro</a><a class="bt lg block" href="inventario.html">Ver Inventário</a>`;
}
function fimDemo() {
  acoes.innerHTML = `<p class="note">Teste grátis: nada foi cobrado e ${N > 1 ? 'as cartas não vão' : 'a carta não vai'} para o Inventário.</p>
    <a class="bt pri lg block" href="${voltaHref}">Abrir de verdade</a><button type="button" class="bt lg block de-novo">Testar de novo</button>`;
  acoes.querySelector('.de-novo').onclick = () => { demo(o, N); location.reload(); };
}

/* ---------- vários pacotes: total e decidir todas de uma vez */
function fimVarios(melhor) {
  const total = itens.reduce((s, x) => s + x.valor, 0);
  setTimeout(() => document.querySelector(`.slot[data-i="${melhor}"]`)?.classList.add('melhor'), reduzido() ? 0 : 900);
  fala(`${N} cartas · ${brl(total)}`, `A melhor: ${itens[melhor].nome}, ${brl(itens[melhor].valor)}.${xp ? ` +${xp.toLocaleString('pt-BR')} XP` : ''}`);
  if (ehDemo) return fimDemo();
  const ids = itens.map(x => x.id);
  acoes.innerHTML = `<button type="button" class="bt pri lg block" data-d="sold">Vender todas por <span class="money">${brl(total)}</span></button>
    <button type="button" class="bt lg block" data-d="kept">Guardar todas</button>
    <a class="bt ghost lg block" href="inventario.html?aba=pending">Decidir no Inventário</a>`;
  acoes.onclick = e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    const d = b.dataset.d, v = decide(ids, d);
    feito(d === 'sold' ? `${N} cartas vendidas por ${brl(v)}` : `${N} cartas guardadas`, d === 'sold' ? 'O valor entrou no seu saldo de teste.' : 'Estão no seu Inventário.');
  };
}
// cartas ainda sem decisão ao sair: ficam "Para decidir" no Inventário (a página do pacote avisa)
addEventListener('pagehide', () => {
  if (ehDemo || !N) return;
  const c = le(), pend = (c?.pasta || []).filter(x => itens.some(i => i.id === x.id) && x.decision === 'pending').length;
  try { pend ? sessionStorage.setItem('rx-tirou-game', String(pend)) : sessionStorage.removeItem('rx-tirou-game'); } catch {}
});
