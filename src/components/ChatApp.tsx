"use client";

import { useCallback, useEffect, useState } from "react";
import type { FssUIMessage } from "@/lib/types";
import { type Conversation, loadConversations, newId, saveConversations, titleFrom } from "@/lib/storage";
import { ChatView } from "./ChatView";
import { Logo } from "./Logo";
import { SettingsButton, useSettings } from "./Settings";

export function ChatApp() {
  const { t } = useSettings();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [loaded, setLoaded] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    // localStorage só existe no navegador
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConversations(loadConversations());
    setActiveId(newId());
    setLoaded(true);
  }, []);

  const active = conversations.find((c) => c.id === activeId);

  const handleMessagesChange = useCallback((id: string, messages: FssUIMessage[]) => {
    if (!messages.length) return;
    setConversations((prev) => {
      const firstUser = messages.find((m) => m.role === "user");
      const firstText = firstUser?.parts.find((p) => p.type === "text");
      const existing = prev.find((c) => c.id === id);
      const updated: Conversation = {
        id,
        title: existing?.title ?? titleFrom(firstText && firstText.type === "text" ? firstText.text : ""),
        messages,
        updatedAt: Date.now(),
      };
      const next = [updated, ...prev.filter((c) => c.id !== id)];
      saveConversations(next);
      return next;
    });
  }, []);

  function newChat() {
    setActiveId(newId());
    setSidebarOpen(false);
  }

  function remove(id: string) {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      saveConversations(next);
      return next;
    });
    if (id === activeId) setActiveId(newId());
  }

  return (
    <div className="flex h-dvh overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-72 flex-col border-r border-[var(--border)] bg-[var(--sidebar)] transition-transform md:static md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-2.5 px-4 pb-3 pt-4">
          <Logo />
          <span className="text-lg font-semibold tracking-tight">FSS AI</span>
          <span className="ml-auto rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[var(--muted)]">
            beta
          </span>
        </div>

        <div className="px-3">
          <button
            onClick={newChat}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-[var(--hover)]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {t.newChat}
          </button>
        </div>

        <nav className="mt-3 flex-1 overflow-y-auto px-3">
          {conversations.length > 0 && <p className="px-3 pb-1 text-xs text-[var(--muted)]">{t.chats}</p>}
          {conversations.map((c) => (
            <div
              key={c.id}
              className={`group flex items-center rounded-xl transition ${
                c.id === activeId ? "bg-[var(--hover)]" : "hover:bg-[var(--hover)]"
              }`}
            >
              <button
                onClick={() => {
                  setActiveId(c.id);
                  setSidebarOpen(false);
                }}
                className="flex-1 truncate px-3 py-2 text-left text-sm"
              >
                {c.title}
              </button>
              <button
                onClick={() => remove(c.id)}
                aria-label={t.deleteChat}
                className="mr-1 rounded-lg p-1.5 text-[var(--muted)] opacity-0 transition hover:text-red-400 group-hover:opacity-100"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
                </svg>
              </button>
            </div>
          ))}
        </nav>

        <div className="flex items-start gap-2 border-t border-[var(--border)] px-3 py-3">
          <p className="flex-1 px-1 text-[11px] leading-relaxed text-[var(--muted)]">{t.disclaimer}</p>
          <SettingsButton className="shrink-0" />
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-20 bg-black/50 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 px-3 py-2 md:hidden">
          <button onClick={() => setSidebarOpen(true)} aria-label={t.openMenu} className="rounded-lg p-2 hover:bg-[var(--hover)]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <span className="font-semibold">FSS AI</span>
          <SettingsButton className="ml-auto" />
          <button onClick={newChat} aria-label={t.newChat} className=" rounded-lg p-2 hover:bg-[var(--hover)]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </header>

        {loaded && activeId && (
          <ChatView
            key={activeId}
            id={activeId}
            initialMessages={active?.messages ?? []}
            onMessagesChange={handleMessagesChange}
          />
        )}
      </main>
    </div>
  );
}
