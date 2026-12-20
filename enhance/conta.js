// Rasgou · modal de conta: "Esqueci a senha" (estilo em enhance/conta.css).
// - Na aba Entrar aparece o link "Esqueci a senha" embaixo do botão.
// - Ele troca o conteúdo do modal por "Recuperar senha": campo de e-mail (já preenchido com o
//   que a pessoa digitou no login) e "Enviar link".
// - O envio faz POST em ROTA com { email }. A resposta é sempre a mesma, exista ou não a conta,
//   para não revelar quais e-mails estão cadastrados.
// ATENÇÃO: o build atual do site só tem /v1/auth/login e /v1/auth/register. A rota abaixo
// precisa existir no back-end; até lá o envio mostra "Não conseguimos enviar agora".
// No computador (900 px ou mais) o modal fica na horizontal: à esquerda um painel com o pacote
// de presente e o que a pessoa ganha; à direita o formulário (estilo em conta.css).
import { KV } from './packs.js';

const ROTA = '/v1/auth/forgot-password';
const app = document.querySelector('#app');
const MASCOTE = new URL('../nyzor/mascote/rasguinho.svg', import.meta.url).href;

// painel da esquerda (só no computador): pacote mais barato do catálogo, Rasguinho e 3 vantagens
function arte() {
  const a = document.createElement('aside');
  a.className = 'rx-am-arte';
  a.innerHTML = `
    <div class="rx-am-cena" aria-hidden="true">
      <i class="rx-am-brilho b1"></i><i class="rx-am-brilho b2"></i><i class="rx-am-brilho b3"></i>
      <img class="rx-am-pacote" alt="" hidden>
      <img class="rx-am-mascote" src="${MASCOTE}" alt="">
    </div>
    <p class="rx-am-selo"><span class="cad">Presente de boas-vindas</span><span class="ent">Bom te ver de novo</span></p>
    <p class="rx-am-t"><span class="cad">Seu primeiro pacote é por nossa conta</span><span class="ent">Seus pacotes estão te esperando</span></p>
    <ul class="rx-am-lista">
      <li>1 carta física em cada pacote</li>
      <li>Chances de cada raridade antes de abrir</li>
      <li>Sorteio verificável, com entrega em casa</li>
    </ul>`;
  KV.ready.then(k => {
    const o = k?.order?.[0]; if (!o?.url) return;
    const img = a.querySelector('.rx-am-pacote'); img.src = o.url; img.hidden = false;
  }).catch(() => {});
  return a;
}

const OK = 'Pronto! Se existir uma conta com esse e-mail, o link para criar uma senha nova chega em alguns minutos. Confira também a caixa de spam.';
const ERRO = 'Não conseguimos enviar agora. Tente de novo em alguns minutos.';

function monta(box) {
  if (box.rxConta) return box.rxConta;
  const link = document.createElement('button');
  link.type = 'button'; link.className = 'rx-esqueci-link'; link.textContent = 'Esqueci a senha';

  const painel = document.createElement('div');
  painel.className = 'rx-esqueci';
  painel.innerHTML = `
    <p class="rx-esq-txt">Digite o e-mail da sua conta. Se ele estiver cadastrado, enviamos um link para você criar uma senha nova.</p>
    <p class="rx-esq-msg" role="status" aria-live="polite"></p>
    <form class="rx-esq-form" novalidate>
      <label class="me-field"><span>E-mail</span>
        <input class="me-in" name="email" type="email" autocomplete="email" required placeholder="voce@exemplo.com"></label>
      <button class="me-btn gold lg block" type="submit">Enviar link</button>
    </form>
    <button type="button" class="rx-esqueci-voltar">← Voltar para entrar</button>`;
  const form = painel.querySelector('form'), input = form.querySelector('input'), enviar = form.querySelector('button');
  const msg = painel.querySelector('.rx-esq-msg');

  const reset = () => {
    box.classList.remove('rx-esq-on'); painel.classList.remove('rx-esq-ok');
    msg.textContent = ''; msg.classList.remove('rx-erro');
  };
  link.addEventListener('click', () => {
    reset();
    input.value = box.querySelector('form:not(.rx-esq-form) input[type=email]')?.value || '';
    box.classList.add('rx-esq-on');
    input.focus();
  });
  painel.querySelector('.rx-esqueci-voltar').addEventListener('click', () => {
    reset();
    box.querySelector('form:not(.rx-esq-form) input[type=email]')?.focus();
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!input.checkValidity()) { input.reportValidity(); return; }
    enviar.disabled = true; enviar.textContent = 'Enviando';
    msg.textContent = ''; msg.classList.remove('rx-erro');
    try {
      const r = await fetch(ROTA, {
        method: 'POST', credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: input.value.trim() }),
      });
      if (!r.ok) throw new Error(String(r.status));
      painel.classList.add('rx-esq-ok');
      msg.textContent = OK;
    } catch {
      msg.classList.add('rx-erro');
      msg.textContent = ERRO;
    } finally {
      enviar.disabled = false; enviar.textContent = 'Enviar link';
    }
  });
  box.closest('dialog')?.addEventListener('close', reset);
  return (box.rxConta = { link, painel, lado: arte() });
}

