"use client";

import { useEffect, useRef, useState } from "react";
import { useSettings } from "./Settings";

export function Composer({
  onSend,
  onStop,
  busy,
  autoFocus,
}: {
  onSend: (text: string) => void;
  onStop: () => void;
  busy: boolean;
  autoFocus?: boolean;
}) {
  const { t } = useSettings();
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value]);

  function submit() {
    const text = value.trim();
    if (!text || busy) return;
    onSend(text);
    setValue("");
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="flex items-end gap-2 rounded-[28px] border border-[var(--border)] bg-[var(--panel)] p-2 pl-5 shadow-lg shadow-black/20 focus-within:border-[var(--accent)]/50"
    >
      <textarea
        ref={ref}
        rows={1}
        value={value}
        autoFocus={autoFocus}
        maxLength={1500}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder={t.placeholder}
        className="max-h-[200px] flex-1 resize-none bg-transparent py-2.5 text-[15px] outline-none placeholder:text-[var(--muted)]"
      />
      {busy ? (
        <button
          type="button"
          onClick={onStop}
          aria-label={t.stop}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--fg)] text-[var(--bg)] transition hover:opacity-80"
        >
          <span className="h-3.5 w-3.5 rounded-[3px] bg-current" />
        </button>
      ) : (
        <button
          type="submit"
          aria-label={t.send}
          disabled={!value.trim()}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)] transition hover:brightness-110 disabled:opacity-30"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </button>
      )}
    </form>
  );
}
