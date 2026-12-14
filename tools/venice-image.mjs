#!/usr/bin/env node
// Rasgou — gera imagens pela API da Venice (https://api.venice.ai) e salva em propostas/assets-ia/.
// Node 18+, sem dependências. A chave vem SÓ da variável de ambiente VENICE_API_KEY
// (nunca por argumento, nunca impressa, nunca salva em arquivo).
//
// Uso:
//   node tools/venice-image.mjs --lote 01-icones --nome rasguinho-pixel \
//        --prompt "..." [--model recraft-v4] [--aspect 2:3] [--resolution 1K] \
//        [--size 1024x1536] [--negative "..."] [--seed 123] [--quality low|medium|high] \
//        [--transparente] [--variantes 1-4] [--formato png|webp] [--dry-run]
//   --prompt-file arquivo.txt  lê o prompt de um arquivo (em vez de --prompt)
//   --modelos                  lista os modelos de imagem com preço (não gasta nada)
//   --dry-run                  mostra o pedido e o custo estimado, sem chamar a geração
//
// Cada imagem salva é registrada em propostas/assets-ia/<lote>/PROMPTS.md.

import { mkdir, writeFile, readFile, appendFile, access } from 'node:fs/promises';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const API = 'https://api.venice.ai/api/v1';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BASE_OUT = join(ROOT, 'propostas', 'assets-ia');
const DEFAULT_MODEL = 'recraft-v4';

function fail(msg, code = 1) { console.error(`\n✖ ${msg}\n`); process.exit(code); }

function parseArgs(argv) {
  const flags = new Set(['transparente', 'dry-run', 'modelos', 'help']);
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) fail(`Argumento inesperado: ${a}`);
    const k = a.slice(2);
    if (flags.has(k)) out[k] = true;
    else { if (i + 1 >= argv.length) fail(`Falta valor para --${k}`); out[k] = argv[++i]; }
  }
  return out;
}

async function getModels() {
  const r = await fetch(`${API}/models?type=image`);
  if (!r.ok) fail(`Não consegui ler a lista de modelos da Venice (HTTP ${r.status}).`);
  return (await r.json()).data || [];
}

function estimateUsd(spec, { resolution, quality }) {
  const p = spec?.pricing || {};
  const res = resolution || spec?.constraints?.defaultResolution;
  const q = quality || spec?.constraints?.defaultQuality;
  if (p.quality && res && q && p.quality[res]?.[q]) return p.quality[res][q].usd;
  if (p.resolutions && res && p.resolutions[res]) return p.resolutions[res].usd;
  if (p.generation) return p.generation.usd;
  return null;
}

const slug = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

async function exists(p) { try { await access(p); return true; } catch { return false; } }

