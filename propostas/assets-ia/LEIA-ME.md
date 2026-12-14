# Assets de IA — Rasgou

Pasta do **Criador de assets**. Cada lote fica numa subpasta (`01-…`, `02-…`) com um `PROMPTS.md`
que registra prompt, ferramenta, modelo, data e custo de cada imagem.

- Guia de estilo dos prompts: [GUIA-ESTILO.md](GUIA-ESTILO.md)
- Scripts: `tools/codex-image.mjs` (Codex CLI) e `tools/venice-image.mjs` (API Venice)
- Regra de gasto: **nenhum lote sai sem o usuário aprovar prompts e quantidade.**

## Ferramenta 1 — Codex CLI (já funciona)

Usa o login do ChatGPT que já está no Codex. Não cobra por imagem; consome o limite de uso do plano.
Leva cerca de 1 minuto por imagem.

```bash
node tools/codex-image.mjs --lote 01-icones --nome rasguinho --formato quadrado --prompt "..."
```

Opções: `--formato retrato|quadrado|paisagem`, `--prompt-file arquivo.txt`, `--ref imagem.png` (referência visual, pode repetir).

## Ferramenta 2 — API da Venice (falta a chave)

Cobra por imagem (de US$ 0,02 a US$ 0,09 nos modelos que vamos usar). Lista de modelos e preços, sem gastar nada:

```bash
node tools/venice-image.mjs --modelos
```

Ver o pedido e o custo antes de gerar (também não gasta):

```bash
node tools/venice-image.mjs --lote 02-teste --nome mare --aspect 2:3 --model recraft-v4 --prompt "..." --dry-run
```

### Como configurar a chave da Venice no seu Mac

> ⚠️ **A chave é uma senha.** Nunca cole no chat do Claude, nunca mande por mensagem, nunca salve em
> arquivo dentro do projeto. Se ela aparecer em algum lugar por engano, apague a chave no site da
> Venice e crie outra na hora.

1. Entre em https://venice.ai → **Settings → API** e crie uma chave (de preferência com limite de gasto).
2. Abra o app **Terminal** do Mac (fora do Claude).
3. Guarde a chave no Chaves (Keychain) do Mac. Rode o comando abaixo; ele vai pedir a chave duas
   vezes. Cole e aperte Enter (nada aparece na tela enquanto você cola, é normal):

   ```bash
   security add-generic-password -a "$USER" -s venice-api-key -w
   ```

4. Faça o terminal carregar a chave sozinho, sem ela ficar escrita em lugar nenhum:

   ```bash
   echo 'export VENICE_API_KEY="$(security find-generic-password -a "$USER" -s venice-api-key -w 2>/dev/null)"' >> ~/.zshrc
   ```

5. Feche e abra o Terminal. Para conferir **sem mostrar a chave**:

   ```bash
   [ -n "$VENICE_API_KEY" ] && echo "chave carregada" || echo "chave NÃO encontrada"
   ```

6. Reinicie o app do Claude para as sessões enxergarem a variável. Pronto: avise no chat só
   "configurei a chave" (sem a chave).

Para trocar a chave depois: apague a antiga no site da Venice, rode
`security delete-generic-password -a "$USER" -s venice-api-key` e repita o passo 3.
