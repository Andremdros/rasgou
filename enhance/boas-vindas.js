// Rasgou · tela de boas-vindas depois do cadastro, com o pacote grátis.
// Quando o cadastro dá certo (POST /v1/auth/register com resposta ok), espera o modal de conta
// fechar e abre esta tela: "Conta criada", "Bem-vindo, <nome>!", o pacote grátis com a arte dele,
// "Abrir grátis" e "Abrir depois".
// O pacote grátis vem de GET /v1/me/grants (o mesmo que a página do pacote usa para mostrar
// "Abrir grátis"). Sem nenhum grant, a tela não promete pacote: só dá as boas-vindas e leva aos pacotes.
// "Abrir grátis" leva à página do pacote e destaca o botão "Abrir grátis" de lá; abrir o pacote
// continua sendo um toque da pessoa (o grant só é gasto pelo próprio site).
// Celular: sobe de baixo, como o modal de entrar. Computador: no centro.
import { KV } from './packs.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const brl = m => (m / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\s/g, ' ');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const primeiroNome = n => {
  const p = String(n || '').trim().split(/\s+/)[0] || '';
  return p.length > 14 ? p.slice(0, 13) + '…' : p;
};
const MASCOTE = new URL('../nyzor/mascote/rasguinho.svg', import.meta.url).href;

// navega dentro do site (sem recarregar), como os links do próprio site
const ir = href => { history.pushState(null, '', href); dispatchEvent(new PopStateEvent('popstate')); };
// prévia estática (GitHub Pages): não há API de presentes. Lá o presente é o pacote mais barato e
// "Abrir agora" leva à abertura guiada dele (pacote.html?id=<id>&presente=1).
const ESTATICO = document.documentElement.dataset.pagina === 'estatico';

async function pacoteGratis() {
  let grant = null;
  try { const r = await fetch('/v1/me/grants', { credentials: 'same-origin' }); if (r.ok) grant = (await r.json())?.items?.[0] || null; } catch {}
  if (!grant?.offerId && ESTATICO) grant = { offerId: (await KV.ready.catch(() => null))?.order?.[0]?.id };
  if (!grant?.offerId) return null;
  let offer = null;
  try { const r = await fetch('/v1/offers'); if (r.ok) offer = (await r.json())?.items?.find(o => o.id === grant.offerId) || null; } catch {}
  const k = await KV.ready.catch(() => null);
  const kv = k?.byId?.get(grant.offerId) || null;
  return {
    id: grant.offerId,
    name: offer?.name || kv?.name || 'Pacote',
    price: offer?.priceMinor ?? null,
    max: offer?.maxMinor ?? null,
    url: kv?.url || null,
    fc: kv?.fc || '#0A3FD0',
  };
}

