"use client";

import { useEffect, useRef } from "react";
import { useChat } from "@ai-sdk/react";
import type { FssUIMessage } from "@/lib/types";
import { Message } from "./Message";
import { Composer } from "./Composer";
import { Logo } from "./Logo";
import { useSettings } from "./Settings";

export function ChatView({
  id,
  initialMessages,
  onMessagesChange,
}: {
  id: string;
  initialMessages: FssUIMessage[];
  onMessagesChange: (id: string, messages: FssUIMessage[]) => void;
}) {
  const { messages, sendMessage, status, stop, error, regenerate, clearError } = useChat<FssUIMessage>({
    id,
    messages: initialMessages,
  });

  const { t, lang } = useSettings();
  const busy = status === "submitted" || status === "streaming";
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "ready" || status === "error") onMessagesChange(id, messages);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, messages.length]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: busy ? "auto" : "smooth" });
  }, [messages, busy]);

  const send = (text: string) => {
    clearError();
    sendMessage({ text }, { body: { lang } });
  };

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-4 pb-10">
        <Logo size={52} />
        <h1 className="mt-5 text-center text-2xl font-semibold tracking-tight sm:text-3xl">
          {t.heroTitle}
        </h1>
        <p className="mt-2 text-center text-sm text-[var(--muted)]">
          {t.heroSubtitle}
        </p>
        <div className="mt-8 w-full max-w-2xl">
          <Composer onSend={send} onStop={stop} busy={busy} autoFocus />
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {t.suggestions.map((s) => (
              <button
                key={s.title}
                onClick={() => send(`${s.title} ${s.sub}?`)}
                className="rounded-2xl border border-[var(--border)] px-4 py-3 text-left transition hover:bg-[var(--hover)]"
              >
                <span className="block text-sm font-medium">{s.title}</span>
                <span className="block text-sm text-[var(--muted)]">{s.sub}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-8">
          {messages.map((m, i) => (
            <Message key={m.id} message={m} streaming={busy && i === messages.length - 1} />
          ))}
          {status === "submitted" && messages.at(-1)?.role === "user" && (
            <Message message={{ id: "pending", role: "assistant", parts: [] }} streaming />
          )}
          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error.message || t.genericError}{" "}
              <button onClick={() => regenerate({ body: { lang } })} className="ml-1 underline">
                {t.retry}
              </button>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>
      <div className="mx-auto w-full max-w-3xl px-4 pb-4">
        <Composer onSend={send} onStop={stop} busy={busy} autoFocus />
        <p className="mt-2 text-center text-[11px] text-[var(--muted)]">
          {t.footer}
        </p>
      </div>
    </div>
  );
}
