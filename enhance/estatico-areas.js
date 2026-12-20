// Arena, Pasta e Evento da prévia estática (arena.html, pasta.html, evento.html, no GitHub Pages).
// Mesma estrutura e as mesmas classes das telas do site completo (assets/tapa-*, collection-*,
// rewards-*), para usar o mesmo CSS. Sem API:
// - Arena: mesas salvas do rasgou.com (enhance/dados/lobbies.json). As mesas ao vivo não abrem.
// - Pasta e Evento: da conta de teste (enhance/estatico.js). As cartas vêm do "Abrir por" da
//   página do pacote; o XP é o que a conta de teste gastou em pacotes (R$ 1 = 100 XP).
// Nada é enviado: vender, guardar e pegar prêmio só mudam a conta de teste neste navegador.
import { le, grava, abreConta, abreDeposito, desenhaLogado, toast, brl, brlC, escH } from './estatico.js';
import { M as DEFINICAO, m as criaMascote } from '../assets/definition-C7fTOFJ3.js';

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
  ['Leve o que pegou', 'As cartas que você pegou vão para a sua Pasta, para guardar, revender ou receber em casa.'],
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
    return `<a class="ar-row" href="#mesa" data-mesa="${escH(m.id)}">
      <span class="ar-pk">${BOLSA}</span>
      <span class="ar-t"><b>${escH(m.presentation.name)}</b><small>Até ${m.rules.maxPacks} pacotes por jogador</small></span>
      <span class="ar-top" aria-label="Melhor carta: ${escH(top[0]?.name || '')}, ${brlC(top[0]?.referenceMinor || 0)}"><span class="ar-fan">${top.map((c, i) => `<img src="${escH(img(c.image, 120))}" alt="" loading="lazy" style="--i: ${i};">`).join('')}</span>${top[0] ? `<span class="ar-best"><small>até</small><b class="money">${brl(top[0].referenceMinor)}</b></span>` : ''}</span>
      <span class="ar-seats" aria-label="${n} de ${max} lugares ocupados"><span class="ar-dots">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}" style="${i < n ? `--c:${CORES[i % CORES.length]}` : ''}"></i>`).join('')}</span><small>${estado}</small></span>
      <span class="ar-pr"><b class="money">${brlC(m.pack.priceMinor)}</b><small>por pacote</small></span>
      <span class="ar-go">${f ? 'Entrar' : 'Assistir'}</span></a>`;
  };
  raiz.className = 'ar';
  raiz.innerHTML = `
    <section class="ar-hero">
      <div class="ar-copy"><h1>Arena</h1>
        <p>Até 10 jogadores abrem pacotes juntos. As cartas viram de costas e quem bater primeiro leva.</p>
        ${mesas.length ? `<p class="ar-now">${mesas.length} mesas abertas${sentados ? `, ${sentados} ${sentados > 1 ? 'jogadores sentados' : 'jogador sentado'}` : ''}. Pacotes de <b class="money">${brl(Math.min(...precos))}</b> a <b class="money">${brl(Math.max(...precos))}</b>.</p>` : ''}
        <div class="ar-cta"><a class="btn white lg" href="#mesas">Escolher mesa</a><button class="btn ghost lg ar-link">Como funciona</button></div>
      </div>
      <div class="ar-art" aria-hidden="true"><i class="ar-rays"></i><i class="ar-floor"></i>
        ${melhor ? `<div class="ar-prize"><div class="ar-card"><img src="${escH(img(melhor.image, 400))}" alt=""><i class="ar-holo"></i></div><span class="ar-val money">${brlC(melhor.referenceMinor)}</span></div>` : ''}
        <div class="ar-m l"></div><div class="ar-m r"></div>
        <i class="ar-spark s1"></i><i class="ar-spark s2"></i><i class="ar-spark s3"></i><i class="ar-spark s4"></i>
      </div>
    </section>
    <section class="ar-tables" id="mesas">
      <div class="ar-bar"><h2>Mesas</h2><div class="pk-tabs" role="tablist" aria-label="Filtrar mesas">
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
  raiz.querySelector('a[href="#mesas"]').onclick = e => { e.preventDefault(); raiz.querySelector('#mesas').scrollIntoView({ behavior: reduzido() ? 'auto' : 'smooth' }); };

  // a mesa ao vivo é um jogo em tempo real com o servidor: na prévia ela não abre
  lista.addEventListener('click', e => {
    const a = e.target.closest('.ar-row'); if (!a) return;
    e.preventDefault();
    if (!le()) { abreConta('entrar'); return; }
    toast('As mesas ao vivo ainda não abrem na prévia de teste.');
  });
}

