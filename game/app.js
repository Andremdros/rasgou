// Rasgou · versão game: base compartilhada pelas páginas de game/ (interface de jogo: HUD, abas, recompensas).
// A lógica (conta, compra, sorteio, decisões, Pix de teste) é a mesma da versão clean.
// Conta de teste: a MESMA da versão pixel (localStorage 'rx-conta-teste', mesmo formato que
// enhance/estatico.js grava), então saldo, XP, check-in e inventário valem nas duas versões.
// Dados: cópias salvas do rasgou.com em enhance/dados/ (lista, cada pacote e níveis). Os nomes novos
// dos pacotes vêm de window.RX_NOMES (enhance/nomes.js, carregado antes como script clássico).
// Nada sai deste navegador: login, depósito Pix, compra e decisões só mudam a conta de teste.

export const CHAVE = 'rx-conta-teste';
const DADOS = new URL('../enhance/dados/', import.meta.url).href;
const KV = new URL('../enhance/packs-kv/', import.meta.url).href;

/* ---------- utilidades */
export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const brl = (minor, cents = true) => {
  const v = (Number(minor) || 0) / 100, dec = cents || v % 1 ? 2 : 0;
  return 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
};
export const reduzido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const le = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || null; } catch { return null; } };
export const grava = c => { try { c ? localStorage.setItem(CHAVE, JSON.stringify(c)) : localStorage.removeItem(CHAVE); } catch {} };
const avisa = () => dispatchEvent(new Event('rx-conta'));
export const cardImg = (u, w = 320) => (!u ? '' : u.startsWith('/') ? `https://rasgou.com${u}?w=${w}` : u);
const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/* ---------- Rasguinho (pacotinho branco, borda serrilhada, canto rasgado, dois olhos ovais) */
const RASG = 'M22 15.2 L25.11 12 L28.22 15.2 L31.33 12 L34.44 15.2 L37.56 12 L40.67 15.2 L43.78 12 L46.89 15.2 L50.00 12 L53.11 15.2 L56.22 12 L59.33 15.2 L62.33 20.2 L66.33 18.2 L77 24.2 Q82 52 77 81.8 L78 84.8 L74.89 88 L71.78 84.8 L68.67 88 L65.56 84.8 L62.44 88 L59.33 84.8 L56.22 88 L53.11 84.8 L50.00 88 L46.89 84.8 L43.78 88 L40.67 84.8 L37.56 88 L34.44 84.8 L31.33 88 L28.22 84.8 L25.11 88 L22.00 84.8 L23 81.8 Q18 50 23 18.2 Z M39.5 37.1 A3.6 3.6 0 0 1 43.1 40.7 L43.1 53.3 A3.6 3.6 0 0 1 39.5 56.9 A3.6 3.6 0 0 1 35.9 53.3 L35.9 40.7 A3.6 3.6 0 0 1 39.5 37.1 Z M60.5 37.1 A3.6 3.6 0 0 1 64.1 40.7 L64.1 53.3 A3.6 3.6 0 0 1 60.5 56.9 A3.6 3.6 0 0 1 56.9 53.3 L56.9 40.7 A3.6 3.6 0 0 1 60.5 37.1 Z';
export const rasguinho = (cls = '', traco = '#14161B') => `<svg class="${cls}" viewBox="8 6 84 88" aria-hidden="true"><path d="${RASG}" fill="#fff" fill-rule="evenodd" stroke="${traco}" stroke-width="3.2" stroke-linejoin="round"/></svg>`;

