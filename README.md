# FSS AI

An AI assistant (RAG) built on the **FIFA Super Soccer** (Roblox) community guides: attack, midfield, defense and goalkeeping. ChatGPT-style interface in English and Portuguese, three themes, zero cost, hosted on Vercel.

> Community project, not affiliated with FIFA or the game's developers.

## How it works

```
Discord ──export──▶ raw/*.json ──curation──▶ content/*.md ──embeddings──▶ src/data/index.json
                                                                                  │
Question ─▶ /api/chat ─▶ embed the question ─▶ top-k by cosine similarity ────────┘
                              │
                              └─▶ Gemini answers using only the retrieved excerpts (+ sources and videos)
```

- **No database:** the knowledge base is small, so the vectors live in a versioned JSON file and search runs in memory (cosine similarity).
- **Chat history** is stored in the browser's `localStorage`, with no login.
- **Per-IP rate limit** protects the free API quota.
- **i18n + themes:** English / Português and Green / Black / White, chosen from the gear icon and saved in the browser.
- The knowledge base is written in Portuguese; the model replies in the user's language.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Vercel AI SDK · Google Gemini (chat + embeddings)

## Running locally

```bash
npm install
cp .env.example .env.local       # add your GOOGLE_GENERATIVE_AI_API_KEY
npm run index                    # builds src/data/index.json from content/
npm run dev
```

Free Gemini key: https://aistudio.google.com/apikey

## Updating the knowledge base

1. `npm run export:discord` exports the channels to `raw/` (needs `DISCORD_TOKEN` in `.env`)
2. Edit or add files in `content/<position>/*.md` (frontmatter: `title`, `position`, `author`)
3. Run `npm run index` and commit `src/data/index.json`

Each `## ` section becomes a searchable excerpt. YouTube links inside a section show up as videos in the sources.

## Deploy

Import the repository on Vercel and add `GOOGLE_GENERATIVE_AI_API_KEY` as an environment variable. Every push to `main` triggers a new deploy.
