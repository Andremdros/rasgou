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
