"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { FssUIMessage, Source } from "@/lib/types";
import { Logo } from "./Logo";
import { useSettings } from "./Settings";

function textOf(m: FssUIMessage) {
  return m.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("");
}

function sourcesOf(m: FssUIMessage): Source[] {
  const part = m.parts.find((p) => p.type === "data-sources");
  return part && part.type === "data-sources" ? part.data.items : [];
}

export function Message({ message, streaming }: { message: FssUIMessage; streaming: boolean }) {
  const { t } = useSettings();
  const text = textOf(message);
  const [showSources, setShowSources] = useState(false);

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap rounded-3xl bg-[var(--bubble)] px-5 py-3 text-[15px] leading-relaxed">
          {text}
        </div>
      </div>
    );
  }

  const sources = sourcesOf(message);

  return (
    <div className="flex gap-4">
      <div className="mt-1 shrink-0">
        <Logo size={28} />
      </div>
      <div className="min-w-0 flex-1">
        {text ? (
          <div className="prose-fss">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ href, children }) => (
                  <a href={href} target="_blank" rel="noopener noreferrer nofollow">
                    {children}
                  </a>
                ),
                // Só mostra imagens do próprio site (/media/...): bloqueia rastreadores e
                // imagens externas que alguém tente fazer a IA colocar na resposta
                img: ({ src, alt }) =>
                  typeof src === "string" && /^\/media\/[\w.-]+$/.test(src) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt={alt ?? ""} loading="lazy" />
                  ) : (
                    <span className="text-[var(--muted)]">[{alt || "image"}]</span>
                  ),
              }}
            >
              {text}
            </ReactMarkdown>
          </div>
        ) : streaming ? (
          <Thinking />
        ) : null}

        {!streaming && text && (
          <>
            <div className="mt-3 flex items-center gap-1">
              <CopyButton text={text} />
              {sources.length > 0 && (
                <button
                  onClick={() => setShowSources((o) => !o)}
                  className="rounded-lg px-2 py-1 text-xs text-[var(--muted)] transition hover:bg-[var(--hover)] hover:text-[var(--fg)]"
                >
                  {showSources ? t.hideSources : t.sources(sources.length)}
                </button>
              )}
            </div>
            {showSources && <Sources items={sources} />}
          </>
        )}
      </div>
    </div>
  );
}

function Thinking() {
  const { t } = useSettings();
  return (
    <div className="flex h-7 items-center gap-1.5" aria-label={t.thinking}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-2 w-2 animate-bounce rounded-full bg-[var(--accent)]"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const { t } = useSettings();
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="rounded-lg px-2 py-1 text-xs text-[var(--muted)] transition hover:bg-[var(--hover)] hover:text-[var(--fg)]"
    >
      {done ? t.copied : t.copy}
    </button>
  );
}

function Sources({ items }: { items: Source[] }) {
  const { t } = useSettings();
  return (
    <div>
      {(
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {items.map((s, i) => (
            <li key={s.id} className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-[var(--muted)]">[{i + 1}]</span>
                <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--accent)]">
                  {t.positions[s.position] ?? s.position}
                </span>
              </div>
              <p className="mt-1.5 font-medium text-[var(--fg)]">{s.title}</p>
              <p className="text-[var(--muted)]">
                {s.section}
                {s.author ? ` · ${t.by} ${s.author}` : ""}
              </p>
              {s.videos.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                  {s.videos.map((v) => (
                    <a key={v.url} href={v.url} target="_blank" rel="noreferrer" className="text-[var(--accent)] hover:underline">
                      ▶ {v.title}
                    </a>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
