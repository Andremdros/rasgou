#!/usr/bin/env node
// Rasgou — gera UMA imagem pelo Codex CLI (ferramenta image_generation, login ChatGPT)
// e salva em propostas/assets-ia/<lote>/, registrando no PROMPTS.md do lote.
// Sem chave de API: usa o login do Codex (conta ChatGPT). Conta no limite de uso do plano.
//
// Uso:
//   node tools/codex-image.mjs --lote 01-icones --nome rasguinho-pixel --prompt "..." [--formato retrato|quadrado|paisagem]
//   --prompt-file arquivo.txt   lê o prompt de um arquivo
//   --ref caminho.png           imagem de referência anexada ao Codex (pode repetir)

import { spawn } from 'node:child_process';
import { mkdir, readFile, readdir, stat, copyFile, appendFile, writeFile, access } from 'node:fs/promises';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BASE_OUT = join(ROOT, 'propostas', 'assets-ia');
const GEN_DIR = join(homedir(), '.codex', 'generated_images');
const CODEX = process.env.CODEX_BIN || join(homedir(), '.npm-global', 'bin', 'codex');

function fail(msg) { console.error(`\n✖ ${msg}\n`); process.exit(1); }
const slug = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
async function exists(p) { try { await access(p); return true; } catch { return false; } }

function parseArgs(argv) {
  const out = { ref: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--') || i + 1 >= argv.length) fail(`Argumento inválido: ${a}`);
    const k = a.slice(2), v = argv[++i];
    if (k === 'ref') out.ref.push(v); else out[k] = v;
  }
  return out;
}

async function newestPngSince(t0) {
  let best = null;
  if (!(await exists(GEN_DIR))) return null;
  for (const d of await readdir(GEN_DIR)) {
    const dir = join(GEN_DIR, d);
    let files; try { files = await readdir(dir); } catch { continue; }
    for (const f of files) {
      if (!/\.(png|webp|jpe?g)$/i.test(f)) continue;
      const p = join(dir, f), s = await stat(p);
      if (s.mtimeMs >= t0 && (!best || s.mtimeMs > best.t)) best = { p, t: s.mtimeMs };
    }
  }
  return best?.p || null;
}

async function main() {
  const a = parseArgs(process.argv.slice(2));
  let prompt = a.prompt;
  if (a['prompt-file']) prompt = (await readFile(resolve(a['prompt-file']), 'utf8')).trim();
  if (!prompt) fail('Informe --prompt "..." ou --prompt-file arquivo.txt');
  if (!a.lote) fail('Informe --lote (subpasta em propostas/assets-ia/)');
  const lote = slug(a.lote), nome = slug(a.nome || prompt.split(/\s+/).slice(0, 5).join('-'));
  const outDir = join(BASE_OUT, lote);
  const formato = { retrato: 'portrait 2:3 (1024x1536)', quadrado: 'square 1:1 (1024x1024)', paisagem: 'landscape 3:2 (1536x1024)' }[a.formato || 'quadrado'];
  if (!formato) fail('--formato deve ser retrato, quadrado ou paisagem');
  for (const r of a.ref) if (!(await exists(resolve(r)))) fail(`Referência não encontrada: ${r}`);

  const instr = [
    'Use your built-in image generation tool to create exactly ONE image. Do not generate more than one,',
    'do not edit any files, do not run other tools except to report the result.',
    `Image size: ${formato}.`,
    a.ref.length ? 'Use the attached image(s) only as style/shape reference, as described in the prompt.' : '',
    'Image prompt (use verbatim):', '<<<', prompt, '>>>',
  ].filter(Boolean).join('\n');

  const args = ['exec', '--skip-git-repo-check', '--sandbox', 'read-only', '-C', ROOT];
  for (const r of a.ref) args.push('-i', resolve(r));
  args.push('--', instr); // '--' evita que o -i (aceita vários arquivos) engula o prompt

  console.log(`Gerando com Codex CLI (${formato})… leva ~1 min.`);
  const t0 = Date.now() - 1000;
  const code = await new Promise(res => {
    const p = spawn(CODEX, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let tail = '';
    const keep = d => { tail = (tail + d).slice(-2000); };
    p.stdout.on('data', keep); p.stderr.on('data', keep);
    p.on('close', c => { if (c) console.error(tail); res(c); });
    p.on('error', e => fail(`Não consegui rodar o Codex (${CODEX}): ${e.message}`));
  });
  const src = await newestPngSince(t0);
  if (!src) fail(`O Codex terminou (código ${code}) sem gerar imagem em ${GEN_DIR}.`);

  await mkdir(outDir, { recursive: true });
  const ext = src.split('.').pop().toLowerCase();
  let dest = join(outDir, `${nome}.${ext}`);
  for (let k = 2; await exists(dest); k++) dest = join(outDir, `${nome}-v${k}.${ext}`);
  await copyFile(src, dest);

  const log = join(outDir, 'PROMPTS.md');
  if (!(await exists(log))) await writeFile(log, `# Lote ${lote}\n\nRegistro de cada imagem gerada neste lote.\n`);
  await appendFile(log, [
    '', `## \`${relative(outDir, dest)}\``, '',
    '- Ferramenta: Codex CLI `codex exec` + ferramenta `image_generation` (`tools/codex-image.mjs`)',
    '- Modelo: gerador de imagens do ChatGPT (via login ChatGPT do Codex)',
    `- Data: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
    `- Formato pedido: ${formato}`,
    ...(a.ref.length ? [`- Referências: ${a.ref.map(r => '`' + relative(ROOT, resolve(r)) + '`').join(', ')}`] : []),
    `- Original: \`${src.replace(homedir(), '~')}\``,
    '', '**Prompt:**', '', '```text', prompt, '```', '',
  ].join('\n'));

  console.log(`✔ ${relative(ROOT, dest)}`);
}

main().catch(e => fail(e.message || String(e)));