/* ---------- ícones (traço fino) */
const sv = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICO = {
  pacotes: sv('<path d="M7 3h10l1 3v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V6z"/><path d="M6 6h12M9 10h6"/>'),
  premio: sv('<path d="M4 11h16v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M3 7h18v4H3zM12 7v14"/><path d="M12 7c-1.5-3-5-3.5-5-1.5S10 7 12 7zM12 7c1.5-3 5-3.5 5-1.5S14 7 12 7z"/>'),
  inventario: sv('<rect x="3" y="5" width="11" height="15" rx="2"/><path d="M17 6.5l2.6.7a1 1 0 0 1 .7 1.2l-3 11.6a1 1 0 0 1-1.2.7L14 20"/>'),
  x: sv('<path d="M6 6l12 12M18 6 6 18"/>'),
  voltar: sv('<path d="M15 18l-6-6 6-6"/>'),
  seta: sv('<path d="M9 18l6-6-6-6"/>'),
  ordenar: sv('<path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/>'),
  check: sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  som: sv('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
  mudo: sv('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>'),
  caminhao: sv('<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'),
  info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
};
// ícones das abas (cheios, contorno escuro, cor chapada)
const gi = d => `<svg viewBox="0 0 32 32" aria-hidden="true" stroke="#041A52" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
export const GICO = {
  inicio: gi('<path d="M5 14 16 5l11 9v12a1 1 0 0 1-1 1h-6v-8h-8v8H6a1 1 0 0 1-1-1z" fill="#FFD25A"/><path d="M13 27v-8h6v8" fill="#F29A1F"/>'),
  pacotes: gi('<path d="M8 4h16l1.5 3.5L24 9v17l1.5 2-1.5 1.5H8L6.5 28 8 26V9L6.5 7.5z" fill="#4FA3FF"/><path d="M8 9h16M8 26h16" fill="none"/><path d="M12 15h8v6h-8z" fill="#FFD25A"/>'),
  premio: gi('<path d="M4 14h24v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" fill="#C8742A"/><path d="M4 14c0-5 3-8 12-8s12 3 12 8z" fill="#E59A3E"/><path d="M4 14h24M14 12h4v7h-4z" fill="#FFD25A"/>'),
  inventario: gi('<rect x="4" y="7" width="15" height="21" rx="2" fill="#9B6CFF" transform="rotate(-8 11 17)"/><rect x="13" y="5" width="15" height="21" rx="2" fill="#3BD08F"/><path d="M17 12h7M17 16h5" fill="none"/>'),
};
export const MOEDA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#FFC23D" stroke="#7A4A00" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="none" stroke="#E08A00" stroke-width="2"/><path d="M12 8v8" stroke="#7A4A00" stroke-width="2" stroke-linecap="round"/></svg>';
// fogo dos logins diários (cor chapada, sem brilho)
export const FOGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#F26A1B" d="M12 2c.6 3.2 3 4.9 4.7 7.2 1.5 2 2.3 3.9 2.3 6 0 3.9-3.1 6.8-7 6.8s-7-2.9-7-6.8c0-2.4 1-4.4 2.6-5.9.2 1.6.9 2.8 2 3.4C9.4 9.2 10.4 5.3 12 2z"/><path fill="#FFC23D" d="M12 11.5c.4 1.6 1.6 2.4 2.3 3.6.5.8.7 1.5.7 2.2a3 3 0 0 1-6 0c0-1 .4-1.9 1.1-2.6.1.7.5 1.2 1 1.4-.2-1.6.2-3.3.9-4.6z"/></svg>';

/* ---------- raridades */
export const RARIDADE = {
  common: { nome: 'Comum', nv: 0 }, uncommon: { nome: 'Incomum', nv: 1 }, rare: { nome: 'Raro', nv: 2 },
  epic: { nome: 'Épico', nv: 3 }, mythic: { nome: 'Mítico', nv: 4 }, legendary: { nome: 'Lendário', nv: 5 },
};
export const FAIXA_POR_NV = ['common', 'uncommon', 'rare', 'epic', 'mythic', 'legendary'];
// faixa de uma carta do Inventário (as da versão pixel só guardam a posição da faixa no pacote)
export const faixaDaCarta = x => (RARIDADE[x.faixa] ? x.faixa : FAIXA_POR_NV[Math.min(5, x.bandIndex ?? 0)]);

/* ---------- dados (cópias locais do rasgou.com) */
const nomeNovo = n => (window.RX_NOMES || {})[n] || n;
const renomeia = o => (o ? { ...o, name: nomeNovo(o.name) } : o);
const getJson = url => fetch(url).then(r => (r.ok ? r.json() : Promise.reject(new Error(`${r.status} ${url}`))));
let listaP, niveisP;
const porId = new Map();
export const pacotes = () => (listaP ||= getJson(`${DADOS}offers.json`)
  .then(j => (j.items || []).filter(o => o.status !== 'inactive').map(renomeia).sort((a, b) => a.priceMinor - b.priceMinor))
  .catch(() => []));
export const pacote = id => {
  if (!porId.has(id)) porId.set(id, getJson(`${DADOS}offers/${encodeURIComponent(id)}.json`).then(renomeia).catch(() => null));
  return porId.get(id);
};
export const niveis = () => (niveisP ||= getJson(`${DADOS}loyalty-levels.json`).catch(() => null));
// embalagem do pacote (as mesmas da versão pixel; são a arte dos produtos)
export const kvImg = nome => `${KV}${norm(nome)}.webp`;
const CORES = { treino: '#0752E6', selvagem: '#2F8C3B', vinco: '#1E7BFF', fossil: '#B4552C', pique: '#4FAE45', lendario: '#12706F', mitico: '#5233C4', elite: '#12706F', reviravolta: '#A9182F', shiny: '#D86BC0', alvoroco: '#C27C18', vertigem: '#CF233D', mega: '#D86BC0', ultra: '#E3A027', mestre: '#FB8A1F' };
export const corPacote = nome => CORES[norm(nome)] || '#1E5BF0';

/* ---------- XP e níveis: 1 XP por centavo gasto em pacotes (R$ 1 = 100 XP), como na versão pixel */
export function nivelDe(xp, n) {
  const lv = n?.levels || [];
  const nivel = lv.filter(x => x.xpRequired <= xp).reduce((m, x) => Math.max(m, x.level), 0);
  const prox = lv.find(x => x.level === nivel + 1), base = lv.find(x => x.level === nivel)?.xpRequired || 0;
  const prog = prox ? Math.max(0, Math.min(1, (xp - base) / Math.max(1, prox.xpRequired - base))) : 1;
  const div = n?.divisions?.[Math.min(9, Math.floor(Math.max(0, nivel - 1) / 10))] || null;
  return { nivel, prog, prox, base, div, nome: lv.find(x => x.level === nivel)?.name || '' };
}

/* ---------- prêmio diário: 7 dias, +50 XP por dia, pacote grátis no 3º e no 7º. Libera depois do 1º depósito */
export const hoje = () => new Date().toDateString();
export const premioLivre = c => { const ck = c?.checkin || { dia: 0, ultimo: null }; return !!c?.depositou && ck.ultimo !== hoje() && ck.dia < 7; };
export const liberado = (g, c) => g.motivo === 'Boas-vindas' || !!c?.depositou;
export async function pegaPremio() {
  const c = le(); if (!premioLivre(c)) return null;
  const ck = c.checkin || { dia: 0, ultimo: null };
  ck.dia += 1; ck.ultimo = hoje(); c.checkin = ck;
  let r;
  if (ck.dia === 3 || ck.dia === 7) {
    const pk = (await pacotes())[0];
    if (pk) (c.gratis ||= []).push({ offerId: pk.id, nome: pk.name, motivo: 'Prêmio diário' });
    grava(c); toast(`Dia ${ck.dia}: você ganhou um pacote ${pk?.name || ''} grátis.`); r = { pacote: pk };
  } else {
    c.gasto = (c.gasto || 0) + 50; grava(c); toast(`Dia ${ck.dia}: +50 XP.`); xpUp(50); r = { xp: 50 };
  }
  avisa(); return r;
}

/* ---------- sorteio de uma carta: a faixa pela chance publicada, e dentro dela uma das cartas (igual à versão pixel) */
export function sorteia(o) {
  const faixas = o.slots?.[0]?.bands || [];
  let r = Math.random() * (faixas.reduce((t, b) => t + b.chanceBps, 0) || 1), idx = 0;
  for (const [i, b] of faixas.entries()) { idx = i; if ((r -= b.chanceBps) < 0) break; }
  const f = faixas[idx], todas = o.showcase || [];
  const dentro = todas.filter(c => f && c.referenceMinor >= f.minMinor && c.referenceMinor <= f.maxMinor);
  const pool = dentro.length ? dentro : [...todas].sort((a, b) => Math.abs(a.referenceMinor - (f?.minMinor || 0)) - Math.abs(b.referenceMinor - (f?.minMinor || 0))).slice(0, 3);
  const c = pool[Math.floor(Math.random() * pool.length)] || { name: 'Carta', image: '', referenceMinor: 0 };
  const agora = Date.now();
  return { id: `t${agora.toString(36)}${Math.random().toString(36).slice(2, 7)}`, card: { name: c.name, image: c.image, grading: c.grading || null },
    referenceMinor: c.referenceMinor, bandIndex: idx, faixa: f?.rarity || '', decision: 'pending', decisionEndsAt: new Date(agora + 12 * 3600e3).toISOString(),
    quote: { amountMinor: c.referenceMinor }, createdAt: new Date(agora).toISOString(), pacote: o.name };
}
// o que a página de abertura lê (mesmo formato da versão pixel: sessionStorage 'rx-abrindo')
const paraAbrir = (o, novas) => {
  const faixas = o.slots?.[0]?.bands || [];
  return novas.map(x => ({ id: x.id, nome: x.card.name, imagem: x.card.image?.startsWith('/') ? 'https://rasgou.com' + x.card.image : x.card.image,
    valor: x.quote.amountMinor, faixa: faixas[x.bandIndex]?.rarity || '' }));
};

/* ---------- compra com a conta de teste: desconta o saldo, soma XP, sorteia e põe as cartas no Inventário */
export function gratisDe(o, c = le()) { return (c?.gratis || []).findIndex(g => g.offerId === o.id && liberado(g, c)); }
export function compra(o, qtd) {
  const c = le();
  if (!c) { abreLogin('entrar'); return null; }
  const g = gratisDe(o, c);
  const total = g >= 0 ? 0 : o.priceMinor * qtd;
  if (c.saldo < total) { toast(`Saldo insuficiente para ${brl(total)}. Deposite para abrir.`); abreDeposito(); return null; }
  const n = g >= 0 ? 1 : qtd;
  if (g >= 0) c.gratis.splice(g, 1);
  c.saldo -= total; c.gasto = (c.gasto || 0) + total; c.abertos = (c.abertos || 0) + n;
  const novas = Array.from({ length: n }, () => sorteia(o));
  c.pasta = [...novas, ...(c.pasta || [])];
  grava(c); avisa();
  try {
    total > 0 ? sessionStorage.setItem('rx-xp', String(total)) : sessionStorage.removeItem('rx-xp');
    sessionStorage.setItem('rx-abrindo', JSON.stringify(paraAbrir(o, novas)));
  } catch {}
  return { n, total, gratis: g >= 0 };
}
// "Testar grátis": sorteia sem cobrar e sem guardar nada
export function demo(o, qtd) {
  const novas = Array.from({ length: qtd }, () => sorteia(o));
  try { sessionStorage.setItem('rx-abrindo', JSON.stringify(paraAbrir(o, novas))); sessionStorage.removeItem('rx-xp'); } catch {}
}

/* ---------- decisões das cartas: vender (volta o valor ao saldo), guardar ou pedir envio */
export function autoVende(c) {
  let mudou = false;
  for (const x of c?.pasta || []) if (x.decision === 'pending' && Date.parse(x.decisionEndsAt) < Date.now()) { x.decision = 'sold'; x.soldAmountMinor = x.quote.amountMinor; c.saldo += x.quote.amountMinor; mudou = true; }
  return mudou;
}
export function decide(ids, acao) {
  const c = le(); if (!c) return 0;
  let soma = 0;
  for (const x of c.pasta || []) {
    if (!ids.includes(x.id) || !(x.decision === 'pending' || x.decision === 'kept')) continue;
    if (acao === 'sold') { x.decision = 'sold'; x.soldAmountMinor = x.quote.amountMinor; c.saldo += x.quote.amountMinor; soma += x.quote.amountMinor; }
    else if (acao === 'kept') { if (x.decision === 'pending') x.decision = 'kept'; soma += x.referenceMinor; }
    else if (acao === 'shipping') { x.decision = 'shipping'; x.shippingAt = new Date().toISOString(); soma += x.referenceMinor; }
  }
  grava(c); avisa();
  return soma;
}

/* ---------- toast e "+N XP" */
export function toast(texto) {
  let box = document.querySelector('.toasts');
  if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.append(box); }
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = texto;
  box.append(t); setTimeout(() => t.remove(), 3200);
}
export function xpUp(v) {
  if (!(v > 0)) return;
  const av = document.querySelector('.hd .lv-esc') || document.querySelector('.hd .av'); if (!av) return;
  const r = av.getBoundingClientRect(), t = document.createElement('div');
  t.className = 'xpup'; t.textContent = `+${Math.round(v).toLocaleString('pt-BR')} XP`; t.setAttribute('aria-hidden', 'true');
  t.style.top = `${Math.round(r.bottom + 6)}px`; t.style.left = `${Math.max(8, Math.round(r.left))}px`;
  document.body.append(t); setTimeout(() => t.remove(), 1700);
}

/* ---------- diálogos */
function dialogo(rotulo) {
  document.querySelector('dialog.dl[open]')?.close();
  const d = document.createElement('dialog');
  d.className = 'dl'; d.setAttribute('aria-label', rotulo);
  d.addEventListener('close', () => { clearInterval(d._t); d.remove(); });
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  document.body.append(d);
  return d;
}
const fechar = `<button type="button" class="dl-x" aria-label="Fechar">${ICO.x}</button>`;

// login de teste: qualquer e-mail e senha entram (nada é guardado além do nome)
export function abreLogin(modo = 'entrar') {
  const d = dialogo('Entrar');
  const desenha = cad => {
    d.setAttribute('aria-label', cad ? 'Criar conta' : 'Entrar');
    d.innerHTML = `<div class="dl-in">${fechar}
      <h2>${cad ? 'Criar conta' : 'Entrar'}</h2>
      <p class="sub">Conta de teste: qualquer e-mail e senha servem.</p>
      <div class="seg" role="tablist"><button type="button" role="tab" aria-selected="${!cad}" data-m="entrar">Entrar</button><button type="button" role="tab" aria-selected="${cad}" data-m="cadastro">Criar conta</button></div>
      <form novalidate>
        ${cad ? '<label class="fld">Nome<input name="nome" autocomplete="nickname" required minlength="2" maxlength="40" placeholder="Como quer ser chamado"></label>' : ''}
        <label class="fld">E-mail<input name="email" type="email" autocomplete="email" required placeholder="voce@exemplo.com"></label>
        <label class="fld">Senha<input name="senha" type="password" autocomplete="${cad ? 'new-password' : 'current-password'}" required minlength="6" placeholder="${cad ? 'Mínimo de 6 caracteres' : 'Sua senha'}"></label>
        <button class="bt pri lg block">${cad ? 'Criar conta' : 'Entrar'}</button>
        <p class="note">E-mail e senha não são guardados nem enviados. ${cad ? 'Só para maiores de 18 anos.' : ''}</p>
      </form></div>`;
    d.querySelector('.dl-x').onclick = () => d.close();
    d.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => desenha(b.dataset.m === 'cadastro'); });
    d.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const f = e.target, ruim = [...f.querySelectorAll('input')].find(i => !i.checkValidity());
      if (ruim) { ruim.reportValidity(); return; }
      const email = f.email.value.trim();
      entra(cad ? f.nome.value.trim() : email.split('@')[0], cad);
      d.close();
    };
    d.querySelector('input')?.focus();
  };
  desenha(modo === 'cadastro');
  d.showModal();
}
async function entra(nome, cadastro) {
  grava({ nome: nome.slice(0, 40) || 'Teste', saldo: 0 });
  avisa();
  if (!cadastro) { toast('Você entrou na conta de teste.'); return; }
  // conta nova ganha o pacote mais barato (Boas-vindas), que abre grátis
  const pk = (await pacotes())[0], c = le();
  if (pk && c) { c.gratis = [{ offerId: pk.id, nome: pk.name, motivo: 'Boas-vindas' }]; grava(c); avisa(); }
  toast(pk ? `Conta criada. Você ganhou um pacote ${pk.name} grátis.` : 'Conta criada.');
}
export function sai() { grava(null); toast('Você saiu da conta de teste.'); avisa(); }

// depósito Pix de teste: valor → código Pix de mentira com prazo → "Já paguei" → confirmado
export function abreDeposito() {
  const c = le(); if (!c) { abreLogin('entrar'); return; }
  const d = dialogo('Depositar');
  let valor = 100;
  d.innerHTML = `<div class="dl-in">${fechar}
    <h2>Depositar</h2><p class="sub">Saldo agora <b class="money">${brl(c.saldo)}</b></p>
    <label class="amt"><span>R$</span><input inputmode="numeric" autocomplete="off" aria-label="Valor em reais"></label>
    <p class="note" style="text-align:center">De R$ 20 a R$ 50.000 por Pix</p>
    <div class="chips">${[20, 50, 100, 200, 500, 1000].map(v => `<button type="button" data-v="${v}">R$ ${v.toLocaleString('pt-BR')}</button>`).join('')}</div>
    <button class="bt pri lg block ok">Continuar</button>
    <p class="note" style="margin-top:10px;text-align:center">Conta de teste: nenhum pagamento é feito.</p></div>`;
  const input = d.querySelector('input'), ok = d.querySelector('.ok');
  const mostra = () => {
    input.value = valor ? String(valor) : '';
    input.style.width = `${Math.max(1, input.value.length) + 1}ch`;
    ok.textContent = `Depositar R$ ${(valor || 0).toLocaleString('pt-BR')}`;
    ok.disabled = valor < 20 || valor > 50000;
    d.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', Number(b.dataset.v) === valor));
  };
  d.querySelectorAll('.chips button').forEach(b => { b.onclick = () => { valor = Number(b.dataset.v); mostra(); }; });
  input.oninput = () => { valor = Number(input.value.replace(/\D/g, '').slice(0, 5)) || 0; mostra(); };
  d.querySelector('.dl-x').onclick = () => d.close();
  ok.onclick = () => passoPix(d, valor);
  mostra(); d.showModal();
}
function qrFalso(semente) {
  const n = 25; let h = 2166136261;
  for (const ch of semente) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const r = () => ((h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0) / 4294967296);
  const quadro = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([a, b]) => x >= a - 1 && x <= a + 7 && y >= b - 1 && y <= b + 7);
  let p = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!quadro(x, y) && r() < 0.5) p += `M${x} ${y}h1v1h-1z`;
  const canto = (a, b) => `M${a} ${b}h7v7h-7zM${a + 1} ${b + 1}v5h5v-5zM${a + 2} ${b + 2}h3v3h-3z`;
  return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" aria-hidden="true"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path fill-rule="evenodd" fill="#14161B" d="${canto(0, 0)}${canto(n - 7, 0)}${canto(0, n - 7)}${p}"/></svg>`;
}
const PRAZO = 300;
function passoPix(d, valor) {
  const id = Math.random().toString(36).slice(2, 10).toUpperCase();
  const codigo = `00020126580014BR.GOV.BCB.PIX0136RASGOU-TESTE-${id}5204000053039865406${valor.toFixed(2)}5802BR5906RASGOU6009SAO PAULO62070503***6304TEST`;
  d.innerHTML = `<div class="dl-in pix">${fechar}<button type="button" class="dl-back" aria-label="Voltar e trocar o valor">${ICO.voltar}</button>
    <h2>Pague com Pix</h2>
    <div class="timer" role="timer"><p><span>Pague em até</span><b>05:00</b></p><i><i></i></i></div>
    <div class="pixval"><small>Valor</small><b class="money">R$ ${valor.toLocaleString('pt-BR')},00</b></div>
    <ol class="passos"><li>Abra o app do seu banco e escolha <b>Pix copia e cola</b>.</li><li>Cole o código e confirme o pagamento.</li></ol>
    <div class="code"><code>${codigo}</code></div>
    <div class="stack">
      <button type="button" class="bt pri lg block copiar">Copiar código</button>
      <button type="button" class="bt ghost block qrb" aria-expanded="false">Mostrar QR code</button>
      <div class="qr" hidden>${qrFalso(codigo)}<small>Aponte a câmera do app do banco</small></div>
      <button type="button" class="bt lg block paguei" hidden>Já paguei</button>
    </div></div>`;
  const $ = s => d.querySelector(s), rel = $('.timer b'), barra = $('.timer i i');
  let resta = PRAZO;
  const tique = () => {
    rel.textContent = `${String(Math.floor(resta / 60)).padStart(2, '0')}:${String(resta % 60).padStart(2, '0')}`;
    barra.style.width = `${(resta / PRAZO) * 100}%`; $('.timer').classList.toggle('pouco', resta <= 60);
    if (resta <= 0) {
      clearInterval(d._t);
      $('.dl-in').innerHTML = `${fechar}<h2>O tempo acabou</h2><p class="sub">Este código não vale mais. Gere um novo para pagar.</p><div class="stack" style="margin-top:18px"><button class="bt pri lg block novo">Gerar novo código</button></div>`;
      $('.dl-x').onclick = () => d.close(); $('.novo').onclick = () => passoPix(d, valor);
    }
  };
  clearInterval(d._t); d._t = setInterval(() => { resta--; tique(); }, 1000); tique();
  $('.dl-x').onclick = () => d.close();
  $('.dl-back').onclick = () => { d.close(); abreDeposito(); };
  $('.qrb').onclick = e => { const q = $('.qr'), abre = q.hidden; q.hidden = !abre; e.currentTarget.setAttribute('aria-expanded', String(abre)); e.currentTarget.textContent = abre ? 'Esconder QR code' : 'Mostrar QR code'; };
  $('.copiar').onclick = e => {
    // não espera a área de transferência (em alguns navegadores a promessa nunca termina)
    try { navigator.clipboard?.writeText(codigo).catch(() => {}); } catch {}
    e.currentTarget.textContent = 'Código copiado';
    const pg = $('.paguei'); if (pg.hidden) { pg.hidden = false; pg.classList.add('pri'); e.currentTarget.classList.remove('pri'); pg.focus(); }
  };
  $('.paguei').onclick = e => {
    const b = e.currentTarget; b.disabled = true; b.textContent = 'Confirmando o pagamento…';
    setTimeout(() => {
      clearInterval(d._t);
      const c = le(); if (!c) { d.close(); return; }
      c.saldo += valor * 100; c.depositou = true; grava(c); avisa();
      d.setAttribute('aria-label', 'Pagamento confirmado');
      d.innerHTML = `<div class="dl-in pago">${fechar}
        <div class="ok">${ICO.check}</div><p class="muted">Pix recebido</p><h2>Pagamento confirmado</h2>
        <p class="mais money">+ R$ ${valor.toLocaleString('pt-BR')},00</p><p class="sub">Agora você tem <b class="money">${brl(c.saldo)}</b> de saldo de teste.</p>
        <div class="stack"><a class="bt pri lg block" href="${new URL('pacotes.html', import.meta.url).href}">Abrir um pacote</a><button type="button" class="bt lg block fica">Continuar aqui</button></div></div>`;
      d.querySelector('.dl-x').onclick = () => d.close(); d.querySelector('.fica').onclick = () => d.close();
    }, 1200);
  };
  $('.copiar').focus();
}

