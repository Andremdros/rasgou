// ---------------------------------------------------------------------------
// Versão METAL HOLOGRÁFICO: nomes novos dos pacotes, selo de nível e nomes das raridades.
// - O site (API) continua com os nomes antigos; aqui só muda o que aparece na tela.
//   A busca por nome do packs.js já reconhece os dois (HOLO_NAMES).
// - Cada nível agrupa 3 pacotes pela ordem de preço. O nível só muda as chances de cada
//   raridade: nenhuma raridade é garantida.
// ---------------------------------------------------------------------------
import { HOLO_NAMES, HOLO_TIERS } from './packs.js';

const app = document.querySelector('#app');
const OLD = Object.keys(HOLO_NAMES).sort((a, b) => b.length - a.length);       // "Último Lacre" antes de "Lacre"
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const RE = new RegExp(`(?<![\\p{L}\\p{N}])(${OLD.flatMap(n => [n, n.toUpperCase()]).map(esc).join('|')})(?![\\p{L}\\p{N}])`, 'gu');
const fresh = old => { const k = OLD.find(n => n === old || n.toUpperCase() === old); const n = HOLO_NAMES[k].n; return old === old.toUpperCase() && old !== k ? n.toUpperCase() : n; };
const swap = s => s.replace(RE, fresh);
const tierOfNew = name => { const e = Object.values(HOLO_NAMES).find(h => h.n.toLowerCase() === String(name).trim().toLowerCase()); return e && HOLO_TIERS[e.t]; };
const RARITY = { 'r-common': 'Comum', 'r-uncommon': 'Incomum', 'r-epic': 'Raro', 'r-mythic': 'Épico', 'r-legendary': 'Lendário' };

