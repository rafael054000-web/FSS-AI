export type Lang = "en" | "pt";
export type Theme = "green" | "black" | "white";

export const LANGS: { id: Lang; label: string }[] = [
  { id: "en", label: "English" },
  { id: "pt", label: "Português" },
];

const en = {
  newChat: "New chat",
  chats: "Chats",
  deleteChat: "Delete chat",
  openMenu: "Open menu",
  settings: "Settings",
  close: "Close",
  language: "Language",
  theme: "Theme",
  themes: { green: "Green", black: "Black", white: "White" } as Record<Theme, string>,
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
  positions: { atk: "Attack", cm: "Midfield", def: "Defense", gk: "Goalkeeper", aulas: "Lessons", geral: "General" } as Record<string, string>,
  suggestions: [
    { title: "How to avoid getting perfed", sub: "when attacking, on reg" },
    { title: "Goalkeeper positioning", sub: "and dive timing" },
    { title: "What is TP Air", sub: "and how to do it" },
    { title: "How many lines for goaltending", sub: "based on my ping" },
  ],
};

const pt: typeof en = {
  newChat: "Nova conversa",
  chats: "Conversas",
  deleteChat: "Apagar conversa",
  openMenu: "Abrir menu",
  settings: "Configurações",
  close: "Fechar",
  language: "Idioma",
  theme: "Tema",
  themes: { green: "Verde", black: "Preto", white: "Branco" },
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
  sources: (n: number) => `Fontes (${n})`,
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

export const dict = { en, pt };
export type Dict = typeof en;
