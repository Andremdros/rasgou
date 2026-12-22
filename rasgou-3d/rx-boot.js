// Prévia rasgou-3d · monta a tela pedida em ?p= e depois roda os scripts da Marina,
// na mesma ordem do index.html da branch (packs, rasguinho, pack-page, holo).
const p = window.rxPath.replace(/\/$/, '') || '/';
const fixas = { '/': 'inicio', '/packs': 'pacotes', '/arena': 'arena', '/evento': 'evento', '/pasta': 'pasta' };
const pacote = /^\/packs\/([0-9a-f-]{36})$/.exec(p);
const nome = pacote ? `pacote-${pacote[1]}` : fixas[p];

const carregaCss = (href, antes) => new Promise(ok => {
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = href; l.onload = l.onerror = ok;
  if (antes) document.head.insertBefore(l, antes); else document.head.appendChild(l);
});

async function foraDaPrevia() {
  await carregaCss('assets/main-BLcUo_hD.css', document.querySelector('[data-rx-enhance]'));
  document.getElementById('app').innerHTML = `<main style="min-height:100vh;display:grid;place-items:center;padding:24px;text-align:center">
    <div><h1 style="margin:0 0 8px">Fora da prévia</h1>
    <p style="margin:0 0 16px">Esta tela precisa do site completo e não entrou na prévia.</p>
    <a href="index.html" style="color:inherit;font-weight:700">Voltar ao início</a></div></main>`;
}

async function monta() {
  const r = nome && await fetch(`telas/${nome}.json`).catch(() => null);
  if (!r || !r.ok) return foraDaPrevia();
  const t = await r.json();
  for (const [k, v] of Object.entries(t.attrs)) document.documentElement.setAttribute(k, v);
  document.title = t.title;
  // como no site: o CSS principal antes dos da Marina; o da tela (baixado na hora) depois deles
  const [principal, ...daTela] = t.css;
  await Promise.all([carregaCss(principal, document.querySelector('[data-rx-enhance]')), ...daTela.map(c => carregaCss(c))]);
  document.getElementById('app').outerHTML = t.html;
  for (const s of ['packs', 'rasguinho', 'pack-page', 'holo']) {
    try { await import(`./enhance/${s}.js`); } catch (e) { console.error('prévia rasgou-3d:', s, e); }
  }
}

monta();
