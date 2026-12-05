"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  dict,
  detectLang,
  HTML_LANG,
  isLang,
  LANGS,
  type Dict,
  type Lang,
  type LangSetting,
  type Theme,
  type ThemeSetting,
} from "@/lib/i18n";
import { SETTINGS_KEY as KEY } from "@/lib/theme-script";

const THEMES: { id: ThemeSetting; swatch: string; ring: string }[] = [
  { id: "system", swatch: "linear-gradient(135deg, #ffffff 50%, #000000 50%)", ring: "transparent" },
  { id: "white", swatch: "#ffffff", ring: "#111111" },
  { id: "black", swatch: "#000000", ring: "#ffffff" },
  { id: "green", swatch: "#0f1412", ring: "#3ddc84" },
];

const THEME_IDS: ThemeSetting[] = ["system", "white", "black", "green"];

type Ctx = {
  /** idioma efetivo (já resolvido quando o usuário escolheu "automático") */
  lang: Lang;
  langSetting: LangSetting;
  themeSetting: ThemeSetting;
  t: Dict;
  setLang: (l: LangSetting) => void;
  setTheme: (t: ThemeSetting) => void;
};
const SettingsContext = createContext<Ctx | null>(null);

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings fora do SettingsProvider");
  return ctx;
}

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "black" : "white";
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [langSetting, setLang] = useState<LangSetting>("auto");
  const [themeSetting, setTheme] = useState<ThemeSetting>("system");
  const [browserLang, setBrowserLang] = useState<Lang>("en");
  const [osTheme, setOsTheme] = useState<Theme>("white");
  const [loaded, setLoaded] = useState(false);

  // Carrega preferências salvas e acompanha o idioma/tema do sistema
  useEffect(() => {
    let saved: { lang?: unknown; theme?: unknown } = {};
    try {
      saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    } catch {}
    /* eslint-disable react-hooks/set-state-in-effect */
    setLang(isLang(saved.lang) ? saved.lang : "auto");
    setTheme(THEME_IDS.includes(saved.theme as ThemeSetting) ? (saved.theme as ThemeSetting) : "system");
    setBrowserLang(detectLang(navigator.languages?.length ? navigator.languages : [navigator.language]));
    setOsTheme(systemTheme());
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => setOsTheme(systemTheme());
    const onLang = () => setBrowserLang(detectLang(navigator.languages));
    mq.addEventListener("change", onScheme);
    window.addEventListener("languagechange", onLang);
    return () => {
      mq.removeEventListener("change", onScheme);
      window.removeEventListener("languagechange", onLang);
    };
  }, []);

  const lang: Lang = langSetting === "auto" ? browserLang : langSetting;
  const theme: Theme = themeSetting === "system" ? osTheme : themeSetting;

  useEffect(() => {
    if (!loaded) return;
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = HTML_LANG[lang];
    try {
      localStorage.setItem(KEY, JSON.stringify({ lang: langSetting, theme: themeSetting }));
    } catch {}
  }, [loaded, lang, theme, langSetting, themeSetting]);

  return (
    <SettingsContext.Provider value={{ lang, langSetting, themeSetting, t: dict[lang], setLang, setTheme }}>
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
  const { t, langSetting, themeSetting, setLang, setTheme } = useSettings();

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
        className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 text-[var(--fg)] shadow-2xl"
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
        <select
          value={langSetting}
          onChange={(e) => setLang(e.target.value as LangSetting)}
          className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--panel)] px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
        >
          <option value="auto">{t.automatic}</option>
          {LANGS.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>

        <p className="mt-5 text-xs font-medium uppercase tracking-wider text-[var(--muted)]">{t.theme}</p>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {THEMES.map((th) => (
            <button
              key={th.id}
              onClick={() => setTheme(th.id)}
              className={`flex flex-col items-center gap-2 rounded-xl border px-3 py-3 text-sm transition ${
                themeSetting === th.id
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] font-medium"
                  : "border-[var(--border)] hover:bg-[var(--hover)]"
              }`}
            >
              <span
                className="h-7 w-7 rounded-full border border-[var(--border)]"
                style={{ background: th.swatch, boxShadow: th.ring === "transparent" ? undefined : `inset 0 0 0 6px ${th.swatch}, inset 0 0 0 14px ${th.ring}` }}
              />
              {t.themes[th.id]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
