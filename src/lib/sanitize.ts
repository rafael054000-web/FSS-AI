import type { ModelMessage } from "ai";

// Limites que protegem a cota grátis da API contra abuso
export const LIMITS = {
  maxBodyBytes: 64_000, // corpo inteiro da requisição
  maxMessages: 12, // histórico enviado ao modelo
  maxQuestionChars: 1_500, // última pergunta do usuário
  maxMessageChars: 4_000, // cada mensagem antiga
  maxTotalChars: 16_000, // histórico inteiro
};

export type CleanMessage = { role: "user" | "assistant"; text: string };

/**
 * Nunca confia no histórico que vem do navegador: aceita só mensagens de
 * usuário/assistente com partes de texto. Descarta arquivos, URLs, ferramentas,
 * dados extras e qualquer papel "system" que alguém tente injetar.
 */
export function sanitizeMessages(input: unknown): CleanMessage[] | null {
  if (!Array.isArray(input)) return null;

  const clean: CleanMessage[] = [];
  for (const raw of input.slice(-LIMITS.maxMessages * 2)) {
    if (!raw || typeof raw !== "object") continue;
    const { role, parts } = raw as { role?: unknown; parts?: unknown };
    if (role !== "user" && role !== "assistant") continue;
    if (!Array.isArray(parts)) continue;

    const text = parts
      .filter((p): p is { type: "text"; text: string } => !!p && p.type === "text" && typeof p.text === "string")
      .map((p) => p.text)
      .join("\n")
      .trim();
    if (text) clean.push({ role, text: text.slice(0, LIMITS.maxMessageChars) });
  }

  let history = clean.slice(-LIMITS.maxMessages);
  // A conversa precisa terminar com uma pergunta do usuário
  if (history.at(-1)?.role !== "user") return null;
  history[history.length - 1] = {
    role: "user",
    text: history[history.length - 1].text.slice(0, LIMITS.maxQuestionChars),
  };

  // Corta mensagens antigas até caber no limite total
  while (history.length > 1 && history.reduce((n, m) => n + m.text.length, 0) > LIMITS.maxTotalChars) {
    history = history.slice(1);
  }
  return history;
}

export function toModelMessages(history: CleanMessage[]): ModelMessage[] {
  return history.map((m) => ({ role: m.role, content: m.text }));
}
