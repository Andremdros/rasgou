// Arena, Pasta e Evento da prévia estática (arena.html, pasta.html, evento.html, no GitHub Pages).
// Mesma estrutura e as mesmas classes das telas do site completo (assets/tapa-*, collection-*,
// rewards-*), para usar o mesmo CSS. Sem API:
// - Arena: mesas salvas do rasgou.com (enhance/dados/lobbies.json). As mesas ao vivo não abrem.
// - Pasta e Evento: da conta de teste (enhance/estatico.js). As cartas vêm do "Abrir por" da
//   página do pacote; o XP é o que a conta de teste gastou em pacotes (R$ 1 = 100 XP).
// Nada é enviado: vender, guardar e pegar prêmio só mudam a conta de teste neste navegador.
import { liberado, ganhaXp, pegaPremio, le, grava, abreConta, abreDeposito, desenhaLogado, toast, brl, brlC, escH, MASC } from './estatico.js';
import { M as DEFINICAO, m as criaMascote } from '../assets/definition-C7fTOFJ3.js';
import { RX_KV } from './packs.js';

const reduzido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const img = (u, w) => (!u ? '' : (u.startsWith('/') ? 'https://rasgou.com' + u : u) + (u.startsWith('/') && w ? `?w=${w}` : ''));
const getJson = url => fetch(url).then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))));

// o Rasguinho em pixel do site (o mesmo módulo do build)
function mascote(cls = '', { size = 112, color = '#FFFFFF', eye = '#0A2A9A', mood = 'idle' } = {}) {
  const el = document.createElement('div');
  el.className = `mascot ${cls}`.trim(); el.setAttribute('aria-hidden', 'true');
  el.style.cssText = `width:${size}px;aspect-ratio:1;position:relative`;
  requestAnimationFrame(() => { try { criaMascote(el, { definition: DEFINICAO, color, eyeColor: eye, mood, followPointer: false, depth: 9 }); } catch {} });
  return el;
}

// tela "Seu espaço está aqui" de quem não entrou (igual à do site)
function portao(raiz) {
  raiz.className = 'empty';
  raiz.innerHTML = '<h3>Seu espaço está aqui.</h3><p class="muted">Entre na sua conta para continuar.</p><button class="btn cyan">Entrar</button>';
  raiz.prepend(mascote('zero'));
  raiz.querySelector('button').onclick = () => abreConta('entrar');
}

const BOLSA = '<span class="pouch" style="--pack: #8A4BF0;"><span class="pouch-skin"><span class="pouch-tag">Rasgue aqui</span><b class="pouch-mark">rasgou</b><span class="pouch-orb"><img src="nyzor/mascote/rasguinho.svg" alt="" width="100" height="100"></span><span class="pouch-foot l"></span><span class="pouch-foot r"></span></span></span>';

/* ================================ ARENA ================================ */
const COMO = [
  ['Escolha a mesa e os pacotes', 'Entre com até 5 pacotes. O valor só é cobrado quando a rodada começa.'],
  ['Veja tudo que saiu', 'Todos os pacotes da mesa abrem juntos e as cartas aparecem por alguns segundos.'],
  ['Bata nas cartas', 'As cartas viram de costas e embaralham. Cada pacote seu vale uma batida.'],
  ['Leve o que pegou', 'As cartas que você pegou vão para o seu Inventário, para guardar, revender ou receber em casa.'],
];
const CORES = ['#8A4BF0', '#E8378F', '#5FB82A', '#F06A2A', '#3BC4FF', '#FFD24A', '#FF4FBF', '#7C8AA6', '#3BF0A0', '#FF8A3D'];
const comoHtml = compacto => `<ol class="ar-how${compacto ? ' compact' : ''}">${COMO.map(([t, p], i) => `<li><span class="ar-how-n">${i + 1}</span><h3>${t}</h3><p>${p}</p></li>`).join('')}</ol>`;

