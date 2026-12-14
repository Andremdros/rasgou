# Rasgou: front-end local e propostas visuais

Rasgou é uma plataforma de pacotes de cartas físicas colecionáveis (Pokémon etc.). Você abre o pacote online, vê as chances antes de abrir e tem sorteio verificável. A carta vai para o Acervo, e você pode aceitar a Oferta de volta ou pedir o envio. Site: rasgou.com (18+).

Este repositório junta:

1. **O site** como está publicado: build Vite compilado, sem o código-fonte, mais uma camada própria de melhorias visuais (`enhance/`).
2. **As propostas visuais** (`propostas/`): embalagens dos pacotes (KV), cartas, abertura animada de pacotes, fontes e assets gerados por IA.
3. **A documentação para continuar o trabalho** (`docs/`): contexto, decisões, todas as interfaces com capturas e o histórico das sessões.

> **Repositório público:** imagens de terceiros (cartas e personagens Pokémon, a concorrente RIPS) e fontes sem licença confirmada **não estão aqui**. Num clone, os avatares e o verso de carta do site aparecem vazios. A lista está em [`docs/CONTEXTO.md` §10](docs/CONTEXTO.md).

> **Vai trabalhar neste projeto (pessoa ou Claude)?** Comece por [`CLAUDE.md`](CLAUDE.md), depois [`docs/CONTEXTO.md`](docs/CONTEXTO.md) e [`docs/INTERFACES.md`](docs/INTERFACES.md).

## Rodar

```bash
node server.mjs
```

Abra http://localhost:5173. Não há dependências (Node 18+).

O servidor:
- serve os arquivos desta pasta;
- manda as rotas do site (/packs, /arena, /pasta…) para o `index.html`;
- repassa `/v1/*` (API) e `/cdn/*` (imagens das cartas) para `https://rasgou.com`.

Sem login, a API responde 401 em `/v1/me`. Isso é esperado e não é bug.

Para apontar para outra API:

```bash
UPSTREAM=http://localhost:3000 node server.mjs
```

## Mapa das pastas

| Pasta / arquivo | O que é |
|---|---|
| `index.html` | Entrada do site (SPA). Carrega o build e a camada `enhance/`. |
| `assets/` | Build compilado e minificado: um chunk por tela. **Não editar.** |
| `enhance/` | Camada própria por cima do build: hero 3D, pele pixel, embalagens KV nos pacotes. |
| `rasgou-home-estatico.html` | Foto estática da home com o CSS embutido. Abre sem servidor. |
| `nyzor/` | Fontes (Bungee, Russo One, Inter), favicon, mascote Rasguinho, artes dos pacotes. |
| `livedrops/`, `evento/` | Imagens usadas pelo build. `avatar/` e as fontes Rouben ficam só na cópia local. |
| `vendor/three/` | three.js r180 (hero 3D e pacotes 3D). |
| `propostas/` | Galerias de propostas visuais. Veja [`docs/INTERFACES.md`](docs/INTERFACES.md). |
| `propostas/vfx/` | Abertura de pacotes reutilizável (rasgo, luz, partículas, som, faixa de raridade). |
| `propostas/assets-ia/` | Lotes de imagens geradas pelo Codex CLI, com os prompts. |
| `tools/` | Scripts de geração de imagem (`codex-image.mjs`, `venice-image.mjs`) e limpeza de pixel art (`pixel-snap.mjs`). |
| `docs/` | Contexto, interfaces, capturas e histórico das sessões. |

> O build não é o código-fonte. Para mudar componentes do site de verdade, é preciso o repositório original (src/, package.json). Por isso, toda mudança visual no site entra por `enhance/`.
