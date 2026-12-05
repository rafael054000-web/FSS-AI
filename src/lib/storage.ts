import type { FssUIMessage } from "./types";

export type Conversation = {
  id: string;
  title: string;
  messages: FssUIMessage[];
  updatedAt: number;
};

const KEY = "fss-ai:conversations:v1";

export function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    // Descarta entradas corrompidas ou editadas à mão para não quebrar a página
    const list = parsed.filter(
      (c): c is Conversation =>
        !!c &&
        typeof c.id === "string" &&
        typeof c.title === "string" &&
        typeof c.updatedAt === "number" &&
        Array.isArray(c.messages) &&
        c.messages.every((m: unknown) => !!m && typeof m === "object" && Array.isArray((m as { parts?: unknown }).parts)),
    );
    return list.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

export function saveConversations(list: Conversation[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    // armazenamento cheio ou bloqueado: segue sem salvar
  }
}

export function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
}

export function titleFrom(text: string) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > 42 ? `${t.slice(0, 42)}…` : t || "New chat";
}
