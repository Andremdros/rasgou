# Instruções para o Claude neste projeto

Leia antes de mexer:
1. [`docs/CONTEXTO.md`](docs/CONTEXTO.md): o que é o Rasgou, a direção visual, as decisões tomadas e o que está pendente.
2. [`docs/INTERFACES.md`](docs/INTERFACES.md): todas as telas, com o endereço, o arquivo e a captura de cada uma.
3. [`propostas/ORQUESTRACAO.md`](propostas/ORQUESTRACAO.md): quadro de tarefas, quem é dono de cada arquivo e o registro de decisões.

## Regras
- **Rodar:** `node server.mjs` → http://localhost:5173. Use só essa porta e não suba um segundo servidor nela.
- **`assets/` é build compilado. Não edite.** Mudança visual no site entra por `enhance/` (CSS/JS carregados pelo `index.html` e pelo `rasgou-home-estatico.html`).
- **Galerias em `propostas/`:** cada página é estática (HTML + módulos ES) e não tem etapa de build.
- **Fontes:** Bungee só em títulos grandes do KV, pelo token `var(--font-kv)` (`nyzor/fonts/kv.css` e `kv-font.js`). Texto miúdo em Inter. Russo One é legado.
- **Estilo:** pixel art com dither de Bayer, cor chapada e sombra dura sem desfoque. Nada de vidro fosco, brilho borrado ou "cara de IA". Exceção: a arte das cartas pode ser holográfica e sem pixel.
- **Mascote:** Rasguinho (`nyzor/mascote/rasguinho.svg`), fiel à forma: pacotinho branco com borda serrilhada, canto superior direito rasgado e dois olhos ovais verticais.
- **Terceiros:** nada de personagens, logos ou nomes de franquias em arte nova (o Codex recusa, e há risco de licença). Cartas Pokémon reais do site só aparecem como mockup interno. A marca "RIPS" é concorrente: ela foi só referência de qualidade e não pode ser copiada.
- **Repositório público:** o material de terceiros está no `.gitignore` (lista em `docs/CONTEXTO.md` §10). Nunca o adicione com `git add -f`.
- **Segredos:** chave de API só por variável de ambiente (ex.: `VENICE_API_KEY`). Nunca escreva uma chave em arquivo, em commit ou no chat.
- **Acessibilidade:** respeite `prefers-reduced-motion`. Não use flash piscando nem giro rápido (sensibilidade à luz).
- **Antes de dar como pronto**, confira no navegador, no computador (1366–1440 px) e no celular (375–390 px), sem rolagem lateral e sem erro novo no console.
- Commits pequenos e descritivos. Antes de apagar ou sobrescrever, confira o que está lá.
