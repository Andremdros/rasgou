# Criador de assets — reconhecimento (2026-12-07)

- Codex CLI 0.171.0: GERA IMAGEM (feature `image_generation` estável/ligada, login ChatGPT). Teste: 1 imagem 1254x1254 em ~56 s → propostas/assets-ia/00-teste-codex/teste-icone.png. Sem custo por imagem (limite do plano).
- Wrapper: tools/codex-image.mjs (--lote --nome --prompt --formato --ref). Ainda não rodado ponta a ponta (para não gastar 2ª imagem); o fluxo manual equivalente funcionou.
- Venice: tools/venice-image.mjs pronto (POST https://api.venice.ai/api/v1/image/generate, Bearer VENICE_API_KEY). --modelos e --dry-run funcionam sem chave; sem chave para com mensagem clara. Falta a chave do usuário.
- Passo a passo da chave (Keychain do Mac + ~/.zshrc): propostas/assets-ia/LEIA-ME.md
- Guia de estilo + lista de assets: propostas/assets-ia/GUIA-ESTILO.md
- Preços Venice (por imagem, 1K): flux-3-1-image-fast 0,02 · seedream-v5-5 0,0255 (transparente) · flux-3-1-image 0,04 · recraft-v4 0,05 · ideogram-v4 0,06 · gpt-image-2-6 0,05 low / 0,09 high (transparente)
