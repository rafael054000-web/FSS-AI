# FSS AI

Assistente com IA (RAG) treinado nos manuais da comunidade do **FIFA Super Soccer** (Roblox): ataque, meio-campo, defesa e goleiro. Interface no estilo ChatGPT, custo zero, hospedado na Vercel.

> Projeto da comunidade, sem afiliação com a FIFA ou com os desenvolvedores do jogo.

## Como funciona

```
Discord ──export──▶ raw/*.json ──curadoria──▶ content/*.md ──embeddings──▶ src/data/index.json
                                                                                  │
Pergunta ─▶ /api/chat ─▶ embedding da pergunta ─▶ top-k por similaridade ─────────┘
                              │
                              └─▶ Gemini responde só com os trechos encontrados (+ fontes e vídeos)
```

- **Sem banco de dados:** a base é pequena, então os vetores ficam num JSON versionado e a busca é feita em memória (similaridade de cosseno).
- **Histórico** salvo no `localStorage` do navegador, sem login.
- **Limite por IP** para proteger a cota gratuita da API.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Vercel AI SDK · Google Gemini (chat + `gemini-embedding-001`)

## Rodando localmente

```bash
npm install
cp .env.example .env.local       # coloque sua GOOGLE_GENERATIVE_AI_API_KEY
npm run index                    # gera src/data/index.json a partir de content/
npm run dev
```

Chave grátis do Gemini: https://aistudio.google.com/apikey

## Atualizando a base

1. `npm run export:discord`: exporta os canais para `raw/` (precisa de `DISCORD_TOKEN` no `.env`)
2. Edite ou crie arquivos em `content/<posição>/*.md` (frontmatter: `title`, `position`, `author`)
3. `npm run index` e faça commit do `src/data/index.json`

Cada seção `## ` de um arquivo vira um trecho pesquisável. Links do YouTube dentro da seção aparecem como vídeos nas fontes.

## Deploy

Importe o repositório na Vercel e adicione `GOOGLE_GENERATIVE_AI_API_KEY` nas variáveis de ambiente. Cada push na `main` gera um deploy novo.
