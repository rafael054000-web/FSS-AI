// Limite simples por IP, em memória. Na Vercel cada instância tem a própria
// memória, então é "melhor esforço": protege contra spam básico sem precisar
// de banco. Para um limite global, troque por Upstash Redis (@upstash/ratelimit).

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = Number(process.env.RATE_LIMIT_PER_MINUTE ?? 8);
const MAX_PER_DAY = Number(process.env.RATE_LIMIT_PER_DAY ?? 80);

type Entry = { minute: number[]; dayStart: number; dayCount: number };
const hits = new Map<string, Entry>();

export function checkRateLimit(ip: string): { ok: true } | { ok: false; reason: string } {
  const now = Date.now();
  const e = hits.get(ip) ?? { minute: [], dayStart: now, dayCount: 0 };

  if (now - e.dayStart > 86_400_000) {
    e.dayStart = now;
    e.dayCount = 0;
  }
  e.minute = e.minute.filter((t) => now - t < WINDOW_MS);

  if (e.dayCount >= MAX_PER_DAY) {
    hits.set(ip, e);
    return { ok: false, reason: "Você atingiu o limite diário de perguntas. Volte amanhã!" };
  }
  if (e.minute.length >= MAX_PER_WINDOW) {
    hits.set(ip, e);
    return { ok: false, reason: "Muitas perguntas seguidas. Espera um minutinho e tenta de novo." };
  }

  e.minute.push(now);
  e.dayCount++;
  hits.set(ip, e);

  // limpeza ocasional para não crescer para sempre
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (now - v.dayStart > 86_400_000) hits.delete(k);
  }
  return { ok: true };
}
