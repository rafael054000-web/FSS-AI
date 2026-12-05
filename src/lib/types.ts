import type { UIMessage } from "ai";

export type Source = {
  id: string;
  title: string;
  section: string;
  position: string;
  author: string | null;
  videos: { title: string; url: string }[];
};

export type FssUIMessage = UIMessage<never, { sources: { items: Source[] } }>;
