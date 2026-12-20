// Rasgou · home estática (rasgou-home-estatico.html, a que o GitHub Pages serve).
// O HTML é uma cópia antiga do site: os cartões de "Escolha seu pacote" ainda dizem
// Eco, Fluxo, Vetor… com os preços antigos. Os links (/packs/<id>) são os mesmos das
// ofertas atuais, então aqui cada cartão recebe, pelo id, o nome novo, o preço e o
// valor máximo de hoje. A arte nova (KV) entra pelo packs.js, que também acha o pacote pelo id.
// A lista vem de /v1/offers (no Pages, da cópia em enhance/dados/offers.json, via nomes.js).
// Os nomes antigos citados em outras seções ("No pacote Eco") também viram os novos.

const brl = (minor, cents = true) => {
  const v = minor / 100;
  const dec = cents || v % 1 ? 2 : 0;
  return 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
};

async function atualiza() {
  let items = [];
  try { const r = await fetch('/v1/offers'); if (r.ok) items = (await r.json())?.items || []; } catch {}
  if (!items.length) return;
  const porId = new Map(items.map(o => [o.id, o]));
  const antigos = new Map();                                    // nome antigo → nome novo

  for (const a of document.querySelectorAll('a.ps-item[href*="/packs/"]')) {
    const id = a.getAttribute('href').split('/packs/')[1]?.split(/[?#/]/)[0];
    const o = porId.get(id);
    if (!o) continue;
    const nome = a.querySelector('.ps-name');
    if (nome && nome.textContent.trim() !== o.name) { antigos.set(nome.textContent.trim(), o.name); nome.textContent = o.name; }
    const preco = a.querySelector('.ps-price');
    if (preco) preco.textContent = brl(Number(o.priceMinor));
    const teto = a.querySelector('.ps-tier .money');
    if (teto && o.maxMinor) teto.textContent = brl(Number(o.maxMinor), false);
    a.setAttribute('aria-label', `Pacote ${o.name}, ${brl(Number(o.priceMinor))}`);
  }
  // todo link para um pacote do rasgou.com abre a página do pacote da prévia (pacote.html?id=)
  for (const a of document.querySelectorAll('a[href*="/packs/"]')) {
    const id = a.getAttribute('href').split('/packs/')[1]?.split(/[?#/]/)[0];
    if (porId.has(id)) a.href = `pacote.html?id=${encodeURIComponent(id)}`;
  }

  // "No pacote Eco" (Maiores achados) e outros textos que citam só o nome do pacote
  if (!antigos.size) return;
  const nomes = [...antigos.keys()].sort((x, y) => y.length - x.length);
  const re = new RegExp(`^(No pacote |Pacote )?(${nomes.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})$`);
  const walker = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.nodeValue.trim();
    const m = t && re.exec(t);
    if (m) n.nodeValue = n.nodeValue.replace(t, (m[1] || '') + antigos.get(m[2]));
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', atualiza, { once: true });
else atualiza();

/* ---------- Entrar / Criar conta na home estática ----------
   Os botões da cópia não tinham ação. Aqui eles abrem o mesmo modal da home completa
   (mesma estrutura do build, então conta.css/conta.js aplicam o visual, a arte do lado,
   "Esqueci a senha" e a máscara do CPF). Esta página não tem API: ao enviar, só os campos
   são conferidos e nada sai da página. */
const OLHO = '<svg fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0"/></svg>';
const XIS = '<svg fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

function formulario(cadastro) {
  const senha = `<label class="me-field"><span>Senha</span><span class="am-pass"><input class="me-in" name="password" type="password" autocomplete="${cadastro ? 'new-password' : 'current-password'}" required minlength="6" placeholder="${cadastro ? 'Mínimo de 6 caracteres' : 'Sua senha'}"><button type="button" aria-label="Mostrar senha">${OLHO}</button></span></label>`;
  return `<form novalidate>
    ${cadastro ? '<label class="me-field"><span>Nome</span><input class="me-in" name="name" autocomplete="name" required minlength="2" placeholder="Como quer ser chamado"></label>' : ''}
    <label class="me-field"><span>E-mail</span><input class="me-in" name="email" type="email" autocomplete="email" required placeholder="voce@exemplo.com"></label>
    ${senha}
    ${cadastro ? '<label class="me-field"><span>CPF <small>opcional por enquanto</small></span><input class="me-in" name="cpf" inputmode="numeric" placeholder="000.000.000-00"></label>' : ''}
    <button class="me-btn gold lg block">${cadastro ? 'Criar conta' : 'Entrar'}</button>
  </form>`;
}

function abreConta(modo) {
  let dlg = document.querySelector('dialog.modal');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.className = 'modal'; document.body.append(dlg); }
  const desenha = cadastro => {
    dlg.setAttribute('aria-label', cadastro ? 'Criar conta' : 'Entrar');
    dlg.innerHTML = `<div class="modal-box am">
      <button class="modal-x" aria-label="Fechar">${XIS}</button>
      <div class="am-top" aria-hidden="true"></div>
      <div class="am-tabs" role="tablist">
        <button role="tab" aria-selected="${!cadastro}">Entrar</button><button role="tab" aria-selected="${cadastro}">Criar conta</button>
      </div>
      ${formulario(cadastro)}
      <p class="dm-local">${cadastro ? 'Só para maiores de 18 anos.' : ''}</p>
    </div>`;
    const box = dlg.firstElementChild;
    box.querySelector('.modal-x').onclick = () => dlg.close();
    const [aEntrar, aCriar] = box.querySelectorAll('[role=tab]');
    aEntrar.onclick = () => cadastro && desenha(false);
    aCriar.onclick = () => !cadastro && desenha(true);
    const olho = box.querySelector('.am-pass button');
    olho.onclick = () => {
      const i = box.querySelector('input[name=password]'); const ver = i.type === 'password';
      i.type = ver ? 'text' : 'password'; olho.setAttribute('aria-label', ver ? 'Esconder senha' : 'Mostrar senha');
    };
  };
  desenha(modo === 'cadastro');
  if (!dlg.open) dlg.showModal();
}

// Enviar: confere os campos e, no login ou no cadastro, entra na conta de teste (abaixo).
// "Esqueci a senha" só confere o e-mail. Nenhum dado sai desta página.
document.addEventListener('submit', e => {
  if (!e.target.closest?.('dialog.modal .modal-box.am')) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const form = e.target;
  const invalido = [...form.querySelectorAll('input')].find(i => !i.checkValidity());
  if (invalido) { invalido.reportValidity(); return; }
  if (form.classList.contains('rx-esq-form')) return;
  const cadastro = !!form.querySelector('input[name=name]');
  const email = form.querySelector('input[name=email]').value.trim();
  const nome = cadastro ? form.querySelector('input[name=name]').value.trim() : email.split('@')[0];
  entra(nome, cadastro);
}, true);

// fecha ao tocar fora da caixa
document.addEventListener('click', e => {
  if (e.target.matches?.('dialog.modal') && e.target.querySelector('.modal-box.am')) e.target.close();
});



/* ---------- Conta de teste (só nesta prévia) ----------
   Qualquer e-mail e senha válidos entram. Fica guardado só neste navegador (localStorage):
   o nome e um saldo de mentira. E-mail e senha não são guardados nem enviados.
   Logado, o cabeçalho fica igual ao da home completa: extrato, saldo com "+" e avatar.
   O "+" abre o depósito; depositar só soma ao saldo de teste (nenhum pagamento é feito).
   O avatar abre um menu com "Sair". */
const CHAVE = 'rx-conta-teste';
const MASC = new URL('../nyzor/mascote/rasguinho.svg', import.meta.url).href;
const escH = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brlC = minor => 'R$ ' + (minor / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const liberado = (g, c) => g.motivo === 'Boas-vindas' || !!c?.depositou;
const le = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || null; } catch { return null; } };
const grava = c => { try { c ? localStorage.setItem(CHAVE, JSON.stringify(c)) : localStorage.removeItem(CHAVE); } catch {} };
const acoes = document.querySelector('.header .actions');
const acoesOriginal = acoes?.innerHTML || '';

function toast(texto) {
  const box = document.querySelector('.toasts'); if (!box) return;
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = texto;
  box.append(t); setTimeout(() => t.remove(), 3200);
}

function entra(nome, cadastro) {
  const conta = { nome: nome.slice(0, 40) || 'Teste', saldo: 0 };
  grava(conta);
  document.querySelector('dialog.modal[open]')?.close();
  desenhaLogado();
  if (cadastro && window.rxBoasVindas) window.rxBoasVindas(conta.nome);
  else toast(cadastro ? 'Conta criada.' : 'Bem-vindo de volta!');
  // conta nova ganha o pacote mais barato (Boas-vindas), que aparece no Evento e abre grátis
  if (cadastro) fetch('/v1/offers').then(r => (r.ok ? r.json() : null)).then(j => {
    const pk = (j?.items || []).filter(o => o.status !== 'inactive').sort((a, b) => a.priceMinor - b.priceMinor)[0];
    const c = le(); if (!pk || !c) return;
    c.gratis = [{ offerId: pk.id, nome: pk.name, motivo: 'Boas-vindas' }]; grava(c);
    dispatchEvent(new Event('rx-conta'));
  }).catch(() => {});
  dispatchEvent(new Event('rx-conta'));
}

function sai() {
  grava(null);
  document.querySelector('.rx-premio')?.remove(); document.documentElement.classList.remove('rx-tem-premio');
  document.querySelector('.rx-teste-menu')?.remove();
  if (acoes) { acoes.innerHTML = acoesOriginal; ligaBotoes(acoes); }
  document.documentElement.classList.remove('rx-logado');
  for (const a of document.querySelectorAll('a.brand[data-rx-href]')) { a.setAttribute('href', a.dataset.rxHref); a.setAttribute('aria-label', 'Rasgou, início'); }
  toast('Você saiu da conta de teste.');
  dispatchEvent(new Event('rx-conta'));
}

function desenhaLogado() {
  const c = le(); if (!c || !acoes) return;
  document.documentElement.classList.add('rx-logado');
  acoes.innerHTML = `
    <button type="button" class="icon-btn" aria-label="Saldo e extrato"><svg fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7V4h15v3M3 7h18v14H3ZM15 11h6v6h-6Zm2 3h1"/></svg></button>
    <button type="button" class="balance" aria-label="Saldo: ${brlC(c.saldo)}. Depositar"><span class="coin">R$</span><b>${brlC(c.saldo).slice(3)}</b><span class="plus" aria-hidden="true">+</span></button>
    <button type="button" class="avatar" aria-label="Conta de ${escH(c.nome)}" aria-haspopup="menu"><span class="av" aria-hidden="true" style="--c: #9C7BFF; --s: 44px;"><img src="${MASC}" alt="" draggable="false"></span></button>`;
  acoes.querySelector('.balance').onclick = abreDeposito;
  acoes.querySelector('.icon-btn').onclick = abreDeposito;
  acoes.querySelector('.avatar').onclick = e => { e.stopPropagation(); menu(); };
  marcaNivel(); faixaPremio();
  // logado, o Início não tem nada para a conta: a logo leva aos Pacotes e a barra de baixo perde o Início (estatico.css)
  for (const a of document.querySelectorAll('a.brand')) { a.dataset.rxHref ??= a.getAttribute('href'); a.setAttribute('href', 'pacote.html'); a.setAttribute('aria-label', 'Rasgou, pacotes'); }
}

/* ---------- XP e prêmio diário da conta de teste ----------
   XP = o que a conta gastou em pacotes, em centavos (1 XP por centavo, como no Evento).
   O avatar ganha um anel com o progresso até o próximo nível e o número do nível; quando a conta
   ganha XP, sobe um "+N XP" ao lado dele. O prêmio diário (libera depois do 1º depósito) aparece
   numa faixa presa embaixo do cabeçalho, com "Resgatar" ali mesmo. */
let niveisP = null;
const niveis = () => (niveisP ||= fetch('/v1/loyalty/levels').then(r => (r.ok ? r.json() : null)).catch(() => null));
function nivelDe(xp, n) {
  const lv = n?.levels || [];
  const nivel = lv.filter(x => x.xpRequired <= xp).reduce((m, x) => Math.max(m, x.level), 0);
  const prox = lv.find(x => x.level === nivel + 1), base = lv.find(x => x.level === nivel)?.xpRequired || 0;
  const prog = prox ? Math.max(0, Math.min(1, (xp - base) / Math.max(1, prox.xpRequired - base))) : 1;
  return { nivel, prog, prox };
}
async function marcaNivel() {
  const c = le(), av = acoes?.querySelector('.avatar'); if (!c || !av) return;
  const n = await niveis(); if (!n) return;
  const { nivel, prog } = nivelDe(Math.round(c.gasto || 0), n);
  av.classList.add('rx-xpav'); av.style.setProperty('--xp', prog.toFixed(3));
  let b = av.querySelector('.rx-nv');
  if (!b) { b = document.createElement('i'); b.className = 'rx-nv'; b.setAttribute('aria-hidden', 'true'); av.append(b); }
  b.textContent = nivel;
  av.setAttribute('aria-label', `Conta de ${c.nome}. Nível ${nivel}, ${Math.round(prog * 100)}% até o próximo`);
}
function ganhaXp(v) {
  if (!(v > 0)) return;
  const av = acoes?.querySelector('.avatar'); if (!av) return;
  const r = av.getBoundingClientRect(), t = document.createElement('div');
  t.className = 'rx-xpup'; t.textContent = `+${Math.round(v).toLocaleString('pt-BR')} XP`; t.setAttribute('aria-hidden', 'true');
  t.style.top = `${Math.round(r.bottom + 4)}px`; t.style.right = `${Math.max(8, Math.round(innerWidth - r.right))}px`;
  document.body.append(t); setTimeout(() => t.remove(), 1800);
  marcaNivel();
}
const hoje = () => new Date().toDateString();
const premioLivre = c => { const ck = c?.checkin || { dia: 0, ultimo: null }; return !!c?.depositou && ck.ultimo !== hoje() && ck.dia < 7; };
// resgata o prêmio do dia: +50 XP, ou um pacote grátis (o mais barato) nos dias 3 e 7
async function pegaPremio() {
  const c = le(); if (!premioLivre(c)) return;
  const ck = c.checkin || { dia: 0, ultimo: null };
  ck.dia += 1; ck.ultimo = hoje(); c.checkin = ck;
  if (ck.dia === 3 || ck.dia === 7) {
    const j = await fetch('/v1/offers').then(r => (r.ok ? r.json() : null)).catch(() => null);
    const pk = (j?.items || []).filter(o => o.status !== 'inactive').sort((a, b) => a.priceMinor - b.priceMinor)[0];
    if (pk) (c.gratis ||= []).push({ offerId: pk.id, nome: pk.name, motivo: 'Prêmio diário' });
    grava(c); toast(`Dia ${ck.dia}: você ganhou um pacote grátis. Ele está no Evento.`);
  } else { c.gasto = (c.gasto || 0) + 50; grava(c); toast(`Dia ${ck.dia}: +50 XP.`); ganhaXp(50); }
  faixaPremio();
  dispatchEvent(new Event('rx-conta'));
}
function faixaPremio() {
  const c = le(), velha = document.querySelector('.rx-premio'), header = document.querySelector('.header');
  if (!header || !premioLivre(c) || sessionStorage.getItem('rx-premio-depois') === hoje()) { velha?.remove(); document.documentElement.classList.remove('rx-tem-premio'); return; }
  const dia = (c.checkin?.dia || 0) + 1, pacote = dia === 3 || dia === 7;
  const f = velha || document.createElement('div');
  f.className = 'rx-premio'; f.setAttribute('role', 'region'); f.setAttribute('aria-label', 'Prêmio diário');
  f.innerHTML = `<span class="rx-pr-ico" aria-hidden="true"></span><span class="rx-pr-t"><b>Prêmio diário liberado</b><small>Dia ${dia}: ${pacote ? 'um pacote grátis' : '+50 XP'}</small></span>
    <button type="button" class="rx-pr-go">Resgatar</button><button type="button" class="rx-pr-x" aria-label="Agora não"><svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`;
  f.querySelector('.rx-pr-go').onclick = pegaPremio;
  f.querySelector('.rx-pr-x').onclick = () => { try { sessionStorage.setItem('rx-premio-depois', hoje()); } catch {} faixaPremio(); };
  if (!velha) header.append(f);
  document.documentElement.classList.add('rx-tem-premio');
}

function menu() {
  const velho = document.querySelector('.rx-teste-menu');
  if (velho) { velho.remove(); return; }
  const c = le(); if (!c) return;
  const m = document.createElement('div');
  m.className = 'rx-teste-menu'; m.setAttribute('role', 'menu');
  m.innerHTML = `<p class="rx-tm-nome">${escH(c.nome)}</p><p class="rx-tm-tag">Conta de teste · saldo ${brlC(c.saldo)}</p>
    <button type="button" role="menuitem" class="rx-tm-dep">Depositar</button>
    <button type="button" role="menuitem" class="rx-tm-sair">Sair</button>`;
  document.body.append(m);
  const r = acoes.querySelector('.avatar').getBoundingClientRect();
  m.style.top = `${Math.round(r.bottom + 8)}px`;
  m.style.right = `${Math.max(8, Math.round(innerWidth - r.right))}px`;
  m.querySelector('.rx-tm-dep').onclick = () => { m.remove(); abreDeposito(); };
  m.querySelector('.rx-tm-sair').onclick = sai;
  m.querySelector('button').focus();
  const fora = e => { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', fora); } };
  setTimeout(() => document.addEventListener('click', fora), 0);
  m.addEventListener('keydown', e => { if (e.key === 'Escape') { m.remove(); acoes.querySelector('.avatar')?.focus(); } });
}

function abreDeposito() {
  const c = le(); if (!c) return;
  let dlg = document.querySelector('dialog.rx-teste-dep');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.className = 'modal rx-teste-dep'; dlg.setAttribute('aria-label', 'Depositar'); document.body.append(dlg); }
  const valores = [20, 50, 100, 200, 500, 1000];
  let valor = 100;
  dlg.innerHTML = `<div class="modal-box dm">
    <button class="modal-x" aria-label="Fechar">${XIS}</button>
    <h2>Depositar</h2>
    <p class="dm-sub">Saldo agora <b class="money">${brlC(c.saldo)}</b></p>
    <label class="dm-amt"><span class="dm-cur">R$</span><input inputmode="numeric" autocomplete="off" aria-label="Valor em reais" placeholder="0"></label>
    <p class="dm-hint">De R$ 20 a R$ 50.000 por PIX</p>
    <div class="dm-chips">${valores.map(v => `<button type="button" data-v="${v}">R$ ${v.toLocaleString('pt-BR')}</button>`).join('')}</div>
    <button class="me-btn gold lg block rx-dep-ok">Depositar <span class="money"></span></button>
  </div>`;
  const input = dlg.querySelector('input'), ok = dlg.querySelector('.rx-dep-ok');
  const mostra = () => {
    input.value = valor ? String(valor) : '';
    input.style.width = `${Math.max(1, input.value.length) + 2}ch`;
    ok.querySelector('.money').textContent = 'R$ ' + (valor || 0).toLocaleString('pt-BR');
    ok.disabled = valor < 20 || valor > 50000;
    for (const b of dlg.querySelectorAll('.dm-chips button')) b.classList.toggle('on', Number(b.dataset.v) === valor);
  };
  dlg.querySelectorAll('.dm-chips button').forEach(b => { b.onclick = () => { valor = Number(b.dataset.v); mostra(); }; });
  input.oninput = () => { valor = Number(input.value.replace(/\D/g, '').slice(0, 5)) || 0; mostra(); };
  dlg.querySelector('.modal-x').onclick = () => dlg.close();
  dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
  ok.onclick = () => passoPix(dlg, valor);
  mostra();
  dlg.onclose = () => clearInterval(dlg._relogio);
  dlg.showModal();
}

/* ---------- Depósito, passo 2: pagar com Pix ----------
   Valor, relógio de 5 minutos, QR (escondido num botão) e o código copia e cola. "Já paguei" só
   libera depois de copiar o código. Conta de teste: o QR e o código são de mentira (desenhados aqui),
   nada é cobrado; ao confirmar, o valor entra no saldo de teste e abre a tela de pagamento confirmado. */
const PRAZO = 5 * 60;
// QR de enfeite: 25×25 módulos com os 3 quadros de canto, o resto sai de uma semente (sempre igual para o mesmo código)
function qrFalso(semente) {
  const n = 25; let h = 2166136261;
  for (const ch of semente) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const r = () => ((h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0) / 4294967296);
  const quadro = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([a, b]) => x >= a - 1 && x <= a + 7 && y >= b - 1 && y <= b + 7);
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!quadro(x, y) && r() < 0.5) d += `M${x} ${y}h1v1h-1z`;
  const canto = (a, b) => `M${a} ${b}h7v7h-7zM${a + 1} ${b + 1}v5h5v-5zM${a + 2} ${b + 2}h3v3h-3z`;
  return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" aria-hidden="true"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path fill-rule="evenodd" d="${canto(0, 0)}${canto(n - 7, 0)}${canto(0, n - 7)}${d}"/></svg>`;
}
function passoPix(dlg, valor) {
  const id = Math.random().toString(36).slice(2, 10).toUpperCase();
  const codigo = `00020126580014BR.GOV.BCB.PIX0136RASGOU-TESTE-${id}5204000053039865406${valor.toFixed(2)}5802BR5906RASGOU6009SAO PAULO62070503***6304TEST`;
  const box = dlg.querySelector('.modal-box');
  box.classList.add('rx-pix');
  box.innerHTML = `<button class="modal-x" aria-label="Fechar">${XIS}</button>
    <div class="rx-px-topo"><button type="button" class="rx-px-voltar" aria-label="Voltar e trocar o valor"><svg viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true"><path d="M4 0h2v2H4v1H3v2h1v1h2v2H4V7H3V6H2V5H1V3h1V2h1V1h1z"/></svg></button><h2>Pague com Pix</h2></div>
    <div class="rx-px-tempo" role="timer" aria-live="off"><span>Pague em até <b>05:00</b></span><i aria-hidden="true"><i></i></i></div>
    <div class="rx-px-val"><small>Valor</small><b>R$ ${valor.toLocaleString('pt-BR')},00</b></div>
    <ol class="rx-px-passos"><li><span>Abra o app do seu banco e escolha <b>Pix copia e cola</b>.</span></li><li><span>Cole o código e confirme o pagamento.</span></li></ol>
    <div class="rx-px-cod"><code>${codigo}</code></div>
    <button type="button" class="me-btn gold lg block rx-px-copiar">Copiar código</button>
    <button type="button" class="rx-px-qrbtn" aria-expanded="false">Mostrar QR code</button>
    <div class="rx-px-qr" hidden>${qrFalso(codigo)}<small>Aponte a câmera do app do banco</small></div>
    <button type="button" class="me-btn white lg block rx-px-paguei" hidden>Já paguei</button>
    <p class="rx-px-dica" hidden>Pagou no app do banco? Toque em “Já paguei”.</p>`;
  const $ = s => box.querySelector(s), relogio = $('.rx-px-tempo b'), barra = $('.rx-px-tempo > i > i');
  let resta = PRAZO;
  const conta = () => {
    relogio.textContent = `${String(Math.floor(resta / 60)).padStart(2, '0')}:${String(resta % 60).padStart(2, '0')}`;
    barra.style.width = `${(resta / PRAZO) * 100}%`;
    $('.rx-px-tempo').classList.toggle('pouco', resta <= 60);
    if (resta <= 0) acabou();
  };
  const acabou = () => {
    clearInterval(dlg._relogio);
    box.querySelectorAll('.rx-px-copiar, .rx-px-qrbtn, .rx-px-paguei, .rx-px-qr, .rx-px-cod, .rx-px-passos, .rx-px-dica').forEach(e => e.remove());
    $('.rx-px-tempo').outerHTML = `<div class="rx-px-fim"><b>O tempo acabou</b><span>Este código não vale mais. Gere um novo para pagar.</span></div>
      <button type="button" class="me-btn gold lg block rx-px-novo">Gerar novo código</button>`;
    $('.rx-px-novo').onclick = () => passoPix(dlg, valor);
    $('.rx-px-novo').focus();
  };
  clearInterval(dlg._relogio);
  dlg._relogio = setInterval(() => { resta--; conta(); }, 1000);
  conta();
  $('.modal-x').onclick = () => dlg.close();
  // a seta ao lado do título volta para a escolha do valor
  $('.rx-px-voltar').onclick = () => { clearInterval(dlg._relogio); dlg.close(); abreDeposito(); };
  $('.rx-px-qrbtn').onclick = e => {
    const qr = $('.rx-px-qr'), abre = qr.hidden;
    qr.hidden = !abre; e.currentTarget.setAttribute('aria-expanded', String(abre));
    e.currentTarget.textContent = abre ? 'Esconder QR code' : 'Mostrar QR code';
  };
  $('.rx-px-copiar').onclick = async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(codigo); } catch {
      const r = document.createRange(); r.selectNodeContents($('.rx-px-cod code')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      try { document.execCommand('copy'); } catch {} sel.removeAllRanges();
    }
    b.classList.add('ok'); b.textContent = 'Código copiado';
    // o "Já paguei" só aparece depois de copiar: sobe na tela e fica à vista
    const pg = $('.rx-px-paguei'), dica = $('.rx-px-dica');
    if (pg.hidden) {
      pg.hidden = false; dica.hidden = false; pg.classList.add('sobe');
      pg.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  };
  $('.rx-px-paguei').onclick = e => {
    const b = e.currentTarget; b.disabled = true; b.classList.add('espera'); b.textContent = 'Confirmando o pagamento…';
    setTimeout(() => {
      clearInterval(dlg._relogio);
      const c = le(); if (!c) { dlg.close(); return; }
      c.saldo += valor * 100; c.depositou = true; grava(c);
      dlg.close(); desenhaLogado();
      dispatchEvent(new Event('rx-conta'));
      pagoTela(valor, c.saldo);
    }, 1400);
  };
  $('.rx-px-copiar').focus();
}

// tela cheia de pagamento confirmado: selo, moedas caindo (em degraus, sem piscar) e o saldo novo
function pagoTela(valor, saldo) {
  const d = document.createElement('dialog');
  d.className = 'rx-pago'; d.setAttribute('aria-label', 'Pagamento confirmado');
  d.innerHTML = `<div class="rx-pg-chuva" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 37) % 100};--d:${(i * 7) % 10};--t:${6 + ((i * 3) % 5)}"></i>`).join('')}</div>
    <div class="rx-pg-box">
      <div class="rx-pg-selo" aria-hidden="true"><svg viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="M12 4h2v2h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-2h2v1h1v1h1v-1h1v-1h1v-1h1v-1h1z"/></svg></div>
      <p class="rx-pg-k">Pix recebido</p>
      <h2>Pagamento confirmado</h2>
      <p class="rx-pg-mais">+ R$ ${valor.toLocaleString('pt-BR')},00</p>
      <p class="rx-pg-saldo">Saldo adicionado. Agora você tem <b>${brlC(saldo)}</b>.</p>
      <img class="rx-pg-m" src="${MASC}" alt="" width="96" height="96">
      <button type="button" class="rx-pg-ok">Abrir um pacote</button>
      <button type="button" class="rx-pg-x">Continuar aqui</button>
    </div>`;
  document.body.append(d);
  const fecha = () => { d.close(); d.remove(); };
  d.querySelector('.rx-pg-x').onclick = fecha;
  d.querySelector('.rx-pg-ok').onclick = () => { fecha(); if (!/pacote\.html$/.test(location.pathname)) location.href = 'pacote.html'; };   // já nos pacotes: só fecha
  d.addEventListener('cancel', e => { e.preventDefault(); fecha(); });
  d.showModal();
  d.querySelector('.rx-pg-ok').focus();
}

function ligaBotoes(raiz) {
  for (const b of raiz.querySelectorAll('button')) {
    const t = b.textContent.trim().toLowerCase();
    if (t === 'entrar') b.addEventListener('click', () => abreConta('entrar'));
    else if (t === 'criar conta' || t === 'criar conta grátis') b.addEventListener('click', () => (le() ? null : abreConta('cadastro')));
  }
}

/* ---------- Tela de pacotes da prévia (pacotes.html) ----------
   Mesma estrutura da /packs da home completa (título, resumo, faixas de preço, ordenar e grade),
   montada pela lista de pacotes. A arte nova de cada pacote entra pelo packs.js (pelo id). */
async function telaPacotes(raiz) {
  let items = [];
  try { const r = await fetch('/v1/offers'); if (r.ok) items = (await r.json())?.items || []; } catch {}
  items = items.filter(o => o.status !== 'inactive');
  const preco = o => Number(o.priceMinor);
  const faixas = [
    ['Todos', () => true],
    ['Até R$ 10', o => preco(o) <= 1000],
    ['R$ 10 a 50', o => preco(o) > 1000 && preco(o) <= 5000],
    ['Acima de R$ 50', o => preco(o) > 5000],
  ];
  let faixa = 0, sobe = true;
  const precos = items.map(preco).sort((a, b) => a - b);
  const resumo = items.length ? `${items.length} pacotes, de ${brl(precos[0])} a ${brl(precos.at(-1), false)}.` : 'Nenhum pacote agora.';
  const img = u => (u?.startsWith('/') ? 'https://rasgou.com' + u : u) + '?w=240';
  const ordemCartas = [[0, 9], [1, 8], [-1, 8], [2, 7], [-2, 7]];
  const cartao = (o, n) => {
    const cartas = (o.showcase || []).slice(0, 5).map((c, i) => `<span class="ps-c" style="--k: ${ordemCartas[i][0]}; --i: ${i}; z-index: ${ordemCartas[i][1]};"><img src="${escH(img(c.image))}" alt="" loading="lazy" decoding="async"></span>`).join('');
    const bolsa = `<span class="pouch" style="--pack: #8A4BF0;"><span class="pouch-skin"><span class="pouch-tag">Rasgue aqui</span><b class="pouch-mark">rasgou</b><span class="pouch-orb"><img src="${MASC}" alt="" width="100" height="100"></span><span class="pouch-foot l"></span><span class="pouch-foot r"></span></span></span>`;
    return `<a href="pacote.html?id=${encodeURIComponent(o.id)}" class="ps-item" style="--fc: #9845FF; --fc2: #5B2BD6; --n: ${n};" aria-label="Pacote ${escH(o.name)}, ${brl(preco(o))}">
      <span class="ps-pack" style="--n: ${n};"><span class="ps-cards" aria-hidden="true">${cartas}</span><span class="ps-body">${bolsa}</span><span class="ps-top" aria-hidden="true">${bolsa}</span></span>
      <span class="ps-name">${escH(o.name)}</span><span class="ps-tier">até <span class="money">${brl(Number(o.maxMinor), false)}</span></span><span class="ps-price money">${brl(preco(o))}</span></a>`;
  };
  raiz.innerHTML = `
    <header class="pk-head"><h1>Pacotes</h1><p>${resumo}</p></header>
    <div class="pk-bar">
      <div class="pk-tabs" role="tablist" aria-label="Faixa de preço">${faixas.map(([t], i) => `<button role="tab" aria-selected="${i === 0}">${t}</button>`).join('')}</div>
      <button class="pk-sort">Preço<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M6 1v12M1.5 8.5 6 13l4.5-4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </div>
    <div class="ps-grid"></div>
    <p class="pk-fair">Cada abertura pode ser conferida por você. <a href="https://rasgou.com/fairness">Ver sorteio verificável</a></p>`;
  const grade = raiz.querySelector('.ps-grid'), abas = [...raiz.querySelectorAll('.pk-tabs button')], ordem = raiz.querySelector('.pk-sort');
  const desenha = () => {
    const lista = items.filter(faixas[faixa][1]).sort((a, b) => (sobe ? 1 : -1) * (preco(a) - preco(b)));
    grade.innerHTML = lista.length ? lista.map(cartao).join('') : '<p class="pk-vazio">Nenhum pacote nessa faixa.</p>';
    abas.forEach((b, i) => b.setAttribute('aria-selected', String(i === faixa)));
    ordem.querySelector('svg').classList.toggle('asc', sobe);
    ordem.setAttribute('aria-label', sobe ? 'Ordenado do menor preço. Inverter' : 'Ordenado do maior preço. Inverter');
  };
  abas.forEach((b, i) => { b.onclick = () => { faixa = i; desenha(); }; });
  ordem.onclick = () => { sobe = !sobe; desenha(); };
  desenha();
}
const raizPacotes = document.querySelector('[data-rx-pacotes]');
if (raizPacotes) telaPacotes(raizPacotes);

/* ---------- Página de cada pacote da prévia (pacote.html?id=<id>) ----------
   Monta a mesma estrutura da /packs/<id> do site (palco, painel, "O que pode vir", dúvidas) com os
   dados salvos de cada pacote. O resto (fileira que desliza, fundo na cor do pacote, Ver chances,
   esteira de cartas, Testar grátis) é o enhance/pack-page.js, o mesmo da home completa.
   Trocar de pacote muda o ?id= sem recarregar, como o roteador do site. */
// sorteia uma carta do pacote: a faixa pela chance publicada, e dentro dela uma das cartas
function sorteia(o) {
  const faixas = o.slots?.[0]?.bands || [];
  let r = Math.random() * (faixas.reduce((t, b) => t + b.chanceBps, 0) || 1), idx = 0;
  for (const [i, b] of faixas.entries()) { idx = i; if ((r -= b.chanceBps) < 0) break; }
  const f = faixas[idx], todas = o.showcase || [];
  const dentro = todas.filter(c => f && c.referenceMinor >= f.minMinor && c.referenceMinor <= f.maxMinor);
  const pool = dentro.length ? dentro : [...todas].sort((a, b) => Math.abs(a.referenceMinor - (f?.minMinor || 0)) - Math.abs(b.referenceMinor - (f?.minMinor || 0))).slice(0, 3);
  const c = pool[Math.floor(Math.random() * pool.length)] || { name: 'Carta', image: '', referenceMinor: 0 };
  const agora = Date.now();
  return { id: `t${agora.toString(36)}${Math.random().toString(36).slice(2, 7)}`, card: { name: c.name, image: c.image, grading: c.grading || null },
    referenceMinor: c.referenceMinor, bandIndex: idx, decision: 'pending', decisionEndsAt: new Date(agora + 12 * 3600e3).toISOString(),
    quote: { amountMinor: c.referenceMinor }, createdAt: new Date(agora).toISOString(), pacote: o.name };
}

async function telaPacote(raiz) {
  const todos = await fetch('/v1/offers').then(r => (r.ok ? r.json() : null)).then(j => (j?.items || [])
    .filter(o => o.status !== 'inactive').sort((a, b) => a.priceMinor - b.priceMinor)).catch(() => []);
  const idAtual = () => new URLSearchParams(location.search).get('id');
  if (!idAtual() && todos[0]) history.replaceState(history.state, '', `pacote.html?id=${encodeURIComponent(todos[0].id)}`);
  const href = id => `pacote.html?id=${encodeURIComponent(id)}`;
  const img = u => (u?.startsWith('/') ? 'https://rasgou.com' + u : u) + '?w=240';
  const pct = bps => `${(bps / 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;
  const BOLSA = `<span class="pouch" style="--pack: #8A4BF0;"><span class="pouch-skin"><span class="pouch-tag">Rasgue aqui</span><b class="pouch-mark">rasgou</b><span class="pouch-orb"><img src="${MASC}" alt="" width="100" height="100"></span><span class="pouch-foot l"></span><span class="pouch-foot r"></span></span></span>`;
  const leque = [[0, 9], [1, 8], [-1, 8], [2, 7], [-2, 7]];
  let token = 0, qtd = 1, atual = null, cartaHtml = () => '', todasCartas = [];

  async function desenha() {
    const id = idAtual(), t = ++token;
    const o = await fetch(`/v1/offers/${encodeURIComponent(id)}`).then(r => (r.ok ? r.json() : null)).catch(() => null);
    if (t !== token) return;
    if (!o) { raiz.innerHTML = '<div class="pd-err"><h1>Pacote não encontrado</h1><p><a href="pacote.html">Ver todos os pacotes</a></p></div>'; return; }
    atual = o; qtd = 1;
    const i = todos.findIndex(x => x.id === o.id), n = todos.length;
    const ant = todos[(i - 1 + n) % n], prox = todos[(i + 1) % n];
    const faixas = o.slots?.[0]?.bands || [];
    const maior = Math.max(1, ...faixas.map(b => b.chanceBps));
    const faixaDe = v => faixas.find(b => v >= b.minMinor && v <= b.maxMinor);
    const cartas = [...(o.showcase || [])].sort((a, b) => b.referenceMinor - a.referenceMinor);
    const revenda = o.buybackSchedule?.[0];
    const horas = revenda ? Math.round(revenda.untilSeconds / 3600) : 12, taxa = revenda ? revenda.rateBps / 100 : 100;
    const qtds = [1, 2, 3, 5, 10].filter(q => q <= (o.batchMaxSize || 10));
    cartaHtml = (c, k) => { const f = k < 3 && faixaDe(c.referenceMinor); return `<div class="pd-card${f ? ` top r-${escH(f.rarity)}` : ''}"><span class="pd-card-art"><img src="${escH(img(c.image))}" alt="${escH(c.name)}" loading="lazy" decoding="async"></span><b>${escH(c.name)}</b><span class="money">${brlC(c.referenceMinor)}</span></div>`; };
    todasCartas = cartas;
    document.title = `${o.name} | Rasgou`;
    raiz.style.setProperty('--fc', '#9845FF'); raiz.style.setProperty('--fc2', '#5B2BD6');
    raiz.innerHTML = `
      <a class="pd-back" href="pacote.html"><svg fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>Pacotes</a>
      <div class="pd-top">
        <section class="pd-stage" aria-label="Pacote ${escH(o.name)}">
          ${ant ? `<a class="pd-nb l" href="${href(ant.id)}" aria-label="Anterior: ${escH(ant.name)}">${BOLSA}</a>` : ''}
          <div class="ps-item pd-main"><span class="ps-pack" style="--n: 0;"><span class="ps-cards" aria-hidden="true">${cartas.slice(0, 5).map((c, k) => `<span class="ps-c" style="--k: ${leque[k][0]}; --i: ${k}; z-index: ${leque[k][1]};"><img src="${escH(img(c.image))}" alt="" loading="lazy" decoding="async"></span>`).join('')}</span><span class="ps-body">${BOLSA}</span><span class="ps-top" aria-hidden="true">${BOLSA}</span></span></div>
          ${prox ? `<a class="pd-nb r" href="${href(prox.id)}" aria-label="Próximo: ${escH(prox.name)}">${BOLSA}</a>` : ''}
        </section>
        <section class="pd-buy">
          <h1>${escH(o.name)}</h1>
          <p class="pd-range">${o.cardsPerOpening || 1} carta${(o.cardsPerOpening || 1) > 1 ? 's' : ''} ${escH(o.game || '')} física${(o.cardsPerOpening || 1) > 1 ? 's' : ''}, de <b class="money">${brlC(o.minMinor)}</b> até <b class="money">${brlC(o.maxMinor)}</b></p>
          <div class="pd-odds" role="table" aria-label="Chances por carta">${faixas.map(b => `<div class="pd-odd r-${escH(b.rarity)}" role="row"><span class="pd-odd-range money" role="cell"><i class="pd-gem" aria-hidden="true"></i>${brlC(b.minMinor)} a ${brlC(b.maxMinor)}</span><span class="pd-odd-meter" aria-hidden="true"><i style="width: ${(Math.sqrt(b.chanceBps / maior) * 100).toFixed(4)}%;"></i></span><b role="cell">${pct(b.chanceBps)}</b></div>`).join('')}</div>
          <div class="pd-qty" role="radiogroup" aria-label="Quantidade de pacotes">${qtds.map(q => `<button role="radio" aria-checked="${q === 1}" data-q="${q}">${q}x</button>`).join('')}</div>
          <button class="btn white lg block rx-abrir">Abrir por <span class="money">${brlC(o.priceMinor)}</span></button>
          <div class="pd-sub"><button class="pd-demo">Testar grátis</button></div>
        </section>
      </div>
      <section class="pd-sec"><h2>O que pode vir</h2>
        <div class="pd-grid">${cartas.slice(0, 12).map(cartaHtml).join('')}</div>
        ${cartas.length > 12 ? `<button class="pd-more">Ver todas as ${cartas.length} cartas</button>` : ''}
      </section>
      <section class="pd-sec pd-faqs"><h2>Dúvidas</h2>
        <details class="pd-faq"><summary>O que é a revenda?</summary><p>Após abrir, você pode vender a carta de volta por ${taxa.toLocaleString('pt-BR')}% do valor de referência por até ${horas} horas. Cartas pendentes são vendidas automaticamente ao fim do prazo; cartas guardadas continuam suas.</p></details>
        <details class="pd-faq"><summary>A carta é física?</summary><p>Sim. Cada carta é real e fica no seu Inventário. Você pode pedir o envio para casa quando quiser.</p></details>
        <details class="pd-faq"><summary>Como as chances funcionam?</summary><p>O sorteio escolhe a faixa de valor pela chance publicada e, dentro dela, uma carta com chance igual entre as disponíveis. Valor esperado por abertura: ${brlC(o.evMinor)}. Não é promessa de retorno.</p></details>
        <details class="pd-faq"><summary>Como sei que o sorteio é justo?</summary><p>Cada abertura usa uma semente comprometida antes da compra. Na página <a class="link" href="https://rasgou.com/fairness">Sorteio verificável</a> você confere o resultado.</p></details>
      </section>`;
  }

  // quantidade e "Abrir por": usa o saldo da conta de teste e leva para a abertura de teste
  raiz.addEventListener('click', e => {
    // "Ver todas as N cartas": a grade passa a ter todas (a esteira do pack-page.js usa isso)
    const mais = e.target.closest('.pd-more');
    if (mais) { mais.parentElement.querySelector('.pd-grid').innerHTML = todasCartas.map(cartaHtml).join(''); mais.remove(); return; }
    const q = e.target.closest('.pd-qty button');
    if (q && atual) {
      qtd = Number(q.dataset.q) || 1;
      raiz.querySelectorAll('.pd-qty button').forEach(b => b.setAttribute('aria-checked', String(b === q)));
      raiz.querySelector('.rx-abrir .money').textContent = brlC(atual.priceMinor * qtd);
      return;
    }
    if (!e.target.closest('.rx-abrir') || !atual) return;
    const conta = le();
    if (!conta) { abreConta('entrar'); return; }
    // o presente de boas-vindas abre na hora (é a abertura guiada); os outros liberam no 1º depósito
    const gratis = (conta.gratis || []).findIndex(g => g.offerId === atual.id && liberado(g, conta));
    const guia = gratis >= 0 && conta.gratis[gratis].motivo === 'Boas-vindas';
    const total = gratis >= 0 ? 0 : atual.priceMinor * qtd;
    if (conta.saldo < total) { toast(`Saldo de teste insuficiente para ${brlC(total)}. Deposite para abrir.`); abreDeposito(); return; }
    // as cartas sorteadas (pelas chances do pacote) vão para o Inventário da conta de teste
    const n = gratis >= 0 ? 1 : qtd;
    if (gratis >= 0) conta.gratis.splice(gratis, 1);
    conta.saldo -= total; conta.gasto = (conta.gasto || 0) + total; conta.abertos = (conta.abertos || 0) + n;
    try { total > 0 ? sessionStorage.setItem('rx-xp', String(total)) : sessionStorage.removeItem('rx-xp'); } catch {}
    const novas = Array.from({ length: n }, () => sorteia(atual));
    conta.pasta = [...novas, ...(conta.pasta || [])];
    grava(conta); desenhaLogado();
    try {
      sessionStorage.setItem('rx-tirou', JSON.stringify(novas.map(x => x.card.name)));
      // a abertura (propostas/vfx/opening.js, com ?compra=1) mostra estas cartas e oferece vender ou guardar
      const faixas = atual.slots?.[0]?.bands || [];
      sessionStorage.setItem('rx-abrindo', JSON.stringify(novas.map(x => ({ id: x.id, nome: x.card.name,
        imagem: x.card.image?.startsWith('/') ? 'https://rasgou.com' + x.card.image : x.card.image,
        valor: x.quote.amountMinor, faixa: faixas[x.bandIndex]?.rarity || '' }))));
    } catch {}
    const demo = raiz.querySelector('.pd-demo');               // abertura nas cores do pacote
    if (demo) { demo.dataset.compra = '1'; if (guia) demo.dataset.guia = '1'; demo.click(); delete demo.dataset.compra; delete demo.dataset.guia; }
  });

  // troca de pacote sem recarregar (a fileira do pack-page.js e as setas passam por aqui)
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href]'); if (!a) return;
    const u = new URL(a.getAttribute('href'), location.href);
    if (u.origin !== location.origin || u.pathname !== location.pathname || !u.searchParams.get('id')) return;
    e.preventDefault();
    if (u.search !== location.search) { history.pushState(history.state, '', u.pathname + u.search); desenha(); }
  });
  addEventListener('popstate', desenha);
  await desenha();
  // voltou da abertura: avisa quais cartas foram para o Inventário
  try {
    const tirou = JSON.parse(sessionStorage.getItem('rx-tirou') || 'null');
    if (tirou?.length) { sessionStorage.removeItem('rx-tirou'); toast(`${tirou.length > 1 ? `${tirou.length} cartas foram` : `${tirou[0]} foi`} para o seu Inventário.`); }
  } catch {}
  // pacote grátis da conta de teste: o botão abre sem cobrar
  const marcaGratis = () => {
    const b = raiz.querySelector('.rx-abrir'), c = le();
    if (b && atual && c?.gratis?.some(g => g.offerId === atual.id && liberado(g, c))) b.innerHTML = 'Abrir grátis <span class="money">R$ 0,00</span>';
  };
  new MutationObserver(marcaGratis).observe(raiz, { childList: true });
  marcaGratis();
  // ?presente=1 (veio do "Abrir agora" das boas-vindas ou de um pacote grátis do Evento): já abre
  const u = new URL(location.href);
  if (u.searchParams.has('presente')) {
    u.searchParams.delete('presente'); history.replaceState(history.state, '', u.pathname + u.search);
    const c = le();
    if (atual && c?.gratis?.some(g => g.offerId === atual.id && liberado(g, c))) raiz.querySelector('.rx-abrir')?.click();
  }
}
const raizPacote = document.querySelector('[data-rx-pacote]');
if (raizPacote) telaPacote(raizPacote);

