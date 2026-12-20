// Rasgou · abertura de vários pacotes de uma vez (propostas/carta/abertura.html?compra=1 com 2+ cartas)
// Quem compra 2x, 3x, 5x ou 10x vê os pacotes lado a lado, flutuando. Um gesto só (arrastar por cima
// deles) ou o botão rasga todos. As cartas caem de costas: toque numa para virar, ou "Virar todas".
// No fim: vender todas, guardar todas ou decidir depois no Inventário.
// As cartas já estão no Inventário da conta de teste (enhance/estatico.js grava antes de vir para cá).
// Com 1 carta nada muda: segue a abertura de sempre (propostas/vfx/opening.js).

import { aura, tiraAura, segurar, nivelDe, contaValor, festa, silencio, clareia } from './suspense.js';
import { createSound, audioCtx } from '../propostas/vfx/sound.js';
import { pref } from '../propostas/vfx/prefs.js';

const lista = (() => {
  if (!new URLSearchParams(location.search).has('compra')) return null;
  try { const j = JSON.parse(sessionStorage.getItem('rx-abrindo') || 'null'); return Array.isArray(j) && j.length > 1 ? j : null; } catch { return null; }
})();

if (lista) iniciar(lista);

function iniciar(itens) {
  const $ = id => document.getElementById(id);
  const raiz = document.documentElement;
  raiz.classList.add('rx-multi');
  const parado = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const espera = ms => new Promise(r => setTimeout(r, parado() ? 0 : ms));
  const brl = v => (v / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const N = itens.length;
  const FAIXA = { common: ['Comum', 0], uncommon: ['Incomum', 1], rare: ['Raro', 2], epic: ['Épico', 3], mythic: ['Mítico', 4], legendary: ['Lendário', 5] };

  const sec = document.createElement('section');
  sec.className = 'rx-mv'; sec.dataset.fase = 'pacotes';
  sec.setAttribute('aria-label', `Abertura de ${N} pacotes`);
  // colunas: no celular 2, 3 ou 5 por linha (10 pacotes = 2 linhas de 5); no computador até 5
  sec.style.setProperty('--cm', N <= 3 ? N : N === 4 ? 2 : N <= 6 ? 3 : 5);
  sec.style.setProperty('--cc', N === 2 || N === 4 ? 2 : 3);
  sec.style.setProperty('--cd', Math.min(N, 5));
  sec.innerHTML = `
    <p class="rx-mv-dica" aria-live="polite"><b>${N} pacotes</b><span>Arraste por cima deles para rasgar todos de uma vez</span></p>
    <div class="rx-mv-pacotes" style="--n:${N}">${itens.map((_, i) => `
      <div class="rx-mv-pac" style="--i:${i}" aria-hidden="true"><canvas class="c"></canvas><canvas class="s"></canvas><i class="picote"></i></div>`).join('')}
    </div>
    <div class="rx-mv-cartas" style="--n:${N}" hidden>${itens.map((it, i) => {
      const [rot, nv] = FAIXA[it.faixa] || ['', 0];
      return `<button type="button" class="rx-mv-carta" data-i="${i}" data-nv="${nv}" style="--i:${i}" aria-label="Carta ${i + 1} de ${N}, de costas. Toque para virar">
        <span class="costas"><canvas></canvas></span>
        <span class="frente"><span class="arte"><i class="q" aria-hidden="true">?</i>${it.imagem ? `<img alt="" decoding="async" src="${esc(it.imagem)}${it.imagem.includes('?') ? '&' : '?'}w=320">` : ''}</span>
          <span class="txt"><b>${esc(it.nome)}</b><em>${brl(it.valor)}</em>${rot ? `<small>${rot}</small>` : ''}</span></span>
      </button>`; }).join('')}
    </div>
    <div class="rx-mv-acoes">
      <button type="button" class="torn wide rx-mv-rasgar">Rasgar os ${N} pacotes</button>
      <button type="button" class="torn wide rx-mv-todas" hidden>Virar todas</button>
      <div class="rx-mv-fim" hidden>
        <p class="rx-mv-total"></p>
        <div class="rx-mv-bts">
          <button type="button" class="torn wide rx-mv-vender"></button>
          <button type="button" class="torn alt wide rx-mv-guardar">Guardar todas</button>
          <a class="torn alt wide rx-mv-depois" href="#">Decidir no Inventário</a>
        </div>
      </div>
      <div class="rx-mv-pronto" hidden>
        <p class="rx-mv-nota"></p>
        <div class="rx-mv-bts">
          <a class="torn wide rx-mv-inv" href="#">Ver meu Inventário</a>
          <a class="torn alt wide rx-mv-volta" href="#">Voltar ao pacote</a>
        </div>
      </div>
    </div>`;
  document.querySelector('main').after(sec);
  const q = s => sec.querySelector(s);
  const dica = q('.rx-mv-dica'), btRasgar = q('.rx-mv-rasgar'), btTodas = q('.rx-mv-todas');
  const pacs = [...sec.querySelectorAll('.rx-mv-pac')], cartas = [...sec.querySelectorAll('.rx-mv-carta')];
  const fala = (a, b) => { dica.innerHTML = `<b>${a}</b><span>${b}</span>`; };

  // endereços de volta: os mesmos da abertura de sempre
  const voltaHref = () => $('back2')?.getAttribute('href') || 'pacote.html';
  const invHref = () => voltaHref().replace(/[^/?]*(\?.*)?$/, 'pasta.html');

  // copia a arte do pacote e o verso da carta que a abertura de sempre já desenhou
  const copia = (de, para, pos) => {
    if (!de?.width) return; para.width = de.width; para.height = de.height; para.getContext('2d').drawImage(de, 0, 0);
    // o canvas do pacote é maior que o pacote (sobra para a tira voar): mesma posição, em %
    if (pos) { const cs = getComputedStyle(de); for (const k of ['left', 'top', 'width', 'height']) para.style[k] = de.style[k] || cs[k]; }
  };
  const pronto = () => new Promise(r => { const t = () => (document.body.classList.contains('loading') ? setTimeout(t, 60) : r()); t(); });
  pronto().then(() => {
    for (const p of pacs) { copia($('body'), p.querySelector('.c'), 1); copia($('strip'), p.querySelector('.s'), 1); }
    for (const c of cartas) copia($('cBack'), c.querySelector('.costas canvas'));
    sec.classList.add('ok');
    // XP da compra (enhance/estatico.js guardou quanto foi pago)
    try {
      const xp = Number(sessionStorage.getItem('rx-xp')) || 0;
      if (xp > 0) {
        sessionStorage.removeItem('rx-xp');
        const t = document.createElement('span'); t.className = 'rx-mv-xp'; t.setAttribute('aria-hidden', 'true');
        t.textContent = `+${xp.toLocaleString('pt-BR')} XP`; dica.append(t); setTimeout(() => t.remove(), 2400);
      }
    } catch {}
  });

  const sfx = createSound(() => pref('som', true));
  /* ---------- 1. rasgar todos: um arrasto que atravesse os pacotes, ou o botão */
  let rasgado = false;
  const area = q('.rx-mv-pacotes');
  let ini = null;
  // iPhone/Android: arrastar não libera o som, só um toque. Com o som ligado e o áudio travado,
  // primeiro toca nos pacotes para "pegar" (pulinho com som); depois arrasta para rasgar.
  let pegar = false;
  try { pegar = pref('som', true) && audioCtx().state !== 'running'; } catch {}
  const DICA = `<b>${N} pacotes</b><span>Arraste por cima deles para rasgar todos de uma vez</span>`;
  if (pegar) fala(`${N} pacotes`, 'Toque nos pacotes para pegar');
  const pula = (kf, ms) => { if (!parado()) pacs.forEach((p, i) => p.animate(kf, { duration: ms, delay: i * 50, easing: 'steps(6, end)' })); };
  area.addEventListener('pointerdown', e => { if (!rasgado) { sfx.unlock(); ini = { x: e.clientX, y: e.clientY, max: 0, mexeu: false }; area.setPointerCapture?.(e.pointerId); } });
  area.addEventListener('pointerup', e => {
    if (!pegar || !ini || rasgado) return;
    if (!ini.mexeu) { pegar = false; sfx.unlock(); sfx.whoosh(); dica.innerHTML = DICA; pula([{ translate: '0 0' }, { translate: '0 -18px' }, { translate: '0 0' }], 360); }
    else { fala(`${N} pacotes`, 'Toque nos pacotes para pegar'); pula([{ translate: '0 0' }, { translate: '-5px 0' }, { translate: '5px 0' }, { translate: '0 0' }], 240); }
  });
  area.addEventListener('pointermove', e => {
    if (!ini || rasgado) return;
    if (Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 8) ini.mexeu = true;
    if (pegar) return;
    const dx = Math.abs(e.clientX - ini.x);
    // o picote dos pacotes por onde o dedo passa já acende
    for (const p of pacs) {
      const r = p.getBoundingClientRect();
      if (e.clientX > r.left && e.clientX < r.right && !p.classList.contains('tocado')) { p.classList.add('tocado'); sfx.grain(dx / 200); }
    }
    if (dx > Math.min(120, area.clientWidth * .35)) { ini = null; rasgaTodos(); }
  });
  const solta = () => { ini = null; if (!rasgado) for (const p of pacs) p.classList.remove('tocado'); };
  area.addEventListener('pointerup', solta); area.addEventListener('pointercancel', solta);
  btRasgar.onclick = () => { pegar = false; sfx.unlock(); rasgaTodos(); };

  async function rasgaTodos() {
    if (rasgado) return; rasgado = true;
    btRasgar.hidden = true; sec.dataset.fase = 'rasgando';
    fala('Rasgando…', `${N} pacotes`);
    // cada pacote perde a tira de cima, um logo depois do outro
    sfx.tear();
    pacs.forEach((p, i) => setTimeout(() => { p.classList.add('aberto'); if (i) sfx.grain(.4 + i / N * .6); }, parado() ? 0 : i * 90));
    await espera(N * 90 + 520);
    sec.dataset.fase = 'cartas';
    q('.rx-mv-cartas').hidden = false; btTodas.hidden = false;
    fala('Suas cartas', 'Segure uma carta para virar, ou vire todas');
    // cada carta de costas já mostra a aura da raridade e espera ser segurada
    for (const c of cartas) {
      const nv = +c.dataset.nv, costas = c.querySelector('.costas');
      aura(costas, nv);
      c._segura = segurar(c, { nv, treme: costas, auraHost: costas, barraEm: costas, podeSom: () => pref('som', true),
        texto: 'Segure', aoTerminar: () => vira(c) });
    }
    btTodas.focus({ preventScroll: true });
  }

  /* ---------- 2. virar: segurando a que quiser, ou todas (da mais fraca para a mais forte) */
  let abertas = 0;
  async function vira(c) {
    if (c.classList.contains('aberta') || c.classList.contains('virando')) return;
    const nv = +c.dataset.nv, it = itens[c.dataset.i];
    c.classList.add('foco');
    await silencio(nv);                                    // Mítico e Lendário: um instante de silêncio
    sfx.flip();
    c.classList.add('virando');
    await espera(130);
    // primeiro só a borda na cor da raridade, depois a carta
    tiraAura(c.querySelector('.costas'));
    c.classList.add('aberta', 'borda'); c.classList.remove('virando');
    const em = c.querySelector('.txt em'); em.textContent = brl(0);
    await espera(260 + nv * 90);
    c.classList.remove('borda');
    clareia();
    if (nv >= 1) sfx.reveal(Math.min(4, nv - 1));
    festa(c, nv, { sacode: sec });
    await contaValor(em, it.valor, nv);
    c.classList.remove('foco');
    c.setAttribute('aria-label', `${it.nome}, ${brl(it.valor)}`);
    if (++abertas === N) fim();
  }
  btTodas.onclick = async () => {
    btTodas.disabled = true;
    const resta = cartas.filter(c => !c.classList.contains('aberta') && !c._segura?.feito)
      .sort((a, b) => (+a.dataset.nv - +b.dataset.nv) || (itens[a.dataset.i].valor - itens[b.dataset.i].valor));
    for (const [i, c] of resta.entries()) {
      c.scrollIntoView({ block: 'nearest', behavior: parado() ? 'auto' : 'smooth' });
      await c._segura.auto(.45 + .25 * (i / Math.max(1, resta.length - 1)));   // vai ficando mais lento até a melhor
    }
  };

  /* ---------- 3. fim: vender todas, guardar todas ou decidir depois */
  const total = itens.reduce((s, it) => s + (Number(it.valor) || 0), 0);
  const melhor = itens.reduce((a, b) => (b.valor > a.valor ? b : a));
  function fim() {
    sec.dataset.fase = 'fim'; btTodas.hidden = true;
    fala('Todas viradas!', `A melhor: ${esc(melhor.nome)}`);
    q('.rx-mv-total').innerHTML = `<span>${N} cartas valem</span><b>${brl(total)}</b>`;
    q('.rx-mv-vender').textContent = `Vender todas por ${brl(total)}`;
    q('.rx-mv-depois').href = invHref();
    q('.rx-mv-fim').hidden = false;
    q('.rx-mv-vender').focus({ preventScroll: true });
  }
  function decide(decisao) {
    try {
      const conta = JSON.parse(localStorage.getItem('rx-conta-teste') || 'null');
      for (const it of itens) {
        const x = conta?.pasta?.find(c => c.id === it.id);
        if (!x || (x.decision !== 'pending' && x.decision !== 'kept')) continue;
        x.decision = decisao;
        if (decisao === 'sold') { x.soldAmountMinor = x.quote?.amountMinor ?? it.valor; conta.saldo = (conta.saldo || 0) + x.soldAmountMinor; }
      }
      if (conta) localStorage.setItem('rx-conta-teste', JSON.stringify(conta));
    } catch {}
    try {
      sessionStorage.removeItem('rx-abrindo');
      decisao === 'sold' ? sessionStorage.removeItem('rx-tirou') : sessionStorage.setItem('rx-tirou', JSON.stringify(itens.map(it => it.nome)));
    } catch {}
    q('.rx-mv-fim').hidden = true;
    q('.rx-mv-nota').textContent = decisao === 'sold' ? `Vendidas por ${brl(total)}. O valor entrou no seu saldo.` : `${N} cartas guardadas no seu Inventário.`;
    q('.rx-mv-inv').href = invHref(); q('.rx-mv-volta').href = voltaHref();
    q('.rx-mv-pronto').hidden = false;
    sec.classList.toggle('vendidas', decisao === 'sold');
    q('.rx-mv-inv').focus({ preventScroll: true });
  }
  q('.rx-mv-vender').onclick = () => decide('sold');
  q('.rx-mv-guardar').onclick = () => decide('kept');
  q('.rx-mv-depois').addEventListener('click', () => { try { sessionStorage.removeItem('rx-abrindo'); } catch {} });
}