/* ---------- HUD (topo com nível, XP e saldo), abas de baixo e rodapé */
const PAGINAS = [['inicio', 'index.html', 'Arena'], ['pacotes', 'pacotes.html', 'Pacotes'], ['premio', 'premio.html', 'Prêmio'], ['inventario', 'inventario.html', 'Inventário']];
const aqui = f => new URL(f, import.meta.url).href;

export function casca(ativa) {
  document.body.classList.add('jogo');
  const hd = document.createElement('header'); hd.className = 'hd';
  hd.innerHTML = `<div class="hd-in">
    <a class="brand" href="${aqui('index.html')}" aria-label="Rasgou, arena">${rasguinho('', '#041A52')}<span>RASGOU</span></a>
    <div class="hd-lv"></div>
    <div class="hd-acts"></div></div>`;
  document.body.prepend(hd);
  const bn = document.createElement('nav'); bn.className = 'bn'; bn.setAttribute('aria-label', 'Navegação');
  bn.innerHTML = `<div class="bn-in">${PAGINAS.map(([k, f, t]) => `<a href="${aqui(f)}" data-k="${k}"${k === ativa ? ' aria-current="page"' : ''}><span class="ic">${GICO[k]}</span><span class="t">${t}</span></a>`).join('')}</div>`;
  document.body.append(bn);
  const ft = document.createElement('footer'); ft.className = 'ft';
  ft.innerHTML = `<span>Rasgou · prévia com conta de teste. Nada é cobrado. 18+.</span><span><a href="${aqui('../clean/index.html')}">Versão clean</a> · <a href="${aqui('../rasgou-home-estatico.html')}">Versão pixel</a></span>`;
  document.querySelector('main')?.after(ft);
  const pinta = async () => {
    const c = le(), acts = hd.querySelector('.hd-acts'), lv = hd.querySelector('.hd-lv');
    if (c && autoVende(c)) grava(c);
    if (!c) {
      lv.innerHTML = `<span class="lv-esc anon" aria-hidden="true">${rasguinho('', '#041A52')}</span><span class="lv-tx"><b>Visitante</b><small>Entre para ganhar XP</small></span>`;
      acts.innerHTML = `<button type="button" class="bt sm azul entrar">Entrar</button><button type="button" class="bt sm verde criar">Criar conta</button>`;
      acts.querySelector('.entrar').onclick = () => abreLogin('entrar');
      acts.querySelector('.criar').onclick = () => abreLogin('cadastro');
    } else {
      const n = await niveis(); const xp = Math.round(le()?.gasto || 0); const { nivel, prog, prox } = nivelDe(xp, n);
      lv.innerHTML = `<a class="lv" href="${aqui('premio.html')}" aria-label="${esc(c.nome)}: nível ${nivel}, ${Math.round(prog * 100)}% até o próximo. Ver prêmios">
        <span class="lv-esc" aria-hidden="true"><b>${nivel}</b></span>
        <span class="lv-tx"><b>${esc(c.nome)}</b><span class="lv-bar" aria-hidden="true"><i style="width:${(prog * 100).toFixed(1)}%"></i><em>${xp.toLocaleString('pt-BR')}${prox ? ` / ${prox.xpRequired.toLocaleString('pt-BR')}` : ''}</em></span></span></a>`;
      acts.innerHTML = `<button type="button" class="saldo" aria-label="Saldo ${brl(c.saldo)}. Depositar"><span class="coin">${MOEDA}</span><span class="money">${brl(c.saldo)}</span><span class="plus" aria-hidden="true">+</span></button>
        <button type="button" class="av" aria-haspopup="menu" aria-label="Menu da conta de ${esc(c.nome)}">${rasguinho('', '#041A52')}</button>`;
      acts.querySelector('.saldo').onclick = abreDeposito;
      acts.querySelector('.av').onclick = e => { e.stopPropagation(); menu(e.currentTarget); };
    }
    // selo vermelho na aba: prêmio para pegar (Prêmio) e carta para decidir (Inventário)
    const pend = (c?.pasta || []).filter(x => x.decision === 'pending').length;
    const premio = premioLivre(c) || (c?.gratis || []).some(g => liberado(g, c));
    for (const [k, v] of [['premio', premio ? '!' : ''], ['inventario', pend ? String(pend) : '']]) {
      const a = bn.querySelector(`[data-k="${k}"]`); let dot = a.querySelector('.dot');
      if (v && !dot) { dot = document.createElement('i'); dot.className = 'dot'; dot.setAttribute('aria-hidden', 'true'); a.append(dot); }
      if (dot) { if (v) dot.textContent = v; else dot.remove(); }
    }
  };
  addEventListener('rx-conta', pinta);
  addEventListener('storage', e => { if (e.key === CHAVE) avisa(); });
  pinta();
}
function menu(av) {
  const velho = document.querySelector('.menu'); if (velho) { velho.remove(); return; }
  const c = le(); if (!c) return;
  const m = document.createElement('div'); m.className = 'menu'; m.setAttribute('role', 'menu');
  m.innerHTML = `<p class="m-nome">${esc(c.nome)}</p><p class="m-tag">Conta de teste · <span class="money">${brl(c.saldo)}</span></p><hr>
    <button type="button" role="menuitem" data-a="dep">Depositar</button>
    <a role="menuitem" href="${aqui('premio.html')}">Nível e prêmio diário</a>
    <a role="menuitem" href="${aqui('inventario.html')}">Inventário</a><hr>
    <button type="button" role="menuitem" data-a="sair">Sair</button>`;
  document.body.append(m);
  const r = av.getBoundingClientRect();
  m.style.top = `${Math.round(r.bottom + 8)}px`; m.style.right = `${Math.max(8, Math.round(innerWidth - r.right))}px`;
  m.querySelector('[data-a=dep]').onclick = () => { m.remove(); abreDeposito(); };
  m.querySelector('[data-a=sair]').onclick = () => { m.remove(); sai(); };
  m.querySelector('[role=menuitem]').focus();
  const fora = e => { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', fora); } };
  setTimeout(() => document.addEventListener('click', fora), 0);
  m.addEventListener('keydown', e => { if (e.key === 'Escape') { m.remove(); av.focus(); } });
}