/* ---------- A prévia não sai para o rasgou.com ----------
   A home estática é uma cópia do site e tem links para lá (Arena, Evento, Pasta, Saldo, rodapé...).
   Pacote e Rasgar abrem a página de pacotes da prévia; Início volta para a home; Saldo abre o
   depósito de teste; o resto avisa que a tela ainda não está na prévia, sem sair da página. */
const idsPacotes = fetch('/v1/offers').then(r => (r.ok ? r.json() : null)).then(j => new Set((j?.items || []).map(o => o.id))).catch(() => new Set());
document.addEventListener('click', async e => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest?.('a[href]'); if (!a) return;
  let u; try { u = new URL(a.getAttribute('href'), location.href); } catch { return; }
  if (!/(^|\.)rasgou\.com$/i.test(u.hostname)) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const p = u.pathname.replace(/\/+$/, '') || '/';
  const id = p.match(/^\/packs\/([^/]+)/)?.[1];
  if (id || p === '/packs' || p === '/rasgar') { location.href = id && (await idsPacotes).has(id) ? `pacote.html?id=${encodeURIComponent(id)}` : 'pacote.html'; return; }
  if (p === '/') { location.href = 'rasgou-home-estatico.html'; return; }
  const area = p.match(/^\/(arena|evento|pasta)(\/|$)/)?.[1];
  if (area) { location.href = `${area}.html`; return; }
  if (p === '/saldo' || p === '/deposit') { if (le()) abreDeposito(); else abreConta('entrar'); return; }
  toast('Essa tela ainda não está na prévia de teste.');
}, true);

