export const LANG_IDS = ["en", "pt", "es", "fr", "de", "it", "ja"] as const;
export type Lang = (typeof LANG_IDS)[number];
export type LangSetting = Lang | "auto";

export type Theme = "green" | "black" | "white";
export type ThemeSetting = Theme | "system";

export const LANGS: { id: Lang; label: string }[] = [
  { id: "en", label: "English" },
  { id: "pt", label: "Português" },
  { id: "es", label: "Español" },
  { id: "fr", label: "Français" },
  { id: "de", label: "Deutsch" },
  { id: "it", label: "Italiano" },
  { id: "ja", label: "日本語" },
];

export const HTML_LANG: Record<Lang, string> = {
  en: "en",
  pt: "pt-BR",
  es: "es",
  fr: "fr",
  de: "de",
  it: "it",
  ja: "ja",
};

export function isLang(v: unknown): v is Lang {
  return typeof v === "string" && (LANG_IDS as readonly string[]).includes(v);
}

/** Escolhe o idioma a partir das preferências do navegador (ex.: "pt-BR" → "pt"). */
export function detectLang(preferred: readonly string[] | undefined): Lang {
  for (const tag of preferred ?? []) {
    const base = tag.toLowerCase().split("-")[0];
    if (isLang(base)) return base;
  }
  return "en";
}

type Suggestion = { title: string; sub: string };

const en = {
  newChat: "New chat",
  chats: "Chats",
  deleteChat: "Delete chat",
  openMenu: "Open menu",
  settings: "Settings",
  close: "Close",
  language: "Language",
  automatic: "Automatic",
  theme: "Theme",
  themes: { system: "System", white: "White", black: "Black", green: "Green" } as Record<ThemeSetting, string>,
  disclaimer:
    "Community project, not affiliated with FIFA or the FIFA Super Soccer developers. Chats are saved only in your browser.",
  heroTitle: "What do you want to learn in FSS?",
  heroSubtitle: "Community guides for attack, midfield, defense and goalkeeping, in a chat.",
  placeholder: "Ask about attack, defense, goalkeeping, midfield…",
  send: "Send",
  stop: "Stop",
  thinking: "Thinking",
  copy: "Copy",
  copied: "Copied ✓",
  sources: (n: number) => `Sources (${n})`,
  hideSources: "Hide sources",
  by: "by",
  retry: "Try again",
  genericError: "Something went wrong.",
  footer: "FSS AI can make mistakes. Tips may change with game updates.",
  positions: {
    atk: "Attack",
    cm: "Midfield",
    def: "Defense",
    gk: "Goalkeeper",
    aulas: "Lessons",
    geral: "General",
  } as Record<string, string>,
  suggestions: [
    { title: "How to avoid getting perfed", sub: "when attacking, on reg" },
    { title: "Goalkeeper positioning", sub: "and dive timing" },
    { title: "What is TP Air", sub: "and how to do it" },
    { title: "How many lines for goaltending", sub: "based on my ping" },
  ] as Suggestion[],
};

export type Dict = typeof en;

const pt: Dict = {
  newChat: "Nova conversa",
  chats: "Conversas",
  deleteChat: "Apagar conversa",
  openMenu: "Abrir menu",
  settings: "Configurações",
  close: "Fechar",
  language: "Idioma",
  automatic: "Automático",
  theme: "Tema",
  themes: { system: "Sistema", white: "Branco", black: "Preto", green: "Verde" },
  disclaimer:
    "Projeto da comunidade, sem afiliação com a FIFA ou com os desenvolvedores do FIFA Super Soccer. As conversas ficam salvas só no seu navegador.",
  heroTitle: "O que você quer aprender no FSS?",
  heroSubtitle: "Manuais da comunidade de ataque, meio-campo, defesa e goleiro, num chat.",
  placeholder: "Pergunte sobre ataque, defesa, goleiro, meio-campo…",
  send: "Enviar",
  stop: "Parar",
  thinking: "Pensando",
  copy: "Copiar",
  copied: "Copiado ✓",
  sources: (n) => `Fontes (${n})`,
  hideSources: "Ocultar fontes",
  by: "por",
  retry: "Tentar de novo",
  genericError: "Algo deu errado.",
  footer: "A FSS AI pode errar. Dicas podem mudar com updates do jogo.",
  positions: { atk: "Ataque", cm: "Meio-campo", def: "Defesa", gk: "Goleiro", aulas: "Aulas", geral: "Geral" },
  suggestions: [
    { title: "Como não tomar perf", sub: "no ataque, on reg" },
    { title: "Posicionamento de goleiro", sub: "e timing de dive" },
    { title: "O que é TP Air", sub: "e como fazer" },
    { title: "Quantas linhas no goaltend", sub: "de acordo com meu ping" },
  ],
};

