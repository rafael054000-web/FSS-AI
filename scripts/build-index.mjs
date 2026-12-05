// FSS AI — gera o índice vetorial (src/data/index.json) a partir de content/**/*.md
// Uso: npm run index      (precisa de GOOGLE_GENERATIVE_AI_API_KEY no .env ou .env.local)
//
// Cada arquivo .md é dividido nas seções "## ". Cada seção vira um trecho com
// embedding. Links do YouTube dentro da seção viram "vídeos" daquele trecho.

import { readFile, writeFile, readdir } from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { embedMany } from "ai";
import { google } from "@ai-sdk/google";

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "content");
const OUT_FILE = path.join(ROOT, "src", "data", "index.json");
// Tenta os modelos em ordem: o Google às vezes tira modelos antigos de contas novas
const MODELS = [process.env.EMBEDDING_MODEL, "gemini-embedding-001", "gemini-embedding-2"].filter(Boolean);
const DIMENSIONS = 768;
const MAX_CHARS = 1800;
const BATCH = 50;

if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
  console.error("Falta GOOGLE_GENERATIVE_AI_API_KEY no .env ou .env.local");
  process.exit(1);
}

async function listMarkdown(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await listMarkdown(full)));
    else if (entry.name.endsWith(".md") && !entry.name.startsWith("_")) out.push(full);
  }
  return out;
}

const YT = /\[([^\]]+)\]\((https?:\/\/(?:www\.)?(?:youtube\.com|youtu\.be)[^)\s]+)\)/g;

function extractVideos(text) {
  return [...text.matchAll(YT)].map((m) => ({ title: m[1], url: m[2] }));
}

function splitLong(text) {
  if (text.length <= MAX_CHARS) return [text];
  const parts = [];
  let cur = "";
  for (const para of text.split(/\n{2,}/)) {
    if ((cur + "\n\n" + para).length > MAX_CHARS && cur) {
      parts.push(cur);
      cur = para;
    } else cur = cur ? `${cur}\n\n${para}` : para;
  }
  if (cur) parts.push(cur);
  return parts;
}

function chunkFile(file, raw) {
  const { data, content } = matter(raw);
  const rel = path.relative(CONTENT_DIR, file).replace(/\\/g, "/");
  const title = data.title || path.basename(file, ".md");
  const position = data.position || "geral";
  const author = data.author || null;

  const sections = content.split(/^## /m);
  const intro = sections.shift()?.trim();
  const list = [];
  if (intro) list.push({ section: "Visão geral", body: intro });
  for (const s of sections) {
    const [heading, ...rest] = s.split("\n");
    const body = rest.join("\n").trim();
    if (body) list.push({ section: heading.trim(), body });
  }

  const chunks = [];
  for (const { section, body } of list) {
    splitLong(body).forEach((text, i) => {
      chunks.push({
        id: `${rel}#${section}${i ? `-${i}` : ""}`,
        file: rel,
        title,
        section,
        position,
        author,
        text,
        videos: extractVideos(text),
      });
    });
  }
  return chunks;
}

const files = await listMarkdown(CONTENT_DIR);
const chunks = [];
for (const f of files) chunks.push(...chunkFile(f, await readFile(f, "utf8")));
console.log(`${files.length} arquivos → ${chunks.length} trechos`);

async function embedBatch(modelId, batch) {
  const { embeddings } = await embedMany({
    model: google.embeddingModel(modelId),
    // título + seção ajudam a busca a entender o contexto do trecho
    values: batch.map((c) => `${c.title} — ${c.section}\n\n${c.text}`),
    providerOptions: { google: { taskType: "RETRIEVAL_DOCUMENT", outputDimensionality: DIMENSIONS } },
    maxRetries: 1,
  });
  return embeddings;
}

let MODEL = null;
for (let i = 0; i < chunks.length; i += BATCH) {
  const batch = chunks.slice(i, i + BATCH);
  let embeddings;
  if (MODEL) {
    embeddings = await embedBatch(MODEL, batch);
  } else {
    for (const candidate of MODELS) {
      try {
        embeddings = await embedBatch(candidate, batch);
        MODEL = candidate;
        console.log(`Usando o modelo de embedding: ${MODEL}`);
        break;
      } catch (err) {
        console.warn(`  ${candidate} falhou: ${err.message}`);
      }
    }
    if (!MODEL) throw new Error("Nenhum modelo de embedding funcionou. Confira a chave da API.");
  }
  batch.forEach((c, j) => {
    c.embedding = embeddings[j].map((v) => Math.round(v * 1e5) / 1e5);
  });
  console.log(`  embeddings ${Math.min(i + BATCH, chunks.length)}/${chunks.length}`);
}

await writeFile(
  OUT_FILE,
  JSON.stringify({ model: MODEL, dimensions: DIMENSIONS, builtAt: new Date().toISOString(), chunks }),
);
console.log(`Índice salvo em ${path.relative(ROOT, OUT_FILE)}`);
