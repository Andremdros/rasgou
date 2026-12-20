// Rasgou · 5 propostas de homepage (clean/homes/1..5). Todas têm a MESMA estrutura e o mesmo conteúdo;
// muda só a estética (cada página tem seu CSS). Assim dá para comparar e escolher a linha visual do produto todo.
// Cada página descreve a sua estética num <script type="application/json" id="estetica">, que vira
// o bloco "Estética desta versão" no fim da página (paleta, tipografia e componentes).
import { pacotes, kvImg, corPacote, cardImg, brl, esc, rasguinho, ICO, RARIDADE } from '../app.js';

const VERSOES = [
  ['1-noite.html', 'Noite azul'], ['2-papel.html', 'Papel azul'], ['3-cartaz.html', 'Cartaz'],
  ['4-fichario.html', 'Fichário'], ['5-duotone.html', 'Azul e amarelo'],
];
const est = JSON.parse(document.getElementById('estetica')?.textContent || '{}');
const lista = await pacotes();
const aqui = location.pathname.split('/').pop();
const iv = VERSOES.findIndex(([f]) => f === aqui);

// 6 pacotes do mais barato ao mais caro, e as 6 cartas de maior valor entre as vitrines
const destaque = [0, 2, 5, 8, 11, 14].map(i => lista[i]).filter(Boolean);
const achados = lista.flatMap(o => (o.showcase || []).map(c => ({ ...c, pacote: o.name })))
  .sort((a, b) => b.referenceMinor - a.referenceMinor).filter((c, i, a) => a.findIndex(x => x.name === c.name) === i).slice(0, 6);
const teto = Math.max(...lista.map(o => o.maxMinor));
const heroPk = [lista[3], lista[12], lista[8]].filter(Boolean);
const faixas = ['legendary', 'mythic', 'epic', 'rare', 'uncommon', 'common'];