async function main() {
  const a = parseArgs(process.argv.slice(2));
  if (a.help) {
    console.log((await readFile(fileURLToPath(import.meta.url), 'utf8')).split('\n').slice(1, 17).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
    return;
  }

  if (a.modelos) {
    const models = await getModels();
    for (const m of models) {
      const s = m.model_spec || {}, c = s.constraints || {};
      const usd = estimateUsd(s, {});
      console.log(`${m.id.padEnd(28)} ~US$ ${usd ?? '?'}  ` +
        `${c.supportsTransparentBackground ? 'transparente ' : ''}${(c.aspectRatios || []).join(' ')}`);
    }
    return;
  }

  // ---- prompt e destino
  let prompt = a.prompt;
  if (a['prompt-file']) prompt = (await readFile(resolve(a['prompt-file']), 'utf8')).trim();
  if (!prompt) fail('Informe o prompt com --prompt "..." ou --prompt-file arquivo.txt');
  if (!a.lote) fail('Informe o lote (subpasta) com --lote, ex.: --lote 01-icones');
  const lote = slug(a.lote);
  const outDir = join(BASE_OUT, lote);
  if (relative(BASE_OUT, outDir).startsWith('..')) fail('O lote precisa ficar dentro de propostas/assets-ia/.');
  const nome = slug(a.nome || prompt.split(/\s+/).slice(0, 5).join('-'));

  // ---- modelo e parâmetros
  const modelId = a.model || DEFAULT_MODEL;
  const models = await getModels();
  const m = models.find(x => x.id === modelId);
  if (!m) fail(`Modelo "${modelId}" não existe na Venice. Rode com --modelos para ver a lista.`);
  const spec = m.model_spec || {}, c = spec.constraints || {};
  if (c.promptCharacterLimit && prompt.length > c.promptCharacterLimit)
    fail(`Prompt com ${prompt.length} caracteres; o limite do ${modelId} é ${c.promptCharacterLimit}.`);

  const formato = a.formato || 'png';
  const body = { model: modelId, prompt, format: formato, safe_mode: true, hide_watermark: true };
  if (a.negative) body.negative_prompt = a.negative;
  if (a.seed) body.seed = Number(a.seed);
  if (a.quality) body.quality = a.quality;
  if (a.resolution) body.resolution = a.resolution;
  if (a.variantes) body.variants = Math.max(1, Math.min(4, Number(a.variantes)));
  if (a.size) {
    const [w, h] = a.size.toLowerCase().split('x').map(Number);
    if (!w || !h) fail('Use --size LARGURAxALTURA, ex.: --size 1024x1536');
    body.width = w; body.height = h;
  } else if (a.aspect) {
    if (c.aspectRatios && !c.aspectRatios.includes(a.aspect))
      fail(`O ${modelId} não aceita proporção ${a.aspect}. Aceita: ${c.aspectRatios.join(', ')}`);
    if (c.aspectRatios) body.aspect_ratio = a.aspect;
    else { // modelos antigos só aceitam largura/altura
      const [rw, rh] = a.aspect.split(':').map(Number);
      const d = c.widthHeightDivisor || 16, base = 1024;
      body.width = Math.round((rw >= rh ? base : base * rw / rh) / d) * d;
      body.height = Math.round((rh >= rw ? base : base * rh / rw) / d) * d;
    }
  }
  if (a.transparente) {
    if (!c.supportsTransparentBackground) fail(`O ${modelId} não gera fundo transparente. Rode --modelos e escolha um com "transparente".`);
    if (formato === 'jpeg') fail('Fundo transparente exige --formato png ou webp.');
    body.transparent_background = true;
  }

  const n = body.variants || 1;
  const unit = estimateUsd(spec, { resolution: body.resolution, quality: body.quality });
  const total = unit == null ? null : +(unit * n).toFixed(4);
  console.log(`Modelo: ${modelId} · imagens: ${n} · custo estimado: ${total == null ? 'desconhecido' : `US$ ${total}`}`);
  console.log(`Destino: ${relative(ROOT, outDir)}/${nome}*.${formato}`);

  if (a['dry-run']) {
    console.log('\n[dry-run] Nada foi gerado. Pedido que seria enviado:\n' + JSON.stringify(body, null, 2));
    return;
  }

  // ---- chave (só agora, para --modelos e --dry-run funcionarem sem ela)
  const key = process.env.VENICE_API_KEY;
  if (!key || !key.trim()) fail(
    'A variável VENICE_API_KEY não está definida neste terminal.\n' +
    '  Defina no seu ~/.zshrc (veja propostas/assets-ia/LEIA-ME.md) e abra um terminal novo.\n' +
    '  NUNCA cole a chave no chat.');

  const t0 = Date.now();
  let r;
  try {
    r = await fetch(`${API}/image/generate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key.trim()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (e) { fail(`Falha de rede ao falar com a Venice: ${e.message}`); }

  if (!r.ok) {
    let detail = '';
    try { const j = await r.json(); detail = j.error || j.message || ''; if (j.suggested_prompt) detail += ` (sugestão da Venice: ${j.suggested_prompt})`; } catch {}
    const why = {
      400: 'pedido inválido (parâmetro não aceito por este modelo)',
      401: 'chave inválida ou modelo exclusivo do plano Pro',
      402: 'saldo insuficiente na conta Venice',
      403: 'a chave está restrita a outros IPs',
      422: 'o prompt foi barrado pela política de conteúdo',
      429: 'limite de requisições; espere um pouco',
      503: 'modelo lotado; tente mais tarde',
    }[r.status] || 'erro da Venice';
    fail(`HTTP ${r.status}: ${why}. ${String(detail).slice(0, 300)}`);
  }

  const j = await r.json();
  const imgs = j.images || [];
  if (!imgs.length) fail('A Venice respondeu sem imagens' + (j.content_policy_violation_count ? ' (barradas pela política de conteúdo).' : '.'));

  await mkdir(outDir, { recursive: true });
  const saved = [];
  for (let i = 0; i < imgs.length; i++) {
    let file = join(outDir, `${nome}${imgs.length > 1 ? `-${i + 1}` : ''}.${formato}`);
    for (let k = 2; await exists(file); k++) file = join(outDir, `${nome}${imgs.length > 1 ? `-${i + 1}` : ''}-v${k}.${formato}`);
    const b64 = String(imgs[i]).replace(/^data:[^,]+,/, '');
    await writeFile(file, Buffer.from(b64, 'base64'));
    saved.push(file);
  }

  // ---- registro
  const log = join(outDir, 'PROMPTS.md');
  if (!(await exists(log))) await writeFile(log, `# Lote ${lote}\n\nRegistro de cada imagem gerada neste lote.\n`);
  const params = { ...body }; delete params.prompt; delete params.negative_prompt;
  await appendFile(log, [
    '', `## ${saved.map(f => '`' + relative(outDir, f) + '`').join(', ')}`, '',
    `- Ferramenta: API Venice (\`tools/venice-image.mjs\`)`,
    `- Modelo: \`${modelId}\``,
    `- Data: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
    `- Custo estimado: ${total == null ? '?' : `US$ ${total}`}`,
    `- Parâmetros: \`${JSON.stringify(params)}\``,
    '', '**Prompt:**', '', '```text', prompt, '```',
    ...(body.negative_prompt ? ['', '**Negativo:**', '', '```text', body.negative_prompt, '```'] : []), '',
  ].join('\n'));

  console.log(`\n✔ ${saved.length} imagem(ns) em ${((Date.now() - t0) / 1000).toFixed(1)} s:`);
  for (const f of saved) console.log('  ' + relative(ROOT, f));
  if (j.content_policy_violation_count) console.log(`  (${j.content_policy_violation_count} variação(ões) barrada(s) pela política de conteúdo)`);
}

main().catch(e => fail(e.message || String(e)));