function monta(nome, pk) {
  const dlg = document.createElement('dialog');
  dlg.className = 'rx-bv';
  dlg.setAttribute('aria-labelledby', 'rx-bv-t');
  dlg.setAttribute('aria-describedby', 'rx-bv-d');
  if (pk) dlg.style.setProperty('--fc', pk.fc);
  const titulo = nome ? `Bem-vindo,<br><span>${esc(nome)}!</span>` : 'Bem-vindo<br><span>ao Rasgou!</span>';
  dlg.innerHTML = `
    <div class="rx-bv-box">
      <button type="button" class="rx-bv-x" aria-label="Fechar"></button>
      <div class="rx-bv-cena" aria-hidden="true">
        <i class="rx-bv-brilho b1"></i><i class="rx-bv-brilho b2"></i><i class="rx-bv-brilho b3"></i><i class="rx-bv-brilho b4"></i>
        ${pk?.url ? `<img class="rx-bv-pacote" src="${esc(pk.url)}" alt="">` : ''}
        <img class="rx-bv-mascote" src="${MASCOTE}" alt="">
      </div>
      <p class="rx-bv-tag">Conta criada</p>
      <h2 id="rx-bv-t" class="rx-bv-t">${titulo}</h2>
      ${pk ? `
        <p id="rx-bv-d" class="rx-bv-d">Seu primeiro pacote é por nossa conta: um <b>${esc(pk.name)}</b> com 1 carta física. Vamos abrir juntos?</p>
        ${ESTATICO ? `<ol class="rx-bv-passos"><li><span><b>Rasgue</b> o pacote</span></li><li><span><b>Vire</b> a carta</span></li><li><span><b>Escolha</b>: vender, guardar ou pedir envio</span></li></ol>` : ''}
        <div class="rx-bv-cupom">
          <span class="rx-bv-cupom-n"><small>Presente</small><b>1 pacote ${esc(pk.name)}</b></span>
          <span class="rx-bv-cupom-v">${pk.price != null ? `<s>${brl(pk.price)}</s>` : ''}<b>Grátis</b></span>
          ${pk.max != null ? `<span class="rx-bv-cupom-max">Cartas de até <b>${brl(pk.max)}</b></span>` : ''}
        </div>
        <button type="button" class="rx-bv-abrir">${ESTATICO ? 'Abrir agora' : 'Abrir grátis'}</button>
        <button type="button" class="rx-bv-depois">Abrir depois</button>`
      : `
        <p id="rx-bv-d" class="rx-bv-d">Sua conta está pronta. Escolha um pacote, veja as chances e rasgue na tela.</p>
        <button type="button" class="rx-bv-abrir">Ver pacotes</button>
        <button type="button" class="rx-bv-depois">Agora não</button>`}
    </div>`;

  const fecha = () => dlg.close();
  dlg.querySelector('.rx-bv-x').addEventListener('click', fecha);
  dlg.querySelector('.rx-bv-depois').addEventListener('click', fecha);
  dlg.addEventListener('click', e => { if (e.target === dlg) fecha(); });   // toque fora da caixa
  dlg.addEventListener('close', () => setTimeout(() => dlg.remove(), 0));
  dlg.querySelector('.rx-bv-abrir').addEventListener('click', () => {
    fecha();
    // prévia: a página do pacote abre o presente sozinha (?presente=1) e a abertura vem guiada
    if (ESTATICO) { location.href = pk ? `pacote.html?id=${encodeURIComponent(pk.id)}&presente=1` : 'pacote.html'; return; }
    if (!pk) { ir('/packs'); return; }
    ir(`/packs/${pk.id}`);
    destacaAbrirGratis();
  });
  return dlg;
}

// Na página do pacote, rola até o "Abrir grátis" do site, foca e marca com um contorno.
function destacaAbrirGratis() {
  let n = 0;
  const tenta = () => {
    const b = [...document.querySelectorAll('.pd-buy button')].find(x => /abrir gr[aá]tis/i.test(x.textContent));
    if (!b) { if (++n < 40) setTimeout(tenta, 150); return; }
    b.scrollIntoView({ block: 'center', behavior: reduce.matches ? 'auto' : 'smooth' });
    b.focus({ preventScroll: true });
    b.classList.add('rx-bv-alvo');
    setTimeout(() => b.classList.remove('rx-bv-alvo'), 2400);
  };
  setTimeout(tenta, 200);
}

// o aviso pequeno do site ("Conta criada. Seu primeiro pacote te espera.") fica repetido: some
function tiraAviso() {
  const some = () => { for (const t of document.querySelectorAll('.toasts .toast')) if (/conta criada/i.test(t.textContent)) t.style.display = 'none'; };
  some();
  const mo = new MutationObserver(some);
  mo.observe(document.body, { childList: true, subtree: true });
  setTimeout(() => mo.disconnect(), 6000);
}

let aberta = false;
async function mostra(nome) {
  if (aberta) return; aberta = true;
  tiraAviso();
  const pk = await pacoteGratis();
  // espera o modal de entrar/criar conta fechar (o site fecha ao receber /v1/me)
  const t0 = performance.now();
  while (document.querySelector('dialog.modal[open] .modal-box.am') && performance.now() - t0 < 4000) await new Promise(r => setTimeout(r, 80));
  const dlg = monta(primeiroNome(nome), pk);
  document.body.append(dlg);
  dlg.addEventListener('close', () => { aberta = false; });
  dlg.showModal();
  dlg.querySelector('.rx-bv-abrir').focus();
}

// cadastro: olha a resposta do POST /v1/auth/register sem mudar nada nela
const fetch0 = window.fetch;
window.fetch = async function (input, init) {
  const res = await fetch0.apply(this, arguments);
  try {
    const url = typeof input === 'string' ? input : input?.url || '';
    const metodo = (init?.method || input?.method || 'GET').toUpperCase();
    if (metodo === 'POST' && /\/v1\/auth\/register(\?|$)/.test(new URL(url, location.href).pathname) && res.ok) {
      let nome = '';
      try { nome = JSON.parse(init?.body || '{}').name || ''; } catch {}
      setTimeout(() => mostra(nome), 0);
    }
  } catch {}
  return res;
};

// para ver a tela sem criar conta (só na máquina local): rxBoasVindas('Nome')
if (ESTATICO || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.rxBoasVindas = nome => mostra(nome);
