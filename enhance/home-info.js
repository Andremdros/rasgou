// Rasgou · "O Rasgou agora": painel com números reais logo depois do topo da página inicial.
// Pedido do usuário (2026-12-19): mais informação na home.
// Dados das mesmas rotas que o site já usa (/v1/offers, /v1/breaks/lobbies, /v1/recent-pulls),
// já com os nomes novos dos pacotes (enhance/nomes.js). Não mostra o nome de quem abriu.
// Se alguma rota falhar, o bloco dela some; se todas falharem, o painel não aparece.
// Estilo: enhance/home-info.css. Para desligar: tire o <script> e o <link> do index.html.
const app = document.querySelector('#app');
const brl = minor => (minor / 100).toLocaleString('pt-BR', {
  style: 'currency', currency: 'BRL', minimumFractionDigits: minor % 100 ? 2 : 0, maximumFractionDigits: 2,
});
const ago = iso => {
  const min = Math.max(1, Math.round((Date.now() - new Date(iso)) / 60000));
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 48) return `há ${h} h`;
  return `há ${Math.round(h / 24)} dias`;
};
const get = url => fetch(url).then(r => (r.ok ? r.json() : null)).catch(() => null);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let data = null;
async function load() {
  const [offers, lobbies, pulls] = await Promise.all([get('/v1/offers'), get('/v1/breaks/lobbies'), get('/v1/recent-pulls')]);
  const packs = (offers?.items || []).filter(o => o.status === 'active');
  const open = (lobbies?.items || []).filter(l => l.status === 'open');
  // maior carta entre as aberturas recentes (a última sozinha às vezes vale R$ 3 e não diz muito)
  const last = (pulls?.items || []).slice().sort((a, b) => b.referenceMinor - a.referenceMinor)[0];
  const tiles = [];
  if (packs.length) {
    const prices = packs.map(p => p.priceMinor).sort((a, b) => a - b);
    tiles.push({ big: `${packs.length}`, unit: 'pacotes', text: `de ${brl(prices[0])} a ${brl(prices.at(-1))}`, href: '/packs' });
  }
  if (lobbies) tiles.push({ big: `${open.length}`, unit: open.length === 1 ? 'mesa aberta' : 'mesas abertas', text: 'na Arena, para abrir junto', href: '/arena' });
  if (last) tiles.push({ big: brl(last.referenceMinor), unit: 'maior achado recente', text: `${last.name} · ${last.offerName} · ${ago(last.openedAt)}`, card: last.image });
  return tiles.length > 1 ? tiles : null;
}

function render(tiles) {
  const sec = document.createElement('section');
  sec.className = 'sec rx-info';
  sec.setAttribute('aria-labelledby', 'rx-info-t');
  sec.innerHTML = `
    <header class="sx-head"><div>
      <h2 id="rx-info-t">O Rasgou agora</h2>
      <p>Números ao vivo do site. Tudo o que você precisa saber antes de abrir.</p>
    </div></header>
    <div class="rx-info-grid">${tiles.map((t, i) => {
      const tag = t.href ? 'a' : 'div';
      return `<${tag} class="rx-tile${t.card ? ' rx-tile-card' : ''}" style="--i:${i}"${t.href ? ` href="${t.href}"` : ''}>
        ${t.card ? `<img src="${esc(t.card)}?w=120" alt="" loading="lazy" decoding="async">` : ''}
        <b>${esc(t.big)}</b><span class="rx-unit">${esc(t.unit)}</span><span class="rx-text">${esc(t.text)}</span>
      </${tag}>`;
    }).join('')}</div>
    <ul class="rx-trust" aria-label="Garantias">
      <li>1 carta física por pacote</li><li>Chances antes de abrir</li><li class="rx-par"><span>Sorteio verificável</span><span>18+</span></li><li>Guarde no Acervo, aceite a Oferta de volta ou peça envio</li>
    </ul>`;
  return sec;
}

// html.rx-fora-inicio fora da tela de Início: lá a faixa de prêmios recentes do cabeçalho some (home-info.css).
// Marca o "fora", e não o "dentro", para a Início nunca piscar sem a faixa enquanto o script carrega.
const naInicio = () => location.pathname === '/' || /estatico\.html$/.test(location.pathname);
const marcaInicio = () => document.documentElement.classList.toggle('rx-fora-inicio', !naInicio());
marcaInicio();

let node = null;
function place() {
  marcaInicio();
  const hx = app?.querySelector('.hm > .hx');
  if (!hx || !data) { node?.remove(); return; }
  if (!node) node = render(data);
  if (node.previousElementSibling !== hx) hx.after(node);
}

if (app) {
  load().then(t => { data = t; place(); });
  let frame = 0;
  new MutationObserver(() => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; place(); }); })
    .observe(app, { childList: true, subtree: true });
  addEventListener('popstate', marcaInicio);
}