const es: Dict = {
  newChat: "Nuevo chat",
  chats: "Chats",
  deleteChat: "Eliminar chat",
  openMenu: "Abrir menú",
  settings: "Ajustes",
  close: "Cerrar",
  language: "Idioma",
  automatic: "Automático",
  theme: "Tema",
  themes: { system: "Sistema", white: "Blanco", black: "Negro", green: "Verde" },
  disclaimer:
    "Proyecto de la comunidad, sin afiliación con la FIFA ni con los desarrolladores de FIFA Super Soccer. Los chats se guardan solo en tu navegador.",
  heroTitle: "¿Qué quieres aprender en FSS?",
  heroSubtitle: "Guías de la comunidad de ataque, mediocampo, defensa y portería, en un chat.",
  placeholder: "Pregunta sobre ataque, defensa, portería, mediocampo…",
  send: "Enviar",
  stop: "Detener",
  thinking: "Pensando",
  copy: "Copiar",
  copied: "Copiado ✓",
  sources: (n) => `Fuentes (${n})`,
  hideSources: "Ocultar fuentes",
  by: "por",
  retry: "Reintentar",
  genericError: "Algo salió mal.",
  footer: "FSS AI puede equivocarse. Los consejos pueden cambiar con las actualizaciones del juego.",
  positions: { atk: "Ataque", cm: "Mediocampo", def: "Defensa", gk: "Portero", aulas: "Clases", geral: "General" },
  suggestions: [
    { title: "Cómo evitar el perf", sub: "al atacar, on reg" },
    { title: "Posicionamiento del portero", sub: "y timing del dive" },
    { title: "Qué es el TP Air", sub: "y cómo hacerlo" },
    { title: "Cuántas líneas para el goaltend", sub: "según mi ping" },
  ],
};

const fr: Dict = {
  newChat: "Nouveau chat",
  chats: "Discussions",
  deleteChat: "Supprimer la discussion",
  openMenu: "Ouvrir le menu",
  settings: "Paramètres",
  close: "Fermer",
  language: "Langue",
  automatic: "Automatique",
  theme: "Thème",
  themes: { system: "Système", white: "Blanc", black: "Noir", green: "Vert" },
  disclaimer:
    "Projet communautaire, sans affiliation avec la FIFA ni avec les développeurs de FIFA Super Soccer. Les discussions sont enregistrées uniquement dans votre navigateur.",
  heroTitle: "Qu'est-ce que tu veux apprendre sur FSS ?",
  heroSubtitle: "Les guides de la communauté pour l'attaque, le milieu, la défense et les gardiens, dans un chat.",
  placeholder: "Pose une question sur l'attaque, la défense, les gardiens, le milieu…",
  send: "Envoyer",
  stop: "Arrêter",
  thinking: "Réflexion",
  copy: "Copier",
  copied: "Copié ✓",
  sources: (n) => `Sources (${n})`,
  hideSources: "Masquer les sources",
  by: "par",
  retry: "Réessayer",
  genericError: "Une erreur s'est produite.",
  footer: "FSS AI peut se tromper. Les conseils peuvent changer avec les mises à jour du jeu.",
  positions: { atk: "Attaque", cm: "Milieu", def: "Défense", gk: "Gardien", aulas: "Cours", geral: "Général" },
  suggestions: [
    { title: "Comment éviter le perf", sub: "en attaque, on reg" },
    { title: "Placement du gardien", sub: "et timing du dive" },
    { title: "C'est quoi le TP Air", sub: "et comment le faire" },
    { title: "Combien de lignes pour le goaltend", sub: "selon mon ping" },
  ],
};