// o site pode recriar o conteúdo do modal (troca de aba): recoloca o link logo depois do
// formulário de login e o painel no fim da caixa
function place() {
  for (const box of document.querySelectorAll('dialog .modal-box.am')) {
    const { link, painel, lado } = monta(box);
    if (box.firstElementChild !== lado) box.prepend(lado);
    const form = box.querySelector(':scope > form:not(.rx-esq-form)');
    if (form && form.nextElementSibling !== link) form.after(link);
    if (painel.parentElement !== box) box.append(painel);
  }
}

if (app) {
  let frame = 0;
  new MutationObserver(() => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; place(); }); })
    .observe(document.body, { childList: true, subtree: true });
  place();
}

/* ---------- CPF com máscara: 000.000.000-00 ----------
   O campo do build aceita qualquer texto. Aqui ele aceita só números (no máximo 11) e coloca
   os pontos e o traço enquanto a pessoa digita ou cola. No envio do cadastro vão só os 11
   números, como o servidor já recebia quando a pessoa digitava sem pontuação. */
const soNumeros = v => String(v || '').replace(/\D/g, '').slice(0, 11);
const mascaraCpf = d => d.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');

document.addEventListener('input', e => {
  const el = e.target;
  if (!el.matches?.('.modal-box.am input[name=cpf]')) return;
  const antes = el.value;
  const pos = el.selectionStart ?? antes.length;
  const digitosAntes = soNumeros(antes.slice(0, pos)).length;   // quantos números ficam antes do cursor
  const novo = mascaraCpf(soNumeros(antes));
  if (novo === antes) return;
  el.value = novo;
  let p = 0, n = 0;
  while (p < novo.length && n < digitosAntes) { if (/\d/.test(novo[p])) n++; p++; }
  el.setSelectionRange(p, p);
}, true);

function preparaCpf() {
  for (const el of document.querySelectorAll('.modal-box.am input[name=cpf]:not([data-rx-cpf])')) {
    el.dataset.rxCpf = '';
    el.maxLength = 14;
    el.autocomplete = 'off';
    if (el.value) el.value = mascaraCpf(soNumeros(el.value));
  }
}
if (app) {
  new MutationObserver(preparaCpf).observe(document.body, { childList: true, subtree: true });
  preparaCpf();
}

const fetchCpf = window.fetch;
window.fetch = function (input, init) {
  const url = typeof input === 'string' ? input : input?.url;
  if (init && typeof init.body === 'string' && /\/v1\/auth\/register(\?|$)/.test(url || '')) {
    try {
      const corpo = JSON.parse(init.body);
      if (typeof corpo?.cpf === 'string') init = { ...init, body: JSON.stringify({ ...corpo, cpf: soNumeros(corpo.cpf) }) };
    } catch {}
  }
  return fetchCpf.apply(this, [input, init]);
};

// Teclado do celular (estilo em celular.css): o teclado cobre o fundo da tela sem encolher a
// página, então a folha de Entrar / Criar conta / Depositar ficava atrás dele. Aqui a área que
// sobra visível (visualViewport) vira --rx-vv-top / --rx-vv-h, e o campo em que a pessoa tocou
// rola para dentro da folha quando o teclado termina de subir.
const vv = window.visualViewport;
if (vv) {
  const raiz = document.documentElement;
  let quadro = 0;
  const mede = () => {
    quadro = 0;
    raiz.style.setProperty('--rx-vv-top', `${Math.max(0, vv.offsetTop)}px`);
    raiz.style.setProperty('--rx-vv-h', `${vv.height}px`);
  };
  const agenda = () => { if (!quadro) quadro = requestAnimationFrame(mede); };
  vv.addEventListener('resize', agenda);
  vv.addEventListener('scroll', agenda);
  mede();
  const mostraCampo = campo => {
    const box = campo.closest('.modal-box'); if (!box) return;
    const c = campo.getBoundingClientRect(), b = box.getBoundingClientRect(), folga = 16;
    if (c.bottom > b.bottom - folga) box.scrollTop += c.bottom - b.bottom + folga;
    else if (c.top < b.top + folga) box.scrollTop -= b.top + folga - c.top;
  };
  document.addEventListener('focusin', e => {
    const campo = e.target.closest?.('dialog.modal[open] :is(input, select, textarea)');
    if (!campo || innerWidth >= 640) return;
    // o teclado leva uns 300 ms para subir; confere de novo quando a área visível muda
    setTimeout(() => mostraCampo(campo), 350);
    vv.addEventListener('resize', () => setTimeout(() => mostraCampo(campo), 60), { once: true });
  });
}
