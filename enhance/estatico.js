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
   "Esqueci a senha" e a máscara do CPF). Esta página não tem API: nada é enviado. Ao enviar,
   o modal avisa que é uma prévia e aponta para o rasgou.com. */
const OLHO = '<svg fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0"/></svg>';
const XIS = '<svg fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const AVISO = 'Esta é uma prévia do visual: aqui não dá para entrar nem criar conta. Para jogar de verdade, use o <a href="https://rasgou.com/" target="_blank" rel="noopener">rasgou.com</a>.';

function formulario(cadastro) {
  const senha = `<label class="me-field"><span>Senha</span><span class="am-pass"><input class="me-in" name="password" type="password" autocomplete="${cadastro ? 'new-password' : 'current-password'}" required minlength="6" placeholder="${cadastro ? 'Mínimo de 6 caracteres' : 'Sua senha'}"><button type="button" aria-label="Mostrar senha">${OLHO}</button></span></label>`;
  return `<form novalidate>
    ${cadastro ? '<label class="me-field"><span>Nome</span><input class="me-in" name="name" autocomplete="name" required minlength="2" placeholder="Como quer ser chamado"></label>' : ''}
    <label class="me-field"><span>E-mail</span><input class="me-in" name="email" type="email" autocomplete="email" required placeholder="voce@exemplo.com"></label>
    ${senha}
    ${cadastro ? '<label class="me-field"><span>CPF <small>opcional por enquanto</small></span><input class="me-in" name="cpf" inputmode="numeric" placeholder="000.000.000-00"></label>' : ''}
    <p class="me-err" role="alert" hidden></p>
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

// Enviar (login, cadastro ou "Esqueci a senha") só mostra o aviso: nenhum dado sai desta página.
document.addEventListener('submit', e => {
  const box = e.target.closest?.('dialog.modal .modal-box.am');
  if (!box) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const form = e.target;
  const invalido = [...form.querySelectorAll('input')].find(i => !i.checkValidity());
  if (invalido) { invalido.reportValidity(); return; }
  const esq = form.classList.contains('rx-esq-form');
  const msg = esq ? box.querySelector('.rx-esq-msg') : form.querySelector('.me-err');
  if (!msg) return;
  msg.hidden = false; msg.classList.add('rx-erro'); msg.innerHTML = AVISO;
}, true);

// fecha ao tocar fora da caixa
document.addEventListener('click', e => {
  if (e.target.matches?.('dialog.modal') && e.target.querySelector('.modal-box.am')) e.target.close();
});

for (const b of document.querySelectorAll('button')) {
  const t = b.textContent.trim().toLowerCase();
  if (t === 'entrar') b.addEventListener('click', () => abreConta('entrar'));
  else if (t === 'criar conta' || t === 'criar conta grátis') b.addEventListener('click', () => abreConta('cadastro'));
}