/* ================================ PASTA ================================ */
const ABAS = [['', 'Na Pasta'], ['pending', 'Para decidir'], ['shipping', 'Em envio'], ['sold', 'Vendidas']];
const VAZIO = {
  '': ['Sua Pasta está vazia', 'Toda carta que você tirar fica guardada aqui.'],
  pending: ['Nada para decidir', 'Cartas novas aparecem aqui com a oferta de volta.'],
  shipping: ['Nenhum envio', 'Escolha cartas na Pasta e peça para receber em casa.'],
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
      <header class="pa-head"><div class="pa-title"><h1>Pasta</h1>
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
          ${d ? `<small class="pa-left${x.decision === 'pending' ? ' hot' : ''}">${x.decision === 'pending' ? `Vende sozinha em ${falta(x.decisionEndsAt)}` : `Oferta por mais ${falta(x.decisionEndsAt)}`}</small>
            <div class="pa-acts">${x.decision === 'pending' ? `<button data-guardar="${escH(x.id)}">Guardar</button>` : ''}<button class="sell" data-vender="${escH(x.id)}">Vender por ${brl(x.quote.amountMinor)}</button></div>`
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
    if (t.dataset.guardar) { muda([t.dataset.guardar], x => { x.decision = 'kept'; }); toast('Guardada na Pasta.'); desenha(); return; }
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
    const dias = Array.from({ length: 7 }, (_, i) => ({ day: i + 1, state: i < ck.dia ? 'claimed' : i === ck.dia && podePegar ? 'available' : 'locked', pacote: i === 6 }));
    const gratis = c.gratis || [];
    raiz.className = 'ev';
    if (div) raiz.style.setProperty('--dc', div.color);
    raiz.innerHTML = `
      <header class="ev-head">
        <div class="ev-badge" aria-label="Nível ${nivel}"><i class="ev-gem big" style="--g:${divs[minha]?.color || '#CD7F32'}"></i><b>${nivel}</b></div>
        <div class="ev-hcopy"><h1>Evento</h1>
          <p>${nomeNivel ? `<b>${escH(nomeNivel)}</b>. ` : ''}Cada R$ 1 em pacotes vale 100 XP, e cada nível libera crédito para abrir mais.</p>
          <div class="ev-xp"><div class="ev-bar" role="progressbar" aria-label="Progresso até o próximo nível" aria-valuenow="${Math.round(prog * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="--w:${Math.max(2, prog * 100)}%"></i></div>
            ${prox ? `<div class="ev-next">${moedas(1, 34)}<span><small>Nível ${prox.level}</small><b class="money">${escH(premio(prox))}</b></span></div>` : ''}</div>
          <p class="ev-left">${prox ? `Faltam <b class="money">${brlC(faltaR)}</b> em pacotes para o nível ${prox.level}.` : 'Você chegou ao topo.'} <span>${xp.toLocaleString('pt-BR')} XP</span></p>
        </div>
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
        <div class="ev-days">${dias.map(s => `<div class="ev-day ${s.state}"><small>Dia ${s.day}</small><span class="ev-dicon">${s.pacote ? arteOu('presente', 'ev-dart', '<span class="ev-xpgem">XP</span>') : arteOu('xp', 'ev-dart', '<span class="ev-xpgem">XP</span>')}${s.state === 'claimed' ? CHECK : ''}</span><b>${s.pacote ? 'Pacote' : '+100 XP'}</b></div>`).join('')}</div>
        <div class="ev-dcta">${!c.depositou ? '<button class="btn white rx-dep">Fazer primeiro depósito</button><small>O prêmio diário libera depois do primeiro depósito.</small>'
          : `<button class="btn white rx-ck" ${podePegar ? '' : 'disabled'}>${podePegar ? `Pegar prêmio do dia ${ck.dia + 1}` : 'Volte amanhã'}</button>`}</div>
      </section>
      ${gratis.length ? `<section class="ev-sec"><div class="ev-sh"><h2>Pacotes grátis</h2><p>${gratis.length} ${gratis.length > 1 ? 'pacotes esperando' : 'pacote esperando'} para abrir.</p></div>
        <div class="ev-grants">${gratis.map(g => `<a class="ev-grant" href="pacote.html?id=${encodeURIComponent(g.offerId)}"><span class="ev-gpk">${BOLSA}</span><span><b>${escH(g.nome)}</b><small>${escH(g.motivo || 'Prêmio diário')}</small></span><span class="ev-go">Abrir grátis</span></a>`).join('')}</div></section>` : ''}
      <section class="ev-sec ev-more">
        <button class="ev-line rx-mina"><span class="ev-licon mine">${SETA(1)}</span><span><b>Campo minado</b><small>${c.depositou ? '0 de 15 fragmentos para um pacote' : 'Libera depois do primeiro depósito'}</small></span>${SETA(1)}</button>
        <button class="ev-line rx-convite"><span class="ev-licon inv">★</span><span><b>Convide amigos</b><small>Ganhe crédito quando quem você convidou abrir pacotes. Toque para copiar o link.</small></span>${SETA(1)}</button>
      </section>`;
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
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.div !== undefined) { divVista = Number(t.dataset.div); desenha(); return; }
    if (t.classList.contains('ev-arr')) { divVista = Math.max(0, Math.min(9, (divVista ?? minhaDiv) + (t.classList.contains('r') ? 1 : -1))); desenha(); return; }
    if (t.classList.contains('ev-mine')) { divVista = null; desenha(); return; }
    if (t.classList.contains('rx-dep')) { abreDeposito(); return; }
    if (t.classList.contains('rx-ck')) {
      const c = le(); if (!c) return;
      const ck = c.checkin || { dia: 0, ultimo: null };
      ck.dia += 1; ck.ultimo = new Date().toDateString(); c.checkin = ck;
      if (ck.dia === 7) {
        // dia 7: um pacote grátis (o mais barato), que abre pela página do pacote
        const lista = await getJson('/v1/offers').catch(() => null);
        const pk = (lista?.items || []).sort((a, b) => a.priceMinor - b.priceMinor)[0];
        if (pk) (c.gratis ||= []).push({ offerId: pk.id, nome: pk.name, motivo: 'Prêmio diário' });
        toast('Dia 7: um pacote grátis.');
      } else { c.gasto = (c.gasto || 0) + 100; toast(`Dia ${ck.dia}: +100 XP.`); }
      grava(c); desenha(); return;
    }
    if (t.classList.contains('rx-mina')) { toast(c_dep() ? 'O Campo minado ainda não está na prévia de teste.' : 'O Campo minado libera depois do primeiro depósito.'); return; }
    if (t.classList.contains('rx-convite')) { toast('O convite ainda não está na prévia de teste.'); }
  });
  const c_dep = () => !!le()?.depositou;
  desenha();
}

/* ---------- liga a tela da página ---------- */
const tela = document.documentElement.dataset.tela;
const raiz = document.querySelector('[data-rx-area]');
const liga = el => (tela === 'arena' ? telaArena(el) : tela === 'pasta' ? telaPasta(el) : tela === 'evento' ? telaEvento(el) : null);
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