const de: Dict = {
  newChat: "Neuer Chat",
  chats: "Chats",
  deleteChat: "Chat löschen",
  openMenu: "Menü öffnen",
  settings: "Einstellungen",
  close: "Schließen",
  language: "Sprache",
  automatic: "Automatisch",
  theme: "Design",
  themes: { system: "System", white: "Weiß", black: "Schwarz", green: "Grün" },
  disclaimer:
    "Community-Projekt, nicht mit der FIFA oder den Entwicklern von FIFA Super Soccer verbunden. Chats werden nur in deinem Browser gespeichert.",
  heroTitle: "Was willst du in FSS lernen?",
  heroSubtitle: "Community-Guides für Angriff, Mittelfeld, Abwehr und Torwart, in einem Chat.",
  placeholder: "Frag nach Angriff, Abwehr, Torwart, Mittelfeld…",
  send: "Senden",
  stop: "Stopp",
  thinking: "Denkt nach",
  copy: "Kopieren",
  copied: "Kopiert ✓",
  sources: (n) => `Quellen (${n})`,
  hideSources: "Quellen ausblenden",
  by: "von",
  retry: "Erneut versuchen",
  genericError: "Etwas ist schiefgelaufen.",
  footer: "FSS AI kann Fehler machen. Tipps können sich mit Spielupdates ändern.",
  positions: { atk: "Angriff", cm: "Mittelfeld", def: "Abwehr", gk: "Torwart", aulas: "Lektionen", geral: "Allgemein" },
  suggestions: [
    { title: "Wie man Perf vermeidet", sub: "im Angriff, on reg" },
    { title: "Torwart-Positionierung", sub: "und Dive-Timing" },
    { title: "Was ist TP Air", sub: "und wie macht man es" },
    { title: "Wie viele Linien beim Goaltend", sub: "je nach meinem Ping" },
  ],
};

const it: Dict = {
  newChat: "Nuova chat",
  chats: "Chat",
  deleteChat: "Elimina chat",
  openMenu: "Apri menu",
  settings: "Impostazioni",
  close: "Chiudi",
  language: "Lingua",
  automatic: "Automatica",
  theme: "Tema",
  themes: { system: "Sistema", white: "Bianco", black: "Nero", green: "Verde" },
  disclaimer:
    "Progetto della community, senza affiliazione con la FIFA o con gli sviluppatori di FIFA Super Soccer. Le chat sono salvate solo nel tuo browser.",
  heroTitle: "Cosa vuoi imparare su FSS?",
  heroSubtitle: "Guide della community per attacco, centrocampo, difesa e portiere, in una chat.",
  placeholder: "Chiedi di attacco, difesa, portiere, centrocampo…",
  send: "Invia",
  stop: "Ferma",
  thinking: "Sto pensando",
  copy: "Copia",
  copied: "Copiato ✓",
  sources: (n) => `Fonti (${n})`,
  hideSources: "Nascondi fonti",
  by: "di",
  retry: "Riprova",
  genericError: "Qualcosa è andato storto.",
  footer: "FSS AI può sbagliare. I consigli possono cambiare con gli aggiornamenti del gioco.",
  positions: { atk: "Attacco", cm: "Centrocampo", def: "Difesa", gk: "Portiere", aulas: "Lezioni", geral: "Generale" },
  suggestions: [
    { title: "Come evitare il perf", sub: "in attacco, on reg" },
    { title: "Posizionamento del portiere", sub: "e timing del dive" },
    { title: "Cos'è il TP Air", sub: "e come si fa" },
    { title: "Quante linee per il goaltend", sub: "in base al mio ping" },
  ],
};

const ja: Dict = {
  newChat: "新しいチャット",
  chats: "チャット",
  deleteChat: "チャットを削除",
  openMenu: "メニューを開く",
  settings: "設定",
  close: "閉じる",
  language: "言語",
  automatic: "自動",
  theme: "テーマ",
  themes: { system: "システム", white: "ホワイト", black: "ブラック", green: "グリーン" },
  disclaimer:
    "コミュニティプロジェクトです。FIFA および FIFA Super Soccer の開発者とは関係ありません。チャットはお使いのブラウザにのみ保存されます。",
  heroTitle: "FSS で何を学びたいですか？",
  heroSubtitle: "攻撃・中盤・守備・ゴールキーパーのコミュニティガイドをチャットで。",
  placeholder: "攻撃、守備、GK、中盤について質問…",
  send: "送信",
  stop: "停止",
  thinking: "考え中",
  copy: "コピー",
  copied: "コピーしました ✓",
  sources: (n) => `出典 (${n})`,
  hideSources: "出典を隠す",
  by: "作成:",
  retry: "もう一度",
  genericError: "エラーが発生しました。",
  footer: "FSS AI は間違えることがあります。ゲームのアップデートでコツが変わる場合があります。",
  positions: { atk: "攻撃", cm: "中盤", def: "守備", gk: "ゴールキーパー", aulas: "レッスン", geral: "一般" },
  suggestions: [
    { title: "パーフを避ける方法", sub: "攻撃時、on reg" },
    { title: "GK のポジショニング", sub: "とダイブのタイミング" },
    { title: "TP Air とは", sub: "やり方も" },
    { title: "ゴールテンドは何ライン？", sub: "自分の ping に合わせて" },
  ],
};

export const dict: Record<Lang, Dict> = { en, pt, es, fr, de, it, ja };
