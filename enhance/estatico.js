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
}

function sai() {
  grava(null);
  document.querySelector('.rx-teste-menu')?.remove();
  if (acoes) { acoes.innerHTML = acoesOriginal; ligaBotoes(acoes); }
  document.documentElement.classList.remove('rx-logado');
  toast('Você saiu da conta de teste.');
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
    <p class="dm-local">Cai na hora · conta de teste, nenhum pagamento é feito</p>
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
  ok.onclick = () => {
    const conta = le(); if (!conta) return;
    conta.saldo += valor * 100; grava(conta);
    dlg.close(); desenhaLogado();
    toast(`Depósito de teste: R$ ${valor.toLocaleString('pt-BR')} no saldo.`);
  };
  mostra();
  dlg.showModal();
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
    return `<a href="https://rasgou.com/packs/${escH(o.id)}" class="ps-item" style="--fc: #9845FF; --fc2: #5B2BD6; --n: ${n};" aria-label="Pacote ${escH(o.name)}, ${brl(preco(o))}">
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

ligaBotoes(document);
desenhaLogado();