ligaBotoes(document);
desenhaLogado();
/* ---------- Diagnóstico de toque (?diag=1 liga, ?diag=0 desliga; vale para as próximas páginas da aba) ----------
   Caixinha no topo que não pega toque: mostra em que elemento caiu cada toque, se o clique chegou,
   diálogos abertos, elementos "inert" e erros de JavaScript. Serve para achar o que trava no iPhone. */
{
  const q = new URLSearchParams(location.search).get('diag');
  try { if (q === '1') sessionStorage.setItem('rx-diag', '1'); if (q === '0') sessionStorage.removeItem('rx-diag'); } catch {}
  let ligado = false; try { ligado = sessionStorage.getItem('rx-diag') === '1'; } catch {}
  if (ligado) {
    const box = document.createElement('pre');
    box.style.cssText = 'position:fixed;left:4px;right:4px;top:4px;z-index:2147483647;margin:0;padding:6px 8px;max-height:42vh;overflow:hidden;pointer-events:none;white-space:pre-wrap;word-break:break-all;font:11px/1.35 ui-monospace,Menlo,monospace;color:#0f0;background:#000d;border:1px solid #0f0';
    const log = [], quem = el => el ? `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''}` : '—';
    const linha = t => { log.unshift(`${(performance.now() / 1000).toFixed(1)}s ${t}`); log.length = Math.min(log.length, 9); pinta(); };
    const pinta = () => {
      const abertos = [...document.querySelectorAll('dialog[open]')].map(quem).join(',') || 'nenhum';
      const inert = document.querySelectorAll('[inert]').length;
      box.textContent = `DIAG ${location.pathname.split('/').pop() || '/'}${location.search} · rolagem ${Math.round(scrollY)} · tela ${innerWidth}x${innerHeight}\ndiálogos: ${abertos} · inert: ${inert} · html: ${document.documentElement.className.slice(0, 80)}\n` + log.join('\n');
    };
    addEventListener('touchstart', e => { const t = e.touches[0]; linha(`toque ${Math.round(t.clientX)},${Math.round(t.clientY)} em ${quem(e.target)} → topo: ${quem(document.elementFromPoint(t.clientX, t.clientY))}`); }, { capture: true, passive: true });
    addEventListener('click', e => linha(`clique em ${quem(e.target)}${e.target.closest?.('a[href]') ? ' → ' + e.target.closest('a[href]').getAttribute('href') : ''}${e.defaultPrevented ? ' (bloqueado)' : ''}`), true);
    addEventListener('click', e => { if (e.defaultPrevented) linha(`clique bloqueado depois: ${quem(e.target)}`); }, false);
    addEventListener('error', e => linha(`ERRO ${e.message} ${String(e.filename).split('/').pop()}:${e.lineno}`));
    addEventListener('unhandledrejection', e => linha(`ERRO promessa ${e.reason?.message || e.reason}`));
    addEventListener('pagehide', () => linha('saindo da página'));
    addEventListener('scroll', () => pinta(), { passive: true });
    (document.body ? Promise.resolve() : new Promise(r => addEventListener('DOMContentLoaded', r))).then(() => { document.body.append(box); linha('página carregada'); });
    setInterval(pinta, 1000);
  }
}

// rolou a página: o cabeçalho (transparente sobre o topo) ganha fundo, para o conteúdo não passar por baixo dele
{ const rolou = () => document.documentElement.classList.toggle('rx-rolou', scrollY > 8); addEventListener('scroll', rolou, { passive: true }); rolou(); }

// usados pelas telas de Arena, Pasta e Evento da prévia (enhance/estatico-areas.js)
export { liberado, ganhaXp, pegaPremio, premioLivre, marcaNivel, faixaPremio, le, grava, abreConta, abreDeposito, desenhaLogado, toast, brl, brlC, escH, MASC };
