import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
} from "ai";
import { google } from "@ai-sdk/google";
import { retrieve, formatContext } from "@/lib/rag";
import { checkRateLimit } from "@/lib/rate-limit";
import type { FssUIMessage, Source } from "@/lib/types";

export const maxDuration = 30;

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const MAX_HISTORY = 10;
const MAX_INPUT_CHARS = 1500;

const SYSTEM = `Você é a FSS AI, uma assistente da comunidade especializada no jogo FIFA Super Soccer (FSS / SLS) do Roblox.
Você NÃO é oficial e não tem afiliação com a FIFA nem com os desenvolvedores do jogo.

Como responder:
- Responda no idioma do usuário (padrão: português do Brasil), num tom direto e amigável de quem joga e conhece a comunidade.
- Use SOMENTE as informações dos trechos da base de conhecimento abaixo. Não invente mecânicas, números, atalhos ou nomes.
- Se a base não cobrir a pergunta, diga isso com honestidade e sugira algo próximo que a base cobre. Nada de chute.
- Mantenha os termos da comunidade (wall, perf, on reg / off reg, TP air, TP GT, goaltend, screen delay, ping, HB etc.) e explique-os quando ajudar.
- Quando um trecho tiver vídeos e o usuário pedir exemplo, clipe ou vídeo, inclua os links em markdown.
- Se um trecho tiver uma imagem (![...](/media/...)) que ajude a explicar, inclua-a na resposta com o mesmo markdown.
- Se citar quem criou uma dica, use o autor indicado no trecho.
- Use markdown: listas curtas e **negrito** nos pontos-chave. Seja objetivo.
- Algumas dicas dependem da versão/update do jogo; se o trecho indicar isso, avise.
- Recuse educadamente assuntos que não tenham relação com o FSS.`;

function textOf(m: FssUIMessage): string {
  return m.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join(" ");
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = checkRateLimit(ip);
  if (!limit.ok) return new Response(limit.reason, { status: 429 });

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return new Response("Servidor sem GOOGLE_GENERATIVE_AI_API_KEY configurada.", { status: 500 });
  }

  const { messages }: { messages: FssUIMessage[] } = await req.json();
  const history = messages.slice(-MAX_HISTORY);
  const userMsgs = history.filter((m) => m.role === "user");
  const last = userMsgs.at(-1);
  if (!last) return new Response("Mensagem vazia.", { status: 400 });

  const question = textOf(last).slice(0, MAX_INPUT_CHARS);
  // Inclui a pergunta anterior na busca para entender follow-ups ("e no mobile?")
  const prev = userMsgs.at(-2);
  const searchQuery = prev ? `${textOf(prev).slice(0, 300)}\n${question}` : question;

  let chunks: Awaited<ReturnType<typeof retrieve>> = [];
  try {
    chunks = await retrieve(searchQuery);
  } catch (err) {
    console.error("Falha na busca:", err);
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
        system: `${SYSTEM}\n\n# Base de conhecimento (trechos mais relevantes)\n\n${formatContext(chunks)}`,
        messages: await convertToModelMessages(history),
        temperature: 0.3,
      });

      writer.merge(toUIMessageStream({ stream: result.stream, sendStart: false }));
    },
    onError: (err) => {
      console.error(err);
      return "Deu ruim ao gerar a resposta. Tenta de novo em alguns segundos.";
    },
  });

  return createUIMessageStreamResponse({ stream });
}