// "Pasta" vira "Inventário" (aba, página e frases do site; o endereço continua /pasta).
// As frases com artigo mudam junto, para o gênero bater ("na Pasta" → "no Inventário").
const PASTA = [
  ['Sua Pasta está vazia', 'Seu Inventário está vazio'], ['Pasta vazia', 'Inventário vazio'],
  ['na sua Pasta', 'no seu Inventário'], ['a sua Pasta', 'o seu Inventário'], ['sua Pasta', 'seu Inventário'],
  ['Na Pasta', 'No Inventário'], ['na Pasta', 'no Inventário'], ['da Pasta', 'do Inventário'], ['Consulte a Pasta', 'Consulte o Inventário'],
  ['à Pasta', 'ao Inventário'], ['pela Pasta', 'pelo Inventário'], ['Pasta', 'Inventário'], ['PASTA', 'INVENTÁRIO'],
].sort((a, b) => b[0].length - a[0].length);
const PASTA_RE = new RegExp(`(?<![\\p{L}])(${PASTA.map(([a]) => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}])`, 'gu');
const PASTA_MAP = Object.fromEntries(PASTA);
const pasta = t => t.replace(PASTA_RE, m => PASTA_MAP[m]).replace(/(\d) h(?![\p{L}])/gu, '$1\u00a0h');   // "12 h" não quebra no meio
function renamePasta(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement?.closest('script, style, textarea, input') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  for (let n; (n = w.nextNode());) if (n.data.includes('asta') || n.data.includes('ASTA') || / h(?![\p{L}])/u.test(n.data)) { const t = pasta(n.data); if (t !== n.data) n.data = t; }
  for (const el of root.querySelectorAll('[aria-label*="asta"], [title*="asta"]')) for (const a of ['aria-label', 'title']) { const v = el.getAttribute(a); if (v) { const t = pasta(v); if (t !== v) el.setAttribute(a, t); } }
  const t = pasta(document.title); if (t !== document.title) document.title = t;
}
function renameText(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement?.closest('script, style, textarea, input') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  for (let n; (n = w.nextNode());) { if (!RE.test(n.data)) continue; RE.lastIndex = 0; const t = swap(n.data); if (t !== n.data) n.data = t; }
  RE.lastIndex = 0;
  for (const el of root.querySelectorAll('[aria-label], [alt], [title]')) for (const a of ['aria-label', 'alt', 'title']) {
    const v = el.getAttribute(a); if (v && RE.test(v)) { RE.lastIndex = 0; el.setAttribute(a, swap(v)); } RE.lastIndex = 0; }
}
function tiers(root) {
  // cartões de pacote: selo "Nível Raro" embaixo do nome e a cor do nível no cartão
  for (const nm of root.querySelectorAll('.ps-item .ps-name, .pd-buy h1')) {
    const t = tierOfNew(nm.textContent); if (!t) continue;
    const label = `Nível ${t.nm}`;
    const host = nm.closest('.ps-item') || nm.closest('.pd-buy');
    if (nm.dataset.holoTier !== label) nm.dataset.holoTier = label;
    if (host && host.style.getPropertyValue('--tc') !== t.c) host.style.setProperty('--tc', t.c);
    if (nm.matches('.pd-buy h1')) { const r = host.querySelector('.pd-range'); if (r && r.dataset.holoTier !== label) r.dataset.holoTier = label; }
  }
  // nomes das raridades nas chances
  for (const odd of root.querySelectorAll('.pd-odd')) {
    const k = Object.keys(RARITY).find(c => odd.classList.contains(c));
    if (k && odd.dataset.holoRarity !== RARITY[k]) odd.dataset.holoRarity = RARITY[k];
  }
}
// nomes de raridade nas cartas (esteira, modal "Ver todas" e grade): o build chama epic de "Épico" e mythic de "Mítico";
// aqui seguem os nomes do painel: epic = Raro, mythic = Épico.
const RAR_WORDS = { 'Épico': 'Raro', 'Mítico': 'Épico', 'ÉPICO': 'RARO', 'MÍTICO': 'ÉPICO' };
const RAR_RE = /(?<![\p{L}])(Épico|Mítico|ÉPICO|MÍTICO)(?![\p{L}])/gu;
function rarityWords(root) {
  for (const box of root.querySelectorAll('.rx-all, .rx-reel, .pd-card, .pd-grid')) {
    const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      if (n.__holoRar === n.data) continue;                      // já trocado (não troca de novo "Épico" → "Raro")
      const t = n.data.replace(RAR_RE, m => RAR_WORDS[m]); if (t !== n.data) n.data = t; n.__holoRar = n.data;
    }
  }
}
// Painel do pacote: gráfico de rosca com as chances de cada raridade + lista ao lado.
// Lê os números dos blocos do site (.pd-odd), que ficam escondidos só para leitura.
const ORDER = ['r-common', 'r-uncommon', 'r-epic', 'r-mythic', 'r-legendary'];
const C = 2 * Math.PI * 42;                                   // circunferência do anel (r = 42)
const num = t => parseFloat(String(t || '').replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')) || 0;
function chart(root) {
  const buy = root.querySelector('.pd-buy'); if (!buy) return;
  const odds = ORDER.map(k => buy.querySelector(`.pd-odd.${k}`)).filter(Boolean); if (!odds.length) return;
  const anchor = buy.querySelector('.pd-odds'); if (!anchor) return;
  let box = buy.querySelector(':scope .hc');
  if (!box || box.nextElementSibling !== anchor) {
    box?.remove();
    box = document.createElement('div'); box.className = 'hc';
    box.innerHTML = `<div class="hc-head"><b>Chances de cada raridade</b><span>em 1 carta</span></div>
      <div class="hc-body"><div class="hc-ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="hc-track" cx="50" cy="50" r="42"/></svg>
      <div class="hc-mid"><b></b><span></span><small>mais provável</small></div></div><ul class="hc-list"></ul></div>`;
    anchor.before(box);
  }
  const svg = box.querySelector('svg'), list = box.querySelector('.hc-list');
  const data = odds.map(o => {
    const k = ORDER.find(c => o.classList.contains(c));
    return { k, name: RARITY[k], pct: num(o.querySelector('b')?.textContent), label: (o.querySelector('b')?.textContent || '').trim(),
      range: (o.querySelector('.pd-odd-range')?.firstChild?.textContent || o.querySelector('.pd-odd-range')?.textContent || '').trim(),
      color: getComputedStyle(o).getPropertyValue('--r').trim() || '#888' };
  });
  const sig = data.map(d => d.k + d.label + d.range + d.color).join('|');
  if (box.dataset.sig === sig) return; box.dataset.sig = sig;
  const total = data.reduce((a, d) => a + d.pct, 0) || 100;
  const top = data.reduce((a, d) => (d.pct > a.pct ? d : a), data[0]);
  // anel: um arco por raridade (vão pequeno entre eles; fatias minúsculas ganham um mínimo visível)
  const GAP = data.filter(d => d.pct > 0).length > 1 ? 1.6 : 0;
  let off = 0;
  data.forEach((d, i) => {
    let seg = svg.querySelector(`.hc-seg[data-k="${d.k}"]`);
    if (!seg) { seg = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); seg.setAttribute('class', 'hc-seg'); seg.dataset.k = d.k;
      for (const [a, v] of [['cx', 50], ['cy', 50], ['r', 42]]) seg.setAttribute(a, v); svg.append(seg); }
    const len = d.pct > 0 ? Math.max(C * d.pct / total - GAP, 1.2) : 0;
    seg.style.stroke = d.color; seg.style.strokeDasharray = `${len} ${C}`; seg.style.strokeDashoffset = `${-off}`;
    seg.classList.toggle('top', d === top); off += C * d.pct / total;
  });
  const mid = box.querySelector('.hc-mid'); mid.style.setProperty('--r', top.color);
  mid.querySelector('b').textContent = top.label; mid.querySelector('span').textContent = top.name;
  list.innerHTML = data.map(d => `<li class="${d === top ? 'top' : ''}" style="--r:${d.color}" data-k="${d.k}">
    <i></i><span class="hc-n">${d.name}${d === top ? '<em>mais provável</em>' : ''}</span><b>${d.label}</b>
    <small>${d.range.replace(/</g, '&lt;')}</small><span class="hc-bar"><span style="width:${Math.max(d.pct / total * 100, d.pct > 0 ? 1.5 : 0)}%"></span></span></li>`).join('');
}
list_hover: {
  document.addEventListener('pointerover', e => {
    const li = e.target.closest?.('.hc-list li'); const box = e.target.closest?.('.hc'); if (!box) return;
    box.querySelectorAll('.hc-seg').forEach(s => s.classList.toggle('dim', !!li && s.dataset.k !== li.dataset.k));
  });
}
// Quantidade (1x–10x) escondida atrás do botão "Abrir várias", no canto do bloco do nome.
function multi(root) {
  const buy = root.querySelector('.pd-buy'), qty = buy?.querySelector('.pd-qty'), range = buy?.querySelector('.pd-range');
  if (!qty || !range) return;
  let btn = buy.querySelector('.hm-btn');
  if (!btn || btn.parentElement !== range) {
    btn?.remove();
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'hm-btn';
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="11" height="14" rx="2.5"/><path d="M8 4.5h8.5A2.5 2.5 0 0 1 19 7v11"/></svg><span>Abrir várias</span><svg class="hm-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    range.append(btn);                                       // dentro do bloco do nome, no canto direito
  }
  const picked = qty.querySelector('button[aria-checked=true], button[aria-pressed=true], button.on');
  const first = qty.querySelector('button');
  // se a quantidade já não é 1x (ex.: voltou para a página), deixa aberto
  if (picked && picked !== first && !buy.classList.contains('hm-open')) buy.classList.add('hm-open');
  btn.setAttribute('aria-expanded', buy.classList.contains('hm-open'));
}
document.addEventListener('click', e => {
  const btn = e.target.closest?.('.pd-buy .hm-btn'); if (!btn) return;
  const buy = btn.closest('.pd-buy'), open = !buy.classList.contains('hm-open');
  buy.classList.toggle('hm-open', open); btn.setAttribute('aria-expanded', open);
  if (!open) {                                                // fechou: volta para 1x
    const first = buy.querySelector('.pd-qty button');
    if (first && first.getAttribute('aria-checked') !== 'true') first.click();
  }
});
// Início: texto, parágrafo e botões com a mesma largura do título (medida da linha mais larga do título)
function heroWidth() {
  const copy = document.querySelector('.hx-copy'), t = copy?.querySelector('.hx-title'); if (!t) return;
  if (innerWidth <= 760) { copy.style.removeProperty('--hx-w'); return; }
  const r = document.createRange(); r.selectNodeContents(t);
  const w = Math.ceil(r.getBoundingClientRect().width) + 'px';
  if (copy.style.getPropertyValue('--hx-w') !== w) copy.style.setProperty('--hx-w', w);
}
addEventListener('resize', () => heroWidth());
document.fonts?.ready.then(() => heroWidth());
let frame = 0;
const run = () => { frame = 0; document.documentElement.classList.toggle('hl-home', location.pathname === '/' || location.pathname === '/index.html'); renameText(document.body); renamePasta(document.body); tiers(document.body); rarityWords(document.body); chart(document.body); multi(document.body); heroWidth(); if (RE.test(document.title)) { RE.lastIndex = 0; document.title = swap(document.title); } RE.lastIndex = 0; };
const queue = () => { if (!frame) frame = requestAnimationFrame(run); };
addEventListener('popstate', queue);
if (app) { new MutationObserver(queue).observe(document.body, { subtree: true, childList: true, characterData: true }); queue(); }
