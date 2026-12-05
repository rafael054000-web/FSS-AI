"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { dict, LANGS, type Dict, type Lang, type Theme } from "@/lib/i18n";
import { SETTINGS_KEY as KEY } from "@/lib/theme-script";
const THEMES: { id: Theme; swatch: string; ring: string }[] = [
  { id: "green", swatch: "#0f1412", ring: "#3ddc84" },
  { id: "black", swatch: "#000000", ring: "#ffffff" },
  { id: "white", swatch: "#ffffff", ring: "#111111" },
];

type Ctx = { lang: Lang; theme: Theme; t: Dict; setLang: (l: Lang) => void; setTheme: (t: Theme) => void };
const SettingsContext = createContext<Ctx | null>(null);

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings fora do SettingsProvider");
  return ctx;
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");
  const [theme, setTheme] = useState<Theme>("white");

  useEffect(() => {
    let saved: Partial<{ lang: Lang; theme: Theme }> = {};
    try {
      saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLang(saved.lang ?? "en");
    setTheme(saved.theme ?? "white");
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    try {
      localStorage.setItem(KEY, JSON.stringify({ lang, theme }));
    } catch {}
  }, [lang, theme]);

  return (
    <SettingsContext.Provider value={{ lang, theme, t: dict[lang], setLang, setTheme }}>
      {children}
    </SettingsContext.Provider>
  );
}


export function SettingsButton({ className = "" }: { className?: string }) {
  const { t } = useSettings();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label={t.settings}
        title={t.settings}
        className={`rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--hover)] hover:text-[var(--fg)] ${className}`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
        </svg>
      </button>
      {/* portal: a sidebar usa transform, o que quebraria o position: fixed */}
      {open && createPortal(<SettingsDialog onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function SettingsDialog({ onClose }: { onClose: () => void }) {
  const { t, lang, theme, setLang, setTheme } = useSettings();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.settings}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 text-[var(--fg)] shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">{t.settings}</h2>
          <button onClick={onClose} aria-label={t.close} className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--hover)]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="mt-5 text-xs font-medium uppercase tracking-wider text-[var(--muted)]">{t.language}</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {LANGS.map((l) => (
            <button
              key={l.id}
              onClick={() => setLang(l.id)}
              className={`rounded-xl border px-3 py-2.5 text-sm transition ${
                lang === l.id
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] font-medium"
                  : "border-[var(--border)] hover:bg-[var(--hover)]"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>

        <p className="mt-5 text-xs font-medium uppercase tracking-wider text-[var(--muted)]">{t.theme}</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {THEMES.map((th) => (
            <button
              key={th.id}
              onClick={() => setTheme(th.id)}
              className={`flex flex-col items-center gap-2 rounded-xl border px-3 py-3 text-sm transition ${
                theme === th.id
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] font-medium"
                  : "border-[var(--border)] hover:bg-[var(--hover)]"
              }`}
            >
              <span
                className="h-7 w-7 rounded-full border border-[var(--border)]"
                style={{ background: th.swatch, boxShadow: `inset 0 0 0 6px ${th.swatch}, inset 0 0 0 14px ${th.ring}` }}
              />
              {t.themes[th.id]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
