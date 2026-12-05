import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
} from "ai";
import { google } from "@ai-sdk/google";
import { retrieve, formatContext, isIndexEmpty } from "@/lib/rag";
import { checkRateLimit } from "@/lib/rate-limit";
import type { FssUIMessage, Source } from "@/lib/types";

export const maxDuration = 30;

// Modelos do plano grátis mudam com o tempo: troque com GEMINI_MODEL se este sair do ar.
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const MAX_HISTORY = 10;
const MAX_INPUT_CHARS = 1500;
const DEV = process.env.NODE_ENV !== "production";

type Lang = "en" | "pt";

const ERRORS: Record<Lang, Record<string, string>> = {
  en: {
    minute: "Too many questions in a row. Wait a minute and try again.",
    daily: "You've reached today's question limit. Come back tomorrow!",
    noKey: "Server is missing GOOGLE_GENERATIVE_AI_API_KEY.",
    empty: "Empty message.",
    stream: "Something went wrong while generating the answer. Try again in a few seconds.",
  },
  pt: {
    minute: "Muitas perguntas seguidas. Espera um minutinho e tenta de novo.",
    daily: "Você atingiu o limite diário de perguntas. Volte amanhã!",
    noKey: "Servidor sem GOOGLE_GENERATIVE_AI_API_KEY configurada.",
    empty: "Mensagem vazia.",
    stream: "Deu ruim ao gerar a resposta. Tenta de novo em alguns segundos.",
  },
};

const LANG_NAME: Record<Lang, string> = { en: "English", pt: "Brazilian Portuguese" };

function systemPrompt(lang: Lang) {
  return `You are FSS AI, a community assistant specialized in the Roblox game FIFA Super Soccer (FSS / SLS).
You are NOT official and have no affiliation with FIFA or the game's developers.
Background: "SLS" stands for Super League Soccer, the game's name before it was acquired by FIFA and renamed FIFA Super Soccer. Treat SLS and FSS as the same game.

How to answer:
- Reply in ${LANG_NAME[lang]} by default. If the user clearly writes in another language, reply in that language.
- The knowledge base below is written in Brazilian Portuguese; translate it naturally when replying in another language.
- Use ONLY the information in the knowledge base excerpts below. Never invent mechanics, numbers, keybinds or names.
- If the excerpts don't cover the question, say so honestly. Only suggest related topics that actually appear in the excerpts below; never claim the base covers something that isn't in them. No guessing.
- Keep community slang untranslated (e.g. wall, perf, on reg / off reg, goaltend, ping) and explain it when helpful.
- When an excerpt has videos and the user asks for an example, clip or video, include the links in markdown.
- If an excerpt has an image (![...](/media/...)) that helps explain, include it in your answer with the same markdown.
- When citing who created a tip, use the author given in the excerpt.
- Use markdown: short lists and **bold** for key points. Be concise.
- Some tips depend on the game version/update; warn about that when the excerpt says so.
- Politely decline topics unrelated to FSS.`;
}

function textOf(m: FssUIMessage): string {
  return m.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join(" ");
}

function describeError(err: unknown, lang: Lang): string {
  const msg = err instanceof Error ? err.message : String(err);
  console.error("[chat] erro:", msg);
  // Em desenvolvimento mostra o erro real para facilitar o debug
  return DEV ? `${ERRORS[lang].stream}\n\n(${msg})` : ERRORS[lang].stream;
}

export async function POST(req: Request) {
  const body: { messages: FssUIMessage[]; lang?: string } = await req.json();
  const lang: Lang = body.lang === "pt" ? "pt" : "en";
  const E = ERRORS[lang];

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = checkRateLimit(ip);
  if (!limit.ok) return new Response(E[limit.reason], { status: 429 });

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) return new Response(E.noKey, { status: 500 });

  const history = body.messages.slice(-MAX_HISTORY);
  const userMsgs = history.filter((m) => m.role === "user");
  const last = userMsgs.at(-1);
  if (!last) return new Response(E.empty, { status: 400 });

  const question = textOf(last).slice(0, MAX_INPUT_CHARS);
  // Inclui a pergunta anterior na busca para entender follow-ups ("e no mobile?")
  const prev = userMsgs.at(-2);
  const searchQuery = prev ? `${textOf(prev).slice(0, 300)}\n${question}` : question;

  if (isIndexEmpty()) console.warn("[chat] índice vazio: rode `npm run index` para a IA usar os manuais");

  let chunks: Awaited<ReturnType<typeof retrieve>> = [];
  try {
    chunks = await retrieve(searchQuery);
  } catch (err) {
    console.error("[chat] falha na busca:", err instanceof Error ? err.message : err);
  }

  const sources: Source[] = chunks.map((c) => ({
    id: c.id,
    title: c.title,
    section: c.section,
    position: c.position,
    author: c.author,
    videos: c.videos,
  }));

  const stream = createUIMessageStream<FssUIMessage>({
    execute: async ({ writer }) => {
      writer.write({ type: "start" });
      if (sources.length) {
        writer.write({ type: "data-sources", id: "sources", data: { items: sources } });
      }

      const result = streamText({
        model: google(MODEL),
        system: `${systemPrompt(lang)}\n\n# Knowledge base (most relevant excerpts)\n\n${formatContext(chunks)}`,
        messages: await convertToModelMessages(history),
        temperature: 0.3,
      });

      writer.merge(
        toUIMessageStream({ stream: result.stream, sendStart: false, onError: (e) => describeError(e, lang) }),
      );
    },
    onError: (e) => describeError(e, lang),
  });

  return createUIMessageStreamResponse({ stream });
}