async function telaArena(raiz) {
  let mesas = [];
  try { mesas = (await getJson('/v1/breaks/lobbies')).items || []; } catch {}
  mesas.sort((a, b) => (b.forming?.players || 0) - (a.forming?.players || 0) || b.pack.priceMinor - a.pack.priceMinor);
  const aoVivo = m => !m.forming && (m.live || m.liveCount > 0);
  const precos = mesas.map(m => m.pack.priceMinor);
  const melhor = mesas.flatMap(m => m.pack.showcase || []).sort((a, b) => b.referenceMinor - a.referenceMinor)[0];
  const sentados = mesas.reduce((s, m) => s + (m.forming?.players || 0), 0);
  let filtro = 'all';

  const linha = m => {
    const f = m.forming, max = m.rules.maxPlayers, n = f?.players || 0;
    const top = [...(m.pack.showcase || [])].sort((a, b) => b.referenceMinor - a.referenceMinor).slice(0, 3);
    const estado = f ? (n ? `${n} de ${max} na mesa` : 'Esperando jogadores') : 'Em andamento';
    return `<a class="ar-row${f && n ? ' hot' : ''}" href="arena.html?mesa=${encodeURIComponent(m.id)}">
      <span class="ar-pk">${BOLSA}</span>
      <span class="ar-t"><b>${escH(m.presentation.name)}</b><small class="rx-mx">Até ${m.rules.maxPacks} pacotes por jogador</small>${top[0] ? `<small class="rx-bm">Carta até <b class="money">${brl(top[0].referenceMinor)}</b></small>` : ''}</span>
      <span class="ar-top" aria-label="Melhor carta: ${escH(top[0]?.name || '')}, ${brlC(top[0]?.referenceMinor || 0)}"><span class="ar-fan">${top.map((c, i) => `<img src="${escH(img(c.image, 120))}" alt="" loading="lazy" style="--i: ${i};">`).join('')}</span>${top[0] ? `<span class="ar-best"><small>até</small><b class="money">${brl(top[0].referenceMinor)}</b></span>` : ''}</span>
      <span class="ar-seats" aria-label="${n} de ${max} lugares ocupados"><span class="ar-dots">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}" style="${i < n ? `--c:${CORES[i % CORES.length]}` : ''}"></i>`).join('')}</span><small>${estado}</small></span>
      <span class="ar-pr"><b class="money">${brlC(m.pack.priceMinor)}</b><small>por pacote</small></span>
      <span class="ar-go">${f ? 'Entrar' : 'Assistir'}</span></a>`;
  };
  raiz.className = 'ar';
  raiz.innerHTML = `
    <section class="ar-hero rx-arh">
      <div class="ar-copy">
        ${mesas.length ? `<p class="rx-live"><i aria-hidden="true"></i>Ao vivo · ${mesas.length} mesas abertas</p>` : ''}
        <h1>Arena</h1>
        <button class="rx-como ar-link" type="button"><span aria-hidden="true">?</span>Como funciona</button>
        <p>Até 10 jogadores abrem pacotes juntos. As cartas viram de costas e quem bater primeiro leva.</p>
        ${mesas.length ? `<ul class="rx-arstats">${sentados ? `<li><b>${sentados}</b> ${sentados > 1 ? 'jogadores sentados' : 'jogador sentado'}</li>` : ''}<li>Pacotes de <b class="money">${brl(Math.min(...precos))}</b> a <b class="money">${brl(Math.max(...precos))}</b></li></ul>` : ''}
      </div>
      <div class="ar-art" aria-hidden="true"><i class="ar-rays"></i><i class="ar-floor"></i>
        ${melhor ? `<div class="ar-prize"><div class="ar-card"><img src="${escH(img(melhor.image, 400))}" alt=""><i class="ar-holo"></i></div><span class="ar-val money">${brlC(melhor.referenceMinor)}</span></div>` : ''}
        <div class="ar-m l"></div><div class="ar-m r"></div>
        <i class="ar-spark s1"></i><i class="ar-spark s2"></i><i class="ar-spark s3"></i><i class="ar-spark s4"></i>
      </div>
    </section>
    <section class="ar-tables" id="mesas">
      <div class="ar-bar"><h2>Entre numa mesa</h2><div class="pk-tabs" role="tablist" aria-label="Filtrar mesas">
        ${[['all', 'Todas'], ['forming', 'Aguardando'], ['live', 'Em andamento']].map(([k, t]) => `<button role="tab" data-f="${k}" aria-selected="${k === 'all'}">${t}</button>`).join('')}
      </div></div>
      <div class="ar-list"></div>
    </section>
    <section class="ar-sec"><h2>Como funciona</h2>${comoHtml(false)}</section>`;
  raiz.querySelector('.ar-m.l').append(mascote('', { size: 200, color: '#8A4BF0', eye: '#FFFFFF' }));
  raiz.querySelector('.ar-m.r').append(mascote('', { size: 200, color: '#E8378F', eye: '#FFFFFF' }));

  const lista = raiz.querySelector('.ar-list');
  const desenha = () => {
    const vis = mesas.filter(m => filtro === 'all' || (filtro === 'live' ? aoVivo(m) : !aoVivo(m)));
    lista.innerHTML = vis.length ? vis.map(linha).join('') : `<p class="ar-empty">Nenhuma mesa ${filtro === 'live' ? 'em andamento' : 'aguardando'} agora.</p>`;
    raiz.querySelectorAll('.pk-tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.f === filtro)));
  };
  raiz.querySelectorAll('.pk-tabs button').forEach(b => { b.onclick = () => { filtro = b.dataset.f; desenha(); }; });
  desenha();

  // "Como funciona": o mesmo modal do site
  const dlg = document.createElement('dialog');
  dlg.className = 'modal'; dlg.setAttribute('aria-label', 'Como funciona a Arena');
  dlg.innerHTML = `<div class="modal-box"><button class="modal-x" aria-label="Fechar"><svg fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><h2>Como funciona</h2>${comoHtml(true)}</div>`;
  document.body.append(dlg);
  dlg.querySelector('.modal-x').onclick = () => dlg.close();
  dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
  raiz.querySelector('.ar-link').onclick = () => dlg.showModal();

}

/* ================================ PASTA ================================ */
const ABAS = [['', 'No Inventário'], ['pending', 'Para decidir'], ['shipping', 'Em envio'], ['sold', 'Vendidas']];
const VAZIO = {
  '': ['Seu Inventário está vazio', 'Toda carta que você tirar fica guardada aqui.'],
  pending: ['Nada para decidir', 'Cartas novas aparecem aqui com a oferta de volta.'],
  shipping: ['Nenhum envio', 'Escolha cartas no Inventário e peça para receber em casa.'],
  sold: ['Nenhuma venda', 'As cartas que você vender aparecem aqui.'],
};
const falta = iso => { const s = Math.max(0, (Date.parse(iso) - Date.now()) / 1000); return s > 3600 ? `${Math.floor(s / 3600)}h${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}` : `${Math.floor(s / 60)} min`; };
const TICK = '<svg viewBox="0 0 24 24"><path d="m6 12 4 4 8-8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function telaPasta(raiz) {
  if (!le()) { portao(raiz); return; }
  let aba = '', ordem = 'value', primeira = true;
  const sel = new Set();
  const cartas = () => {
    const c = le(); const todas = c?.pasta || [];
    // carta "para decidir" que passou do prazo é vendida sozinha, como no site
    let mudou = false;
    for (const x of todas) if (x.decision === 'pending' && Date.parse(x.decisionEndsAt) < Date.now()) { x.decision = 'sold'; x.soldAmountMinor = x.quote.amountMinor; c.saldo += x.quote.amountMinor; mudou = true; }
    if (mudou) { grava(c); desenhaLogado(); }
    return todas;
  };
  const decidivel = x => x.decision === 'pending' || x.decision === 'kept';
  const desenha = () => {
    const todas = cartas();
    const lista = todas.filter(x => (aba === '' ? x.decision === 'pending' || x.decision === 'kept' : aba === 'pending' ? x.decision === 'pending' : x.decision === aba))
      .sort((a, b) => (ordem === 'value' ? b.referenceMinor - a.referenceMinor : Date.parse(b.createdAt) - Date.parse(a.createdAt)));
    for (const id of [...sel]) if (!lista.some(x => x.id === id && decidivel(x))) sel.delete(id);
    const guardadas = todas.filter(decidivel), soma = lista.reduce((s, x) => s + x.referenceMinor, 0);
    const best = [...guardadas].sort((a, b) => b.referenceMinor - a.referenceMinor)[0];
    const abertos = le()?.abertos || 0;
    const escolhidas = lista.filter(x => sel.has(x.id));
    // a entrada das cartas só anima na primeira vez (selecionar não faz a grade piscar)
    raiz.className = primeira ? 'pa' : 'pa rx-sem-entrada'; primeira = false;
    raiz.innerHTML = `
      <header class="pa-head"><div class="pa-title"><h1>Inventário</h1>
        <p>${guardadas.length ? `<b>${guardadas.length} ${guardadas.length > 1 ? 'cartas' : 'carta'}</b> guardadas${!aba ? ` · <b class="money">${brlC(soma)}</b> em cartas` : ''} · ${abertos} ${abertos === 1 ? 'pacote aberto' : 'pacotes abertos'}` : 'Suas cartas físicas ficam aqui. Guarde, venda ou receba em casa.'}</p></div>
        ${best ? `<a class="pa-best" href="#pa-grid" aria-label="Sua melhor carta: ${escH(best.card.name)}, ${brlC(best.referenceMinor)}"><i class="pa-rays" aria-hidden="true"></i><img src="${escH(img(best.card.image, 320))}" alt=""><span><small>Sua melhor carta</small><b>${escH(best.card.name)}</b><em class="money">${brlC(best.referenceMinor)}</em></span></a>` : ''}
      </header>
      <div class="pa-bar"><div class="me-tabs" role="tablist" aria-label="Filtrar cartas">${ABAS.map(([k, t]) => `<button role="tab" data-a="${k}" aria-selected="${aba === k}">${t}</button>`).join('')}</div>
        <button class="pa-sort">${ordem === 'value' ? 'Maior valor' : 'Mais recentes'}<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M3 5 6 2l3 3M3 9l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
      ${lista.length ? `<div class="pa-grid" id="pa-grid">${lista.map((x, i) => {
        const on = sel.has(x.id), d = decidivel(x);
        return `<div class="pa-card r${Math.min(4, x.bandIndex ?? 0)}${on ? ' on' : ''}${x.decision === 'sold' ? ' sold' : ''}" style="--n:${Math.min(i, 20)}">
          <button class="pa-art" data-sel="${escH(x.id)}" ${d ? `aria-pressed="${on}"` : 'disabled'} aria-label="${escH(x.card.name)}, ${brlC(x.referenceMinor)}${d ? (on ? ', selecionada' : ', selecionar') : ''}"><img src="${escH(img(x.card.image, 320))}" alt="" loading="lazy" draggable="false"><i class="pa-shine"></i>${d ? `<span class="pa-tick" aria-hidden="true">${TICK}</span>` : ''}</button>
          <b class="pa-val money">${brl(x.referenceMinor)}</b><span class="pa-name" title="${escH(x.card.name)}">${escH(x.card.name)}</span>
          ${d ? `<small class="pa-left${x.decision === 'pending' ? ' hot' : ''}">${x.decision === 'pending' ? `<span class="rx-l">Vende sozinha em </span>${falta(x.decisionEndsAt)}` : `<span class="rx-l">Oferta por mais </span>${falta(x.decisionEndsAt)}`}</small>
            <div class="pa-acts">${x.decision === 'pending' ? `<button data-guardar="${escH(x.id)}">Guardar</button>` : ''}<button class="sell" data-vender="${escH(x.id)}" aria-label="Vender ${escH(x.card.name)} por ${brl(x.quote.amountMinor)}"><span>Vender</span> <b>${brl(x.quote.amountMinor)}</b></button></div>`
            : `<small class="pa-left">${x.decision === 'sold' ? `Vendida por ${brlC(x.soldAmountMinor)}` : 'A caminho de casa'}</small>`}
        </div>`; }).join('')}</div>`
        : `<div class="pa-empty"><div class="pa-slots" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => (i === 4 ? '<span class="pa-slot m"></span>' : `<span class="pa-slot" style="--i:${i}"></span>`)).join('')}</div><h2>${VAZIO[aba][0]}</h2><p>${VAZIO[aba][1]}</p>${!aba ? '<a class="pa-cta" href="pacote.html">Abrir um pacote</a>' : ''}</div>`}
      ${sel.size ? `<div class="pa-sel" role="region" aria-label="Cartas selecionadas"><span class="pa-selstack" aria-hidden="true">${escolhidas.slice(0, 3).map((x, i) => `<img src="${escH(img(x.card.image, 80))}" alt="" style="--i:${i}">`).join('')}</span><span class="pa-seltxt"><b>${sel.size}</b><small class="money">${brlC(escolhidas.reduce((s, x) => s + x.referenceMinor, 0))}</small></span><button class="pa-selx">Limpar</button><button class="pa-ship">Receber em casa</button><button class="pa-sell">Vender por <span class="money">${brlC(escolhidas.reduce((s, x) => s + x.quote.amountMinor, 0))}</span></button></div>` : ''}`;
    raiz.querySelector('.pa-slot.m')?.append(mascote('', { size: 110 }));
  };
  const muda = (ids, fn) => { const c = le(); if (!c) return; for (const x of c.pasta || []) if (ids.includes(x.id)) fn(x, c); grava(c); desenhaLogado(); };
  raiz.addEventListener('click', e => {
    const t = e.target.closest('button, a'); if (!t) return;
    if (t.dataset.a !== undefined) { aba = t.dataset.a; sel.clear(); desenha(); return; }
    if (t.classList.contains('pa-sort')) { ordem = ordem === 'value' ? 'date' : 'value'; desenha(); return; }
    if (t.dataset.sel) { sel.has(t.dataset.sel) ? sel.delete(t.dataset.sel) : sel.add(t.dataset.sel); desenha(); return; }
    if (t.dataset.guardar) { muda([t.dataset.guardar], x => { x.decision = 'kept'; }); toast('Guardada no Inventário.'); desenha(); return; }
    const vende = ids => { let soma = 0; muda(ids, (x, c) => { x.decision = 'sold'; x.soldAmountMinor = x.quote.amountMinor; soma += x.quote.amountMinor; c.saldo += x.quote.amountMinor; }); return soma; };
    if (t.dataset.vender) { const v = vende([t.dataset.vender]); toast(`Vendida por ${brlC(v)} (saldo de teste).`); desenha(); return; }
    if (t.classList.contains('pa-sell')) { const n = sel.size, v = vende([...sel]); sel.clear(); toast(`${n} ${n > 1 ? 'cartas vendidas' : 'carta vendida'} por ${brlC(v)} (saldo de teste).`); desenha(); return; }
    if (t.classList.contains('pa-selx')) { sel.clear(); desenha(); return; }
    if (t.classList.contains('pa-ship')) { toast('O envio para casa ainda não está na prévia de teste.'); return; }
    if (t.classList.contains('pa-best')) { e.preventDefault(); raiz.querySelector('#pa-grid')?.scrollIntoView({ behavior: reduzido() ? 'auto' : 'smooth' }); }
  });
  desenha();
}

/* ================================ EVENTO ================================ */
const ITENS = ['moedas', 'moedas', 'presente-p', 'moedas', 'pacote', 'presente-p', 'saco', 'pacote', 'presente-g', 'bau'];
// as 6 artes que estão no projeto vêm daqui; cenários, emblemas e o resto vêm do rasgou.com (como as fotos das cartas)
const LOCAIS = new Set(['bau', 'moedas', 'pacote', 'presente-g', 'presente-p', 'saco']);
const arte = n => (LOCAIS.has(n) ? `evento/${n}.webp` : `https://rasgou.com/evento/${n}.webp`);
const n2 = n => String(n + 1).padStart(2, '0');
const moedas = (n = 1, s = 56) => `<span class="ev-coins" style="--s:${s}px">${Array.from({ length: n }, (_, i) => `<span class="ev-coin" style="--i:${i}"><b>R$</b></span>`).join('')}</span>`;
// imagem do evento com reserva (se a arte não existir, fica o desenho do site)
const arteOu = (nome, cls, reserva) => `<img class="ev-art ${cls}" src="${arte(nome)}" alt="" loading="lazy" data-reserva="${escH(reserva)}">`;
const CHECK = '<i class="ev-check"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';
const SETA = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d < 0 ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'}"/></svg>`;
const premio = nv => (nv?.rewards?.[0]?.label || '').replace(/ em crédito para (packs|pacotes)/, '');

