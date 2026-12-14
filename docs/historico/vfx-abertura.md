# VFX — abertura reutilizável (2026-12-07)

## Arquivos
- `propostas/vfx/packs.js` — catálogo `ALL_PACKS` (16 pacotes: `prata`, `01-mare`…`10-solar`, `3d-pixel`, `3d-holo`, `3d-neon`, `3d-kraft`, `3d-chrome`), `getPack(id)`, `paletteOf(pack)`, `RARITY` (cores da faixa por raridade). Só importa de kv.js / textures.js, não altera.
- `propostas/vfx/particles.js` — `createParticles(canvas, stage, {colors, shape})`; formatos: stars, pixel, confetti, embers.
- `propostas/vfx/sound.js` — `createSound(isOn)`; acorde da revelação cresce com a raridade (Mítico = som original).
- `propostas/vfx/tear.js` — `cutPack(front, body, strip)`, `bindTearGesture(...)`, `TEAR_Y = 206`.
- `propostas/vfx/banner.js` — `mountBanner()` → `set(rarity, name, palette)`, `run({play, wait, hold})`.
- `propostas/vfx/prefs.js` — Som/Turbo no localStorage (`rasgou-som`, `rasgou-turbo`).
- `propostas/vfx/opening.js` — controlador da página `carta/abertura.html` (o script saiu do HTML).
- `propostas/vfx/index.html` — lista com miniatura e link para cada pacote.

## Uso
`carta/abertura.html?pack=<id>`; sem `?pack` abre o prata e "Voltar" vai para `pacote.html` como antes. Id inválido → prata + aviso no console.
Ganchos de teste: `window.__open` (autoTear, reveal, reset, openZoom, state, pack, palette, turbo, sound).

## Decisões
- Prata mantém faixa prateada; demais usam a cor da raridade (Comum cinza, Incomum verde, Raro azul, Épico roxo, Mítico dourado).
- Carta revelada = carta prata com `rarity` e `line` do pacote.
- Força do efeito (faíscas, raios, flash, acorde) escala com a raridade.

## Rasgo em pixel (2026-12-07, pedido "melhore o efeito de corte")
- `tear.js` agora tem `createTear(body, strip, front, {shadow})` → `set(p, lado)`, `tip`, `detach()`, `reset()`. Substitui o `cutPack`.
- Linha em degraus na grade de 8 px (passeio aleatório ±24 px com saltos e lascas), papel branco de 8–12 px + dither 4 px nas duas peças, fibras soltas em pixel.
- Rasgo progressivo: abre do lado onde o dedo começou (terço esquerdo → da esquerda; terço direito → da direita; meio → sentido do arraste). A parte solta dobra para cima em gomos de 64 px; sombra dura pontilhada na cor de sombra do pacote.
- Canvas do corpo e da tira são maiores que o pacote (folga 208 px nas laterais, 464 no topo) e desenhados na resolução da tela (~1,4 ms por quadro).
- Tira sai com puxão, gira e cai com peso para o lado do arraste (WAAPI, 980 ms × Turbo).
- Lascas: novo formato `chip` em `particles.js` (blocos retos que "viram", com sombra dura). Som: `crackle` em `sound.js` (grão durante o arraste fica mais agudo; "rrrip" final).
- Capturas antes/depois em `capturas-rasgo/` (Solar, 30 %, 65 %, tira saindo, detalhe da borda).
- Gancho de teste: `__open.setTear(p, lado)`, `__open.side`.

## Fonte do KV (Bungee via token, 2026-12-07)
- `vfx/fit.js`: `fitKv(el, largura, {min})` usa `fitKvSize` de `nyzor/fonts/kv-font.js`; reexporta `loadKvFont`.
- Bungee (`var(--font-kv)`, kv.css linkado): h1, preço, botões de papel (16–18 px), faixa da raridade e nome da carta na faixa; galeria: h1, h2, nomes dos pacotes.
- Inter: botões do topo, selo de raridade (14 px), dica, legenda do zoom, "Abrir" da galeria.
- Ajuste automático: título da abertura (mín. 16 px), faixa (90% da largura da tela), nomes da galeria (mín. 12 px); refaz no resize.
- Capturas em `capturas-fonte/`.

## Luz projetada saindo do pacote (2026-12-07, pedido direto do usuário)
- `vfx/light.js`: `createLight(pack, stage, {color, edge, reduced})` → `update(p, span, lineY)`, `burst(ms)`, `fade(ms)`, `reset()`.
- Leque de feixes nasce só no trecho já rasgado (`tear.span`, getter novo em tear.js), com foco virtual dentro do pacote: a luz abre em cone para cima. Intensidade cresce com o rasgo, estoura quando a tira solta e apaga quando o pacote cai.
- Estilo KV: canvas em baixa resolução (bloco de 3 px), 3 níveis de cor + dither de Bayer, ampliado sem suavização. Cor da borda = cor mais viva do pacote; miolo = glow; centro quase branco. No fundo, luz projetada em retícula de pontos.
- Movimento reduzido: feixes parados (sem ondular). Sem queda de fps no teste (131 fps com e sem luz).
- Capturas em `capturas-luz/`. Backup do antes em `vfx-backups/antes-luz-2026-12-07/`.

## Saída da carta, hover, VFX por raridade e cartas Pokémon (2026-12-07, pedidos diretos do usuário)
- Saída da carta (`emerge` em opening.js): espia tremendo → dispara para cima com rastro de luz e lascas → paira → pousa acelerando com amassado, baque (`sfx.land`), ondas de choque em pixel (`fx.ring`) e tremor de tela. Halo pontilhado e borda acesa atrás da carta.
- Hover (mouse) na carta virada e revelada: levanta, inclina, borda acesa, halo maior e brilhinhos nas bordas. Ignorado no toque.
- VFX por raridade: tabela `FXR` (Comum discreto → Mítico evento): luz, estouro, rastro, nº de ondas, tremor, tempo no alto, "carga" antes de virar (Raro+, com `sfx.charge`), escurecer a tela, raios, partículas, aura pulsando, chuva (Épico arco-íris, Mítico ouro).
- Ajuste de segurança (usuário: brilho exagerado e giro rápido no Mítico): flash único suave (sem piscar), raios mais fracos, giro lento igual para todos (48 s/volta), camada extra de raios parada, aura pulsando devagar (2,8 s); com movimento reduzido os raios não giram.
- Cartas Pokémon do site: `vfx/cards.js` (POKEMON por raridade, imagens via /cdn do server.mjs). Carta sorteada na raridade do pacote, troca a cada "Abrir novamente" (próxima já baixada). `?carta=rasguinho` ou falha de rede → carta Rasguinho. Uso interno (cartas licenciadas).
- Backups: vfx-backups/antes-saida-hover-*, antes-raridade-*, antes-cartas-pokemon-*. Capturas: capturas-saida-raridade-cartas/.