document.title = `Rasgou · Homepage ${iv + 1}: ${est.nome || ''}`;
document.body.innerHTML = `
<header class="h-hd"><div class="w">
  <a class="h-logo" href="../index.html" aria-label="Rasgou">${rasguinho('', 'currentColor')}<span>rasgou</span></a>
  <nav class="h-nav" aria-label="Principal"><a href="../index.html">Pacotes</a><a href="../premio.html">Prêmio diário</a><a href="../inventario.html">Inventário</a></nav>
  <a class="h-entrar" href="../index.html">Entrar</a>
</div></header>
<main>
  <section class="h-hero"><div class="w h-hero-in">
    <div class="h-hero-tx">
      <p class="h-kick">Cartas físicas, abertas na tela</p>
      <h1>Rasgue. Revele. A carta é sua de verdade.</h1>
      <p class="h-lead">Cada pacote traz 1 carta física com valor de referência. Venda na hora, guarde no Inventário ou peça para receber em casa.</p>
      <div class="h-ctas"><a class="h-bt pri" href="../index.html">Ver pacotes</a><a class="h-bt sec" href="../pacote.html?id=${encodeURIComponent(lista[0]?.id || '')}">Testar grátis</a></div>
    </div>
    <div class="h-hero-art" aria-hidden="true">${heroPk.map((o, i) => `<img src="${kvImg(o.name)}" alt="" style="--i:${i}" width="672" height="1014">`).join('')}</div>
  </div></section>

  <section class="h-stats"><div class="w"><ul>
    <li><b>${lista.length}</b><small>pacotes</small></li>
    <li><b class="money">${brl(lista[0]?.priceMinor)}</b><small>o mais barato</small></li>
    <li><b class="money">${brl(teto, false)}</b><small>a carta mais valiosa</small></li>
    <li><b>100%</b><small>sorteio verificável</small></li>
  </ul></div></section>

  <section class="h-sec h-pacotes"><div class="w">
    <div class="h-sh"><div><p class="h-num">01</p><h2>Escolha seu pacote</h2></div><a href="../index.html">Ver todos</a></div>
    <div class="h-pk-grid">${destaque.map(o => `<a class="h-pk" href="../pacote.html?id=${encodeURIComponent(o.id)}" style="--pc:${corPacote(o.name)}">
      <span class="h-pk-art"><img src="${kvImg(o.name)}" alt="" loading="lazy" width="672" height="1014"></span>
      <span class="h-pk-tx"><b>${esc(o.name)}</b><small>Cartas de <span class="money">${brl(o.minMinor)}</span> a <span class="money">${brl(o.maxMinor, false)}</span></small><strong class="money">${brl(o.priceMinor)}</strong></span></a>`).join('')}</div>
  </div></section>

  <section class="h-sec h-como"><div class="w">
    <div class="h-sh"><div><p class="h-num">02</p><h2>Como funciona</h2></div></div>
    <ol class="h-passos">
      <li><span class="h-ic">${ICO.pacotes}</span><b>Escolha e abra</b><p>Veja as chances de cada faixa antes. Abra 1 ou até 10 pacotes de uma vez.</p></li>
      <li><span class="h-ic">${ICO.inventario}</span><b>Rasgue e vire</b><p>Arraste para rasgar. A carta sai de costas na cor da raridade; toque para virar.</p></li>
      <li><span class="h-ic">${ICO.caminhao}</span><b>Decida</b><p>Venda pelo valor de referência, guarde no Inventário ou receba em casa.</p></li>
    </ol>
  </div></section>

  <section class="h-sec h-premio"><div class="w h-premio-in">
    <div class="h-premio-tx"><p class="h-num">03</p><h2>Prêmio diário</h2><p>Entre 7 dias seguidos: +50 XP por dia e um pacote grátis no 3º e no 7º dia. Cada nível libera crédito para abrir mais.</p><a class="h-bt pri" href="../premio.html">Ver meu prêmio</a></div>
    <ol class="h-dias">${Array.from({ length: 7 }, (_, i) => `<li class="${i < 2 ? 'ok' : i === 2 ? 'hoje' : ''}${i === 2 || i === 6 ? ' pac' : ''}"><small>Dia ${i + 1}</small><span>${i < 2 ? ICO.check : i === 2 || i === 6 ? ICO.pacotes : 'XP'}</span><b>${i === 2 || i === 6 ? 'Pacote' : '+50 XP'}</b></li>`).join('')}</ol>
  </div></section>

  <section class="h-sec h-achados"><div class="w">
    <div class="h-sh"><div><p class="h-num">04</p><h2>Maiores achados</h2></div></div>
    <div class="h-cards">${achados.map((c, i) => `<figure class="h-card r-${faixas[Math.min(5, i)]}"><span class="h-card-im"><img src="${esc(cardImg(c.image, 320))}" alt="${esc(c.name)}" loading="lazy"></span>
      <figcaption><b class="money">${brl(c.referenceMinor)}</b><small>${esc(c.name)}</small><em><i></i>${RARIDADE[faixas[Math.min(5, i)]].nome} · ${esc(c.pacote)}</em></figcaption></figure>`).join('')}</div>
  </div></section>

  <section class="h-sec h-sistema" aria-label="Estética desta versão"><div class="w">
    <div class="h-sh"><div><p class="h-num">Estética ${iv + 1} de 5</p><h2>${esc(est.nome || '')}</h2></div></div>
    <p class="h-sis-desc">${esc(est.descricao || '')}</p>
    <div class="h-sis">
      <div class="h-sis-cor">${(est.cores || []).map(([n, c]) => `<span><i style="background:${esc(c)}"></i><b>${esc(n)}</b><small>${esc(c)}</small></span>`).join('')}</div>
      <div class="h-sis-tipo"><p class="t1">Título grande</p><p class="t2">Subtítulo da seção</p><p class="t3">Texto corrido em Inter: valor de referência, chances e decisões.</p><p class="t4">${esc(est.tipo || '')}</p></div>
      <div class="h-sis-comp"><a class="h-bt pri" href="#">Abrir por R$ 3,49</a><a class="h-bt sec" href="#">Testar grátis</a>
        <span class="h-chips">${['common', 'rare', 'epic', 'mythic', 'legendary'].map(f => `<span class="h-chip r-${f}"><i></i>${RARIDADE[f].nome}</span>`).join('')}</span></div>
    </div>
  </div></section>
</main>
<footer class="h-ft"><div class="w"><span>Rasgou · prévia de homepage ${iv + 1} de 5. Conta de teste, nada é cobrado. 18+.</span><a href="index.html">Comparar as 5</a></div></footer>
<nav class="h-troca" aria-label="Trocar de versão">
  <a href="${VERSOES[(iv + 4) % 5][0]}" aria-label="Versão anterior: ${VERSOES[(iv + 4) % 5][1]}">${ICO.voltar}</a>
  <span><b>${iv + 1}/5</b> ${esc(est.nome || '')}</span>
  <a href="${VERSOES[(iv + 1) % 5][0]}" aria-label="Próxima versão: ${VERSOES[(iv + 1) % 5][1]}">${ICO.seta}</a>
</nav>`;
// os links de exemplo do bloco de estética não saem da página
document.querySelectorAll('.h-sistema a[href="#"]').forEach(a => a.addEventListener('click', e => e.preventDefault()));