// fogo em pixel (8×10) dos dias seguidos: v = vermelho, l = laranja, a = amarelo, b = branco quente
const FOGO = (() => {
  const arte = ['...v....', '..vv..v.', '..vlv.v.', '.vvllvv.', '.vlllvvv', 'vvlallvv', 'vllaallv', 'vlaabalv', 'vlaaaalv', '.vllllv.'];
  const cor = { v: '#E8402A', l: '#FF8A1F', a: '#FFD23A', b: '#FFF6C2' };
  let r = '';
  arte.forEach((linha, y) => [...linha].forEach((k, x) => { if (cor[k]) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${cor[k]}"/>`; }));
  return `<svg viewBox="0 0 8 10" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
})();

/* Carteira do jogador (topo do Evento): a "carteirinha" da conta, em pixel, na cor da divisão.
   Rasguinho na foto, nome, número de sócio (sai do nome, sempre igual), divisão e nível, barra de XP
   em blocos, três números da conta e o próximo prêmio. */
function carteira({ c, nivel, prog, xp, prox, faltaR, ck, div, nomeNivel }) {
  let h = 2166136261; for (const ch of String(c.nome || '')) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const num = String((h >>> 0) % 1e8).padStart(8, '0').replace(/(\d{4})(\d{4})/, '$1 $2');
  const guardadas = (c.pasta || []).filter(x => x.decision === 'pending' || x.decision === 'kept').length;
  const blocos = 12, cheios = Math.round(prog * blocos);
  const stat = (n, t) => `<li><b>${Number(n).toLocaleString('pt-BR')}</b><small>${t}</small></li>`;
  return `<article class="rx-cart" style="--dc:${div?.color || '#CD7F32'}" aria-label="Carteira do jogador">
    <div class="rx-ct-faixa"><span>Rasgou · Carteira do jogador</span><i class="ev-gem" style="--g:${div?.color || '#CD7F32'}" aria-hidden="true"></i></div>
    <div class="rx-ct-id">
      <div class="rx-ct-foto"><img src="${MASC}" alt="" width="72" height="72"><span class="rx-ct-nv" aria-label="Nível ${nivel}"><b>${nivel}</b></span></div>
      <div class="rx-ct-quem">
        <div class="rx-ct-linha"><h2 class="rx-ct-nome">${escH(c.nome || 'Jogador')}</h2>
          <span class="rx-ct-fogo${ck.dia ? '' : ' apagado'}" title="Dias seguidos em que você entrou e pegou o prêmio diário" aria-label="Logins diários: ${ck.dia || 0} ${ck.dia === 1 ? 'dia seguido' : 'dias seguidos'}"><small aria-hidden="true">Logins diários</small><span class="rx-fg-v" aria-hidden="true">${FOGO}<b>${ck.dia || 0}</b><em>${ck.dia === 1 ? 'dia' : 'dias'}</em></span></span></div>
        <p class="rx-ct-num">Nº ${num}</p>
        <p class="rx-ct-div"><span>${escH(div?.name || '')}</span>${nomeNivel ? `<em>${escH(nomeNivel)}</em>` : '<em>Nível 0</em>'}</p>
      </div>
    </div>
    <div class="rx-ct-xp">
      <p><span>Nível <b>${nivel}</b>${prox ? ` <i aria-hidden="true">▸</i> <b>${prox.level}</b>` : ''}</span><span>${xp.toLocaleString('pt-BR')}${prox ? ` / ${prox.xpRequired.toLocaleString('pt-BR')}` : ''} XP</span></p>
      <div class="rx-ct-barra" role="progressbar" aria-label="XP até o nível ${prox?.level ?? nivel}" aria-valuenow="${Math.round(prog * 100)}" aria-valuemin="0" aria-valuemax="100">${Array.from({ length: blocos }, (_, i) => `<i class="${i < cheios ? 'on' : ''}" style="--i:${i}"></i>`).join('')}</div>
    </div>
    <ul class="rx-ct-stats">${stat(c.abertos || 0, 'pacotes abertos')}${stat(guardadas, guardadas === 1 ? 'carta no Inventário' : 'cartas no Inventário')}</ul>
    ${prox ? `<div class="rx-ct-prox">${moedas(1, 34)}<span><small>Prêmio do nível ${prox.level}</small><b class="money">${escH(premio(prox))}</b></span><em>faltam<b class="money">${brlC(faltaR)}</b>em pacotes</em></div>` : '<p class="rx-ct-prox topo">Você chegou ao topo do Evento.</p>'}
  </article>`;
}

async function telaEvento(raiz) {
  if (!le()) { portao(raiz); return; }
  let niveis = null;
  try { niveis = await getJson('/v1/loyalty/levels'); } catch {}
  if (!niveis) { raiz.innerHTML = '<p class="muted">Não foi possível carregar o Evento.</p>'; return; }
  let divVista = null, minhaDiv = 0;
  const desenha = () => {
    const c = le(); if (!c) { portao(raiz); return; }
    // XP da conta de teste: cada R$ 1 em pacotes vale 100 XP (1 XP por centavo)
    const xp = Math.round(c.gasto || 0);
    const lv = niveis.levels;
    const nivel = lv.filter(x => x.xpRequired <= xp).reduce((m, x) => Math.max(m, x.level), 0);
    const prox = lv.find(x => x.level === nivel + 1);
    const atualXp = lv.find(x => x.level === nivel)?.xpRequired || 0;
    const prog = prox ? Math.max(0, Math.min(1, (xp - atualXp) / Math.max(1, prox.xpRequired - atualXp))) : 1;
    const divs = niveis.divisions;
    const minha = Math.min(9, Math.floor(Math.max(0, nivel) / 10)); minhaDiv = minha;
    const d = divVista ?? minha, div = divs[d];
    const nomeNivel = lv.find(x => x.level === nivel)?.name;
    const desta = lv.slice(d * 10, d * 10 + 10);
    const trilho = nivel >= d * 10 + 10 ? 1 : nivel < d * 10 ? 0 : (nivel - d * 10 + prog) / 10;
    const faltaR = prox ? prox.xpRequired - xp : 0;
    // prêmio diário: libera depois do primeiro depósito de teste
    const ck = c.checkin || { dia: 0, ultimo: null };
    const hoje = new Date().toDateString();
    const podePegar = c.depositou && ck.ultimo !== hoje && ck.dia < 7;
    // como no site: +50 XP por dia, pacote no 3º e no 7º dia
    const dias = Array.from({ length: 7 }, (_, i) => ({ day: i + 1, state: i < ck.dia ? 'claimed' : i === ck.dia && ck.ultimo !== hoje ? 'available' : 'upcoming', pacote: i === 2 || i === 6 }));
    const gratis = c.gratis || [];
    raiz.className = 'ev';
    if (div) raiz.style.setProperty('--dc', div.color);
    raiz.innerHTML = `
      <header class="ev-head rx-evh">
        <h1 class="rx-evh-k">Evento</h1>
        ${carteira({ c, nivel, prog, xp, prox, faltaR, ck, div: divs[minha], nomeNivel })}
        ${podePegar ? `<button class="btn white lg rx-ck rx-evh-ck">Pegar prêmio do dia ${ck.dia + 1}</button>` : ''}
        <details class="rx-evh-how"><summary>Como ganho XP?</summary><p>Cada R$ 1 em pacotes (na loja ou na Arena) vale 100 XP. O prêmio diário dá +50 XP, e no 3º e no 7º dia um pacote. Cada nível libera crédito para abrir mais.</p></details>
      </header>
      <section class="ev-pass" aria-label="Divisão ${escH(div?.name || '')}">
        <div class="ev-stage"><div class="ev-scroll"><div class="ev-world">
          <img class="ev-scene" src="${arte(`cena-${n2(d)}`)}" alt="" data-cena>
          <div class="ev-title">${arteOu(`emblema-${n2(d)}`, 'ev-emb', `<i class="ev-gem big" style="--g:${div?.color}"></i>`)}<div><h2>${escH(div?.name || '')}</h2><span>Níveis ${d * 10 + 1} a ${d * 10 + 10}</span></div></div>
          ${divVista !== null && divVista !== minha ? '<button class="ev-mine">Ir para o meu nível</button>' : ''}
          <button class="ev-arr l" aria-label="Divisão anterior" ${d === 0 ? 'disabled' : ''}>${SETA(-1)}</button>
          <button class="ev-arr r" aria-label="Próxima divisão" ${d === 9 ? 'disabled' : ''}>${SETA(1)}</button>
          <div class="ev-path"><i class="ev-rail"><i style="--w:${trilho * 100}%"></i></i>
            ${desta.map((s, r) => { const est = s.level <= nivel ? 'done' : s.level === nivel + 1 ? 'next' : 'locked', bau = r === 9;
              return `<div class="ev-node ${est}${bau ? ' chest' : ''}" style="--i:${r}">${est === 'next' ? '<span class="ev-me"><span class="rx-ev-me"></span><small>Você</small></span>' : ''}<span class="ev-ntag">Nível ${s.level}</span><span class="ev-item">${arteOu(ITENS[r], 'ev-rw', moedas(Math.min(3, 1 + Math.floor(d / 3)), bau ? 64 : 52))}${est === 'done' ? CHECK : ''}${est === 'locked' ? `<img class="ev-lock" src="${arte('cadeado')}" alt="" aria-hidden="true">` : ''}</span><b class="money">${escH(premio(s))}</b></div>`; }).join('')}
          </div>
        </div></div></div>
        <div class="ev-divs" role="tablist" aria-label="Divisões">${divs.map((s, r) => `<button role="tab" aria-selected="${r === d}" class="${r <= minha ? 'open' : ''}" data-div="${r}" style="--g:${s.color}">${arteOu(`emblema-${n2(r)}`, 'ev-demb', '<i class="ev-gem"></i>')}<small>${escH(s.name)}</small></button>`).join('')}</div>
      </section>
      <section class="ev-sec"><div class="ev-sh"><h2>Prêmio diário</h2><p>Entre 7 dias seguidos. No sétimo, o prêmio é um pacote.</p></div>
        <div class="ev-days">${dias.map(s => `<div class="ev-day ${s.state}"><small>Dia ${s.day}</small><span class="ev-dicon">${s.pacote ? arteOu('presente', 'ev-dart', '<span class="ev-xpgem">XP</span>') : arteOu('xp', 'ev-dart', '<span class="ev-xpgem">XP</span>')}${s.state === 'claimed' ? CHECK : ''}</span><b>${s.pacote ? 'Pacote' : '+50 XP'}</b></div>`).join('')}</div>
        <div class="ev-dcta">${!c.depositou ? '<button class="btn white rx-dep">Fazer primeiro depósito</button><small>O prêmio diário libera depois do primeiro depósito.</small>'
          : `<button class="btn white rx-ck" ${podePegar ? '' : 'disabled'}>${podePegar ? `Pegar prêmio do dia ${ck.dia + 1}` : 'Volte amanhã'}</button>`}</div>
      </section>
      ${gratis.length ? `<section class="ev-sec"><div class="ev-sh"><h2>Pacotes grátis</h2><p>${gratis.length} ${gratis.length > 1 ? 'pacotes esperando' : 'pacote esperando'} para abrir.</p></div>
        <div class="ev-grants">${gratis.map(g => `<a class="ev-grant" href="pacote.html?id=${encodeURIComponent(g.offerId)}&presente=1" data-livre="${liberado(g, c) ? 1 : ''}"><span class="ev-gpk">${BOLSA}</span><span><b>${escH(g.nome)}</b><small>${escH(g.motivo || 'Prêmio diário')}</small></span><span class="ev-go">${liberado(g, c) ? 'Abrir grátis' : 'Libera no 1º depósito'}</span></a>`).join('')}</div></section>` : ''}`;
    // "Você" no próximo nível: o Rasguinho feliz
    raiz.querySelector('.rx-ev-me')?.replaceWith(mascote('', { size: 72, mood: 'happy' }));
    // artes que não existem no projeto ficam com o desenho de reserva do site
    raiz.querySelectorAll('img[data-reserva]').forEach(i => { i.onerror = () => { i.outerHTML = i.dataset.reserva; }; });
    const cena = raiz.querySelector('img[data-cena]');
    if (cena) cena.onerror = () => raiz.querySelector('.ev-stage')?.classList.add('noart');
    // centraliza o próximo nível na trilha
    const sc = raiz.querySelector('.ev-scroll'), nx = sc?.querySelector('.ev-node.next');
    if (sc && nx && sc.scrollWidth > sc.clientWidth) sc.scrollLeft = nx.offsetLeft + nx.parentElement.offsetLeft - sc.clientWidth / 2 + nx.offsetWidth / 2;
  };
  raiz.addEventListener('click', async e => {
    const g = e.target.closest('.ev-grant');
    if (g && !g.dataset.livre) { e.preventDefault(); toast('O pacote grátis libera no 1º depósito.'); abreDeposito(); return; }
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.div !== undefined) { divVista = Number(t.dataset.div); desenha(); return; }
    if (t.classList.contains('ev-arr')) { divVista = Math.max(0, Math.min(9, (divVista ?? minhaDiv) + (t.classList.contains('r') ? 1 : -1))); desenha(); return; }
    if (t.classList.contains('ev-mine')) { divVista = null; desenha(); return; }
    if (t.classList.contains('rx-dep')) { abreDeposito(); return; }
    if (t.classList.contains('rx-ck')) { t.disabled = true; await pegaPremio(); return; }   // estatico.js: o Evento se redesenha no rx-conta
  });
  desenha();
}


/* ================================ MESA DA ARENA ================================ */
// arena.html?mesa=<id>: a mesa do build (assets/tapa-table-*), jogada contra bots no próprio
// navegador. Mesmas regras da mesa (contagem, cartas abertas, tempo para bater); o valor sai do
// saldo de teste quando a rodada começa e as cartas que você pegar vão para o Inventário de teste.
// Os bots usam o Rasguinho colorido e nomes de papelaria (nada de personagens de terceiros).
const MAO = '<svg viewBox="0 0 16 16" width="28" height="28" shape-rendering="crispEdges" aria-hidden="true"><path fill="#14183f" d="M5 1h2v1h1v4h2v1h2v1h1v5h-1v2H5v-1H4v-2H3v-2H2V8h2v1h1z"/><path fill="#fff" d="M6 2h1v6h1V7h2v1h1v1h1v4h-1v1H6v-1H5v-2H4v-1H3V9h1v1h1v1h1z"/></svg>';
const FASE = { waiting: 'Esperando jogadores', countdown: 'Começa em', reveal: 'Abrindo', picking: 'Bata!', settled: 'Fim da rodada' };
const BOTS = ['Lasca', 'Vinco', 'Retalho', 'Serrilha', 'Dobra', 'Faísca', 'Grampo', 'Fita', 'Cola'];
const ICONE = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>',
};
const avatar = (cor, size) => `<span class="av" aria-hidden="true" style="--c:${cor};--s:${size}px"><img src="nyzor/mascote/rasguinho.svg" alt="" draggable="false"></span>`;
const faixaDe = (c, faixas) => { if (!c || !faixas) return 0; const i = faixas.findIndex(b => c.referenceMinor >= b.minMinor && c.referenceMinor <= b.maxMinor); return Math.max(0, Math.min(4, i < 0 ? 4 : i)); };
const semPrefixo = (n = '') => n.replace(/^(Pacote|Mesa) (do |da |de )?/, '');

async function telaMesa(raiz, id) {
  let lista = [];
  try { lista = (await getJson('/v1/breaks/lobbies')).items || []; } catch {}
  const ordem = [...lista].sort((a, b) => (b.forming?.players || 0) - (a.forming?.players || 0) || b.pack.priceMinor - a.pack.priceMinor);
  const mesa = lista.find(m => m.id === id);
  if (!mesa) {
    raiz.className = 'empty';
    raiz.innerHTML = '<h3>Mesa indisponível</h3><p class="muted">Essa mesa não está na prévia.</p><a class="btn white" href="arena.html">Ver mesas</a>';
    return;
  }
  const R = mesa.rules, pk = mesa.pack, preco = pk.priceMinor;
  const faixas = pk.odds?.slots?.[0]?.bands || [];
  const vitrine = [...(pk.showcase || [])].sort((a, b) => b.referenceMinor - a.referenceMinor);
  const kv = RX_KV[semPrefixo(pk.name)] || RX_KV[semPrefixo(mesa.presentation?.name)];
  const numero = ordem.indexOf(mesa) + 1;
  document.title = `${semPrefixo(pk.name)} | Arena | Rasgou`;

  // sorteia uma carta do pacote: a faixa pela chance publicada e, dentro dela, uma das cartas da vitrine
  const sorteia = () => {
    let r = Math.random() * (faixas.reduce((t, b) => t + b.chanceBps, 0) || 1), f = faixas[0];
    for (const b of faixas) { f = b; if ((r -= b.chanceBps) < 0) break; }
    const dentro = vitrine.filter(c => f && c.referenceMinor >= f.minMinor && c.referenceMinor <= f.maxMinor);
    const pool = dentro.length ? dentro : [...vitrine].sort((a, b) => Math.abs(a.referenceMinor - (f?.minMinor || 0)) - Math.abs(b.referenceMinor - (f?.minMinor || 0))).slice(0, 3);
    const c = pool[Math.floor(Math.random() * pool.length)] || vitrine[0];
    return { name: c.name, image: c.image, referenceMinor: c.referenceMinor };
  };

  let st, qtd = R.minPacks, ocupado = false, ultimo = null, aberto = null, faseDesenhada = null, timers = [];
  const novaRodada = () => { st = { status: 'waiting', seats: [], mySeat: null, table: [], bots: { called: false }, result: null, seed: crypto.getRandomValues(new Uint8Array(32)) }; };
  novaRodada();
  const hashHex = async () => [...new Uint8Array(await crypto.subtle.digest('SHA-256', st.seed))].map(b => b.toString(16).padStart(2, '0')).join('');
  const eu = () => st.seats.find(x => x.seat === st.mySeat);
  const corDe = seat => CORES[Math.max(0, st.seats.findIndex(x => x.seat === seat)) % CORES.length];
  const restam = iso => (iso ? Math.max(0, Math.ceil((iso - Date.now()) / 1000)) : 0);
  const espera = (ms, fn) => timers.push(setTimeout(fn, ms));
  const limpa = () => { timers.forEach(clearTimeout); timers = []; };
  const pacotes = () => st.seats.reduce((t, x) => t + x.packs, 0);

  raiz.className = 'at';
  if (kv) raiz.style.cssText = `--fc:${kv.fc};--fc2:${kv.fc2}`;
  raiz.innerHTML = `
    <header class="at-head"><a class="at-back" href="arena.html" aria-label="Voltar para as mesas">${ICONE.back}</a>
      <span class="at-pk ar-pk">${BOLSA}</span>
      <div class="at-name"><h1>${escH(semPrefixo(pk.name))}</h1><p>Mesa ${numero} · <span class="money">${brlC(preco)}</span> por pacote</p></div>
      <div class="at-status" role="status"></div></header>
    <ol class="at-seats"></ol>
    <section class="at-stage"><i class="at-rays" aria-hidden="true"></i><div class="rx-palco"></div></section>
    <div class="at-foot"><button data-m="how">${ICONE.info}Como funciona</button><button data-m="fair">${ICONE.shield}Sorteio verificável</button></div>`;
  const $ = sel => raiz.querySelector(sel);
  const vezBar = Object.assign(document.createElement('div'), { className: 'rx-vezbar', hidden: true });
  vezBar.setAttribute('aria-hidden', 'true'); document.body.append(vezBar);

  const dlg = document.createElement('dialog');
  dlg.className = 'modal'; document.body.append(dlg);
  dlg.onclick = e => { if (e.target === dlg || e.target.closest('.modal-x')) dlg.close(); };
  const X = '<button class="modal-x" aria-label="Fechar"><svg fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
  const abreModal = async qual => {
    if (qual === 'how') { dlg.setAttribute('aria-label', 'Como funciona a Arena'); dlg.innerHTML = `<div class="modal-box">${X}<h2>Como funciona</h2>${comoHtml(true)}</div>`; }
    else { dlg.setAttribute('aria-label', 'Sorteio verificável'); dlg.innerHTML = `<div class="modal-box">${X}<h2>Sorteio verificável</h2><p class="at-fairp">Antes da rodada, a mesa publica o hash do seed. Quando a rodada acaba, o seed é revelado e você confere que as cartas não mudaram.</p><code class="at-hash">${await hashHex()}</code><a class="btn white rx-fair" href="#">Conferir uma abertura</a></div>`; }
    dlg.showModal();
  };

  /* ---------- desenho ---------- */
  const desenhaStatus = () => {
    const f = st.status === 'countdown' ? restam(st.startsAt) : st.status === 'reveal' ? restam(st.picksOpenAt) : st.status === 'picking' ? restam(st.picksCloseAt) : null;
    const total = st.status === 'countdown' ? R.countdownSeconds : st.status === 'reveal' ? R.revealSeconds : R.pickSeconds;
    const el = $('.at-status');
    el.className = `at-status s-${st.status}`;
    el.innerHTML = `<b>${FASE[st.status]}</b>${f != null ? `<span class="at-ring" style="--p:${Math.min(1, f / total)}"><em>${f}</em></span>` : ''}`;
    raiz.className = `at ph-${st.status}${st.status === 'reveal' && f != null && f <= 2 ? ' hiding' : ''}${st.status === 'picking' && eu()?.tapsLeft > 0 ? ' rx-vez' : ''}`;
    return f;
  };
  const desenhaLugares = () => {
    const ol = $('.at-seats');
    ol.setAttribute('aria-label', `${st.seats.length} de ${R.maxPlayers} jogadores`);
    ol.innerHTML = Array.from({ length: R.maxPlayers }, (_, i) => {
      const n = st.seats[i];
      if (!n) return '<li class="free"><span class="at-av"></span><small>Livre</small></li>';
      const ganhou = st.status === 'settled' && st.result?.winner === n.seat, cor = CORES[i % CORES.length];
      const contando = st.status === 'picking' || st.status === 'settled';
      return `<li class="${n.seat === st.mySeat ? 'me ' : ''}${ganhou ? 'won' : ''}" style="--c:${cor}"><span class="at-av">${avatar(cor, 56)}${ganhou ? '<i class="at-crown" aria-hidden="true"></i>' : ''}</span>
        <small>${n.seat === st.mySeat ? 'Você' : escH(n.handle)}</small>
        <span class="at-taps" aria-label="${n.packs} pacote(s)">${Array.from({ length: n.packs }, (_, j) => `<i class="${contando ? (j < n.tapsLeft ? 'on' : '') : 'on'}"></i>`).join('')}</span>
        ${n.totalMinor > 0 ? `<b class="money">${brlC(n.totalMinor)}</b>` : ''}</li>`;
    }).join('');
  };
  const botoesBot = '<span class="at-botav" aria-hidden="true">' + ['#FF5A5F', '#FFB547', '#3BC77E'].map(c => `<i>${avatar(c, 36)}</i>`).join('') + '</span>';
  const desenhaLobby = () => {
    const r = eu(), n = st.seats.length;
    const fala = st.status === 'countdown'
      ? `<b>${n} jogadores</b> e <b>${pacotes()} pacotes</b> na mesa. Começa em <span class="rx-f">${restam(st.startsAt)}</span>s.`
      : n ? `<b>${n} de ${R.maxPlayers}</b> na mesa. Precisa de ${R.minPlayers} para começar.` : 'Mesa vazia. Entre e chame os bots para jogar agora.';
    const entrar = r
      ? `<div class="at-join"><span class="at-in-note">Você entrou com ${r.packs} ${r.packs > 1 ? 'pacotes' : 'pacote'}</span>
          ${!st.bots.called ? `<button class="at-bot" data-a="bots" ${ocupado ? 'disabled' : ''}>${botoesBot}Chamar bots</button>` : st.status === 'waiting' ? '<span class="at-in-note">Os bots estão chegando…</span>' : ''}
          <button class="at-leave" data-a="sair" ${ocupado ? 'disabled' : ''}>Sair</button></div>`
      : `<div class="at-join"><div class="at-qty" role="group" aria-label="Pacotes"><button data-a="menos" ${qtd <= R.minPacks ? 'disabled' : ''} aria-label="Menos um pacote">−</button><output>${qtd} ${qtd > 1 ? 'pacotes' : 'pacote'}</output><button data-a="mais" ${qtd >= R.maxPacks ? 'disabled' : ''} aria-label="Mais um pacote">+</button></div>
          <button class="at-go" data-a="entrar">Entrar · <span class="money">${brlC(qtd * preco)}</span></button>
          ${!n ? `<button class="at-bot" data-a="entrar-bots">${botoesBot}Entrar com bots</button>` : ''}</div>`;
    $('.rx-palco').innerHTML = `<div class="at-lobby"><div class="at-hero">
        <div class="at-fan" aria-label="Melhores cartas deste pacote">${vitrine.slice(0, 5).map((c, t) => `<span class="at-fc r${4 - Math.min(4, t)}" style="--k:${t - 2}"><img src="${escH(img(c.image, 240))}" alt="${escH(c.name)}">${t < 3 ? `<b class="money">${brlC(c.referenceMinor)}</b>` : ''}</span>`).join('')}</div>
        <span class="at-bigpack">${BOLSA}</span></div>
      <div class="at-cta"><p class="at-say">${fala}</p>${entrar}</div></div>`;
    const orb = $('.at-bigpack .pouch-orb');
    if (orb) { orb.innerHTML = ''; orb.append(mascote('', { size: 72 })); }
  };
  const cardClasse = s => {
    const st2 = st.status, aberta = st2 === 'settled' || (st2 === 'reveal' && !raiz.classList.contains('hiding')) || !!s.takenBy;
    const minha = s.takenBy && s.takenBy === st.mySeat, r = eu();
    const pode = st2 === 'picking' && !s.takenBy && r && r.tapsLeft > 0;
    const quente = ultimo && ultimo.pos === s.position && Date.now() - ultimo.at < 1100;
    const melhor = st2 !== 'picking' && st.melhor === s;
    return { cls: `at-card r${faixaDe(s.card, faixas)}${aberta ? ' up' : ''}${minha ? ' mine' : ''}${s.takenBy && !minha ? ' theirs' : ''}${quente ? ' hot' : ''}${melhor ? ' best' : ''}${pode ? ' can' : ''}`, aberta, minha, pode, quente };
  };
  const desenhaMesa = () => {
    const k = st.table.length;
    $('.rx-palco').innerHTML = `<div class="at-grid" style="--n:${k};--cw:${k <= 8 ? 150 : k <= 16 ? 128 : k <= 30 ? 108 : 92}px">${st.table.map(s => `<button style="--i:${s.position};--sx:${s.position * 37 % 7 - 3};--sy:${s.position * 53 % 5 - 2}" data-pos="${s.position}"><span class="at-in"><span class="at-face front"><img src="${escH(img(s.card.image, 260))}" alt="" draggable="false"><i class="at-shine"></i></span><span class="at-face back"><i class="at-glint"></i></span></span></button>`).join('')}</div><p class="at-say center"></p><div class="rx-fim"></div>`;
    atualizaCartas();
  };
  const atualizaCartas = () => {
    for (const b of raiz.querySelectorAll('.at-grid > button')) {
      const s = st.table[b.dataset.pos], c = cardClasse(s), dono = s.takenBy && st.seats.find(x => x.seat === s.takenBy);
      b.className = c.cls; b.disabled = !c.pode;
      b.style.setProperty('--c', s.takenBy ? corDe(s.takenBy) : '#fff');
      b.setAttribute('aria-label', c.aberta ? `${s.card.name}, ${brlC(s.card.referenceMinor)}${dono ? `, de ${dono.seat === st.mySeat ? 'você' : dono.handle}` : ''}` : `Carta virada, posição ${s.position + 1}`);
      // só troca o que mudou: recriar o valor a cada 250 ms reiniciava a animação dele e o fazia piscar
      const poe = (sel, quer, html) => {
        const tem = b.querySelector(sel);
        if (!quer) { tem?.remove(); return; }
        if (tem?.dataset.k === html) return;
        tem?.remove(); b.insertAdjacentHTML('beforeend', html); b.lastElementChild.dataset.k = html;
      };
      poe('.at-val', c.aberta, `<b class="at-val money">${brlC(s.card.referenceMinor)}</b>`);
      poe('.at-who', dono && c.aberta, dono ? `<span class="at-who">${c.minha ? 'Sua!' : `${avatar(corDe(dono.seat), 18)}${escH(dono.handle)}`}</span>` : '');
      poe('.at-burst', c.quente && c.minha, '<i class="at-burst" aria-hidden="true"></i>');
    }
    const r = eu(), say = $('.at-say.center'), f = restam(st.picksOpenAt);
    if (say && st.status === 'reveal') say.innerHTML = f <= 2 ? 'Embaralhando…' : `Saíram <b>${st.table.length} cartas</b>. Decore onde estão as melhores.`;
    if (say && st.status === 'picking') {
      const html = r ? (r.tapsLeft > 0 ? `Você tem <b>${r.tapsLeft} ${r.tapsLeft > 1 ? 'batidas' : 'batida'}</b>. Toque numa carta!` : 'Suas batidas acabaram. Veja o que sobrou para os outros.') : 'Rodada em andamento.';
      if (say.dataset.k !== html) { say.innerHTML = html; say.dataset.k = html; }
    }
    // sua vez: aviso amarelo preso na tela (fora do palco, que corta o que passa da borda)
    const vez = st.status === 'picking' && r?.tapsLeft > 0
      ? `<span class="rx-mao" aria-hidden="true">${MAO}</span><span><b>Toque numa carta!</b><small>Você tem ${r.tapsLeft} ${r.tapsLeft > 1 ? 'batidas' : 'batida'}</small></span><span class="rx-fichas" aria-hidden="true">${'<i></i>'.repeat(r.tapsLeft)}</span>` : '';
    if (vezBar.dataset.k !== vez) { vezBar.innerHTML = vez; vezBar.dataset.k = vez; vezBar.hidden = !vez; }
    if (say && st.status === 'settled') say.remove();
  };
  const desenhaFim = () => {
    const r = eu(), minhas = st.table.filter(s => s.takenBy === st.mySeat), soma = minhas.reduce((t, s) => t + s.card.referenceMinor, 0);
    $('.rx-fim').outerHTML = `<div class="at-end">
      <h2>${r ? (st.result.winner === r.seat ? 'Você venceu a mesa!' : minhas.length ? `Você levou ${minhas.length} ${minhas.length > 1 ? 'cartas' : 'carta'}` : 'Fim da rodada') : 'Fim da rodada'}</h2>
      ${r && soma > 0 ? `<p class="at-sum">Total <b class="money">${brlC(soma)}</b></p>` : ''}
      <ol class="at-pod">${st.result.ranking.slice(0, 3).map(x => `<li class="p${x.place}" style="--c:${corDe(x.seat)}"><span class="at-av">${avatar(corDe(x.seat), 72)}</span><b>${x.seat === st.mySeat ? 'Você' : escH(x.handle)}</b><span class="money">${brlC(x.totalMinor)}</span><i>${x.place}</i></li>`).join('')}</ol>
      <div class="at-endcta">${r ? '<a class="btn white lg" href="pasta.html">Ver no Inventário</a>' : ''}<span class="at-next">A próxima rodada abre em instantes</span></div></div>`;
  };
  const desenha = () => {
    const f = desenhaStatus();
    const lobby = st.status === 'waiting' || st.status === 'countdown';
    if (faseDesenhada !== st.status) {
      desenhaLugares();
      if (lobby) desenhaLobby();
      else if (faseDesenhada === 'waiting' || faseDesenhada === 'countdown' || faseDesenhada === null) desenhaMesa();
      else atualizaCartas();
      if (st.status === 'settled') { atualizaCartas(); desenhaFim(); }
      faseDesenhada = st.status;
    } else if (st.status === 'countdown') { const el = $('.rx-f'); if (el) el.textContent = f; }
    else if (st.status === 'reveal') atualizaCartas();
  };
  const redesenhaTudo = () => { faseDesenhada = null; desenha(); };

  /* ---------- a rodada ---------- */
  const chamaBots = () => {
    st.bots.called = true; redesenhaTudo();
    const livres = R.maxPlayers - st.seats.length, n = Math.max(R.minPlayers - st.seats.length, Math.min(livres, 2 + Math.floor(Math.random() * 4)));
    const nomes = [...BOTS].sort(() => Math.random() - 0.5);
    for (let i = 0; i < n; i++) espera(700 + i * 450, () => {
      if (st.status !== 'waiting' && st.status !== 'countdown') return;
      st.seats.push({ seat: `b${i}`, handle: nomes[i], bot: true, packs: 1 + Math.floor(Math.random() * 3), tapsLeft: 0, totalMinor: 0 });
      if (st.status === 'waiting' && st.seats.length >= R.minPlayers) { st.status = 'countdown'; st.startsAt = Date.now() + R.countdownSeconds * 1000; }
      redesenhaTudo();
    });
  };
  const comeca = () => {
    const c = le(), r = eu();
    if (r) {
      const total = r.packs * preco;
      if (!c || c.saldo < total) { // o saldo acabou antes de a rodada começar: sai da mesa
        st.seats = st.seats.filter(x => x !== r); st.mySeat = null;
        toast(`Saldo de teste insuficiente para ${brlC(total)}. Você saiu da mesa.`);
      } else { c.saldo -= total; c.gasto = (c.gasto || 0) + total; c.abertos = (c.abertos || 0) + r.packs; grava(c); desenhaLogado(); ganhaXp(total); }
    }
    st.table = Array.from({ length: pacotes() }, (_, i) => ({ position: i, card: sorteia(), takenBy: null }));
    st.melhor = st.table.reduce((m, s) => (!m || s.card.referenceMinor > m.card.referenceMinor ? s : m), null);
    for (const x of st.seats) x.tapsLeft = x.packs;
    st.status = 'reveal'; st.picksOpenAt = Date.now() + R.revealSeconds * 1000;
  };
  const pega = (seat, pos) => {
    const s = st.table[pos], x = st.seats.find(y => y.seat === seat);
    if (!s || s.takenBy || !x || x.tapsLeft <= 0) return false;
    s.takenBy = seat; x.tapsLeft -= 1; x.totalMinor += s.card.referenceMinor;
    ultimo = { pos, at: Date.now() };
    desenhaLugares(); atualizaCartas();
    if (seat === st.mySeat) mostraPega(s);
    espera(1150, atualizaCartas);
    if (st.seats.every(y => y.tapsLeft <= 0) || st.table.every(t => t.takenBy)) espera(900, fecha);
    return true;
  };
  const abreBatidas = () => {
    st.status = 'picking'; st.picksCloseAt = Date.now() + R.pickSeconds * 1000;
    // os bots batem em momentos sorteados; às vezes miram numa das cartas melhores
    for (const x of st.seats.filter(y => y.bot)) for (let t = 0; t < x.packs; t++) espera(1200 + Math.random() * (R.pickSeconds * 1000 * 0.55), () => {
      if (st.status !== 'picking') return;
      const livres = st.table.filter(s => !s.takenBy);
      if (!livres.length) return;
      const alvo = Math.random() < 0.4 ? livres.sort((a, b) => b.card.referenceMinor - a.card.referenceMinor)[0] : livres[Math.floor(Math.random() * livres.length)];
      pega(x.seat, alvo.position);
    });
  };
  const fecha = () => {
    if (st.status !== 'picking') return;
    // batidas que sobraram no fim do tempo pegam cartas livres ao acaso
    for (const x of st.seats) while (x.tapsLeft > 0) {
      const livres = st.table.filter(s => !s.takenBy); if (!livres.length) break;
      const s = livres[Math.floor(Math.random() * livres.length)]; s.takenBy = x.seat; x.tapsLeft -= 1; x.totalMinor += s.card.referenceMinor;
    }
    const ranking = [...st.seats].sort((a, b) => b.totalMinor - a.totalMinor).map((x, i) => ({ seat: x.seat, handle: x.handle, totalMinor: x.totalMinor, place: i + 1 }));
    st.result = { ranking, winner: ranking[0]?.seat };
    st.status = 'settled';
    // as cartas que você levou vão para o Inventário de teste
    const c = le(), minhas = st.table.filter(s => s.takenBy === st.mySeat);
    if (c && minhas.length) {
      const agora = Date.now();
      c.pasta = [...minhas.map((s, i) => ({ id: `a${agora.toString(36)}${i}${Math.random().toString(36).slice(2, 6)}`, card: { name: s.card.name, image: s.card.image }, referenceMinor: s.card.referenceMinor, bandIndex: faixaDe(s.card, faixas), decision: 'pending', decisionEndsAt: new Date(agora + 12 * 3600e3).toISOString(), quote: { amountMinor: s.card.referenceMinor }, createdAt: new Date(agora).toISOString(), pacote: semPrefixo(pk.name) })), ...(c.pasta || [])];
      grava(c);
    }
    desenha();
    if (eu()) espera(700, mostraFim);
    espera(9000, () => { limpa(); novaRodada(); redesenhaTudo(); });
  };
  setInterval(() => {
    if (st.status === 'countdown' && Date.now() >= st.startsAt) { comeca(); }
    if (st.status === 'reveal' && Date.now() >= st.picksOpenAt) abreBatidas();
    if (st.status === 'picking' && Date.now() >= st.picksCloseAt) fecha();
    desenha();
  }, 250);

  /* ---------- carta grande ao pegar e tela de fim (por cima de tudo) ---------- */
  let capa = null;
  const fechaCapa = () => { capa?.remove(); capa = null; };
  const mostraPega = s => {
    fechaCapa();
    capa = document.createElement('div');
    capa.className = `rx-pegou r${faixaDe(s.card, faixas)}`; capa.setAttribute('role', 'status');
    capa.innerHTML = `<div class="rx-pg-in"><span class="rx-pg-tag">Sua!</span><div class="rx-pg-card"><img src="${escH(img(s.card.image, 480))}" alt="${escH(s.card.name)}"></div>
      <b class="money">${brlC(s.card.referenceMinor)}</b><small>${escH(s.card.name)}</small></div>`;
    capa.onclick = fechaCapa; document.body.append(capa);
    const esta = capa; setTimeout(() => { if (capa === esta) fechaCapa(); }, 1600);
  };
  const mostraFim = () => {
    const r = eu(); if (!r || st.status !== 'settled') return;
    fechaCapa();
    const minhas = st.table.filter(t => t.takenBy === st.mySeat), soma = minhas.reduce((t, x) => t + x.card.referenceMinor, 0);
    const lugar = st.result.ranking.find(x => x.seat === r.seat)?.place || 0, venceu = st.result.winner === r.seat;
    const vencedor = st.result.ranking[0];
    capa = document.createElement('div');
    capa.className = `rx-fimov ${venceu ? 'win' : 'lose'}`;
    capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true'); capa.setAttribute('aria-labelledby', 'rx-fim-t');
    capa.innerHTML = `${venceu ? `<div class="rx-confete" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => `<i style="--x:${(i * 37) % 100};--d:${(i * 13) % 10};--c:${CORES[i % CORES.length]}"></i>`).join('')}</div>` : ''}
      <div class="rx-fo-box">
        <div class="rx-fo-m"></div>
        <p class="rx-fo-kick">Fim da rodada · ${lugar}º lugar</p>
        <h2 id="rx-fim-t">${venceu ? 'Você venceu!' : 'Não foi dessa vez'}</h2>
        <p class="rx-fo-sub">${minhas.length ? `Você levou ${minhas.length} ${minhas.length > 1 ? 'cartas' : 'carta'} · <b class="money">${brlC(soma)}</b>` : 'Você não levou cartas.'}${!venceu && vencedor ? `<br>Quem venceu: <b>${escH(vencedor.handle)}</b> com <b class="money">${brlC(vencedor.totalMinor)}</b>` : ''}</p>
        ${minhas.length ? `<div class="rx-fo-cards">${minhas.slice(0, 5).map((t, i) => `<span class="r${faixaDe(t.card, faixas)}" style="--i:${i}"><img src="${escH(img(t.card.image, 240))}" alt="${escH(t.card.name)}"><b class="money">${brlC(t.card.referenceMinor)}</b></span>`).join('')}</div><p class="rx-fo-note">Já estão no seu Inventário.</p>` : ''}
        <div class="rx-fo-cta"><button class="btn white lg" type="button" data-fo="denovo">Jogar de novo</button>${minhas.length ? '<a class="btn ghost lg" href="pasta.html">Ver no Inventário</a>' : ''}</div>
        <button class="rx-fo-x" type="button" data-fo="fechar" aria-label="Fechar"><svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      </div>`;
    capa.querySelector('.rx-fo-m').append(mascote('', { size: 96, color: venceu ? '#FFD24A' : '#FFFFFF', eye: '#0A2A9A', mood: venceu ? 'happy' : 'idle' }));
    capa.addEventListener('click', e => {
      const b = e.target.closest('[data-fo]');
      if (!b && e.target !== capa) return;
      fechaCapa();
      if (b?.dataset.fo === 'denovo') { limpa(); novaRodada(); redesenhaTudo(); entra(true); }
    });
    document.body.append(capa);
    capa.querySelector('[data-fo="denovo"]').focus({ preventScroll: true });
  };
  addEventListener('keydown', e => { if (e.key === 'Escape' && capa) fechaCapa(); });

  /* ---------- cliques ---------- */
  const entra = comBots => {
    const c = le();
    if (!c) { abreConta('entrar'); return; }
    const total = qtd * preco;
    if (c.saldo < total) { toast(`Saldo de teste insuficiente para ${brlC(total)}. Deposite para jogar.`); abreDeposito(); return; }
    st.seats.push({ seat: 'eu', handle: 'Você', packs: qtd, tapsLeft: 0, totalMinor: 0 }); st.mySeat = 'eu';
    if (comBots) chamaBots(); else redesenhaTudo();
  };
  raiz.addEventListener('click', e => {
    const b = e.target.closest('button, a'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'menos') { qtd = Math.max(R.minPacks, qtd - 1); desenhaLobby(); }
    else if (a === 'mais') { qtd = Math.min(R.maxPacks, qtd + 1); desenhaLobby(); }
    else if (a === 'entrar') entra(false);
    else if (a === 'entrar-bots') entra(true);
    else if (a === 'bots') chamaBots();
    else if (a === 'sair') {
      st.seats = st.seats.filter(x => x.seat !== st.mySeat); st.mySeat = null;
      if (!st.seats.some(x => !x.bot)) { limpa(); novaRodada(); } // sem ninguém de verdade, os bots saem e a mesa volta a esperar
      redesenhaTudo();
    } else if (b.dataset.m) abreModal(b.dataset.m);
    else if (b.dataset.pos !== undefined && st.status === 'picking') pega(st.mySeat, Number(b.dataset.pos));
  });
  dlg.addEventListener('click', e => { if (e.target.closest('.rx-fair')) { e.preventDefault(); toast('A conferência de abertura ainda não está na prévia de teste.'); } });
  desenha();
}

/* ---------- liga a tela da página ---------- */
const tela = document.documentElement.dataset.tela;
const raiz = document.querySelector('[data-rx-area]');
const mesaId = new URLSearchParams(location.search).get('mesa');
const liga = el => (tela === 'arena' ? (mesaId ? telaMesa(el, mesaId) : telaArena(el)) : tela === 'pasta' ? telaPasta(el) : tela === 'evento' ? telaEvento(el) : null);
if (raiz) {
  let atual = raiz;
  liga(atual);
  // entrou, saiu ou depositou na conta de teste: a Pasta e o Evento se redesenham do zero
  addEventListener('rx-conta', () => {
    if (tela === 'arena') return;
    const novo = atual.cloneNode(false); novo.removeAttribute('class'); novo.removeAttribute('style'); novo.innerHTML = '';
    atual.replaceWith(novo); atual = novo; liga(novo);
  });
}
