import { embed, cosineSimilarity } from "ai";
import { google } from "@ai-sdk/google";
import index from "@/data/index.json";

export type Chunk = {
  id: string;
  file: string;
  title: string;
  section: string;
  position: string;
  author: string | null;
  text: string;
  videos: { title: string; url: string }[];
  embedding: number[];
};

type Index = {
  model: string;
  dimensions: number;
  builtAt: string | null;
  chunks: Chunk[];
};

const data = index as Index;

export const EMBEDDING_MODEL = data.model || "gemini-embedding-001";
export const EMBEDDING_DIMENSIONS = data.dimensions || 768;

export const isIndexEmpty = () => data.chunks.length === 0;

export type Retrieved = Omit<Chunk, "embedding"> & { score: number };

/** Busca os trechos da base mais parecidos com a pergunta. */
export async function retrieve(query: string, k = 6, minScore = 0.45): Promise<Retrieved[]> {
  if (!data.chunks.length) return [];

  const { embedding } = await embed({
    model: google.embeddingModel(EMBEDDING_MODEL),
    value: query,
    providerOptions: {
      google: { taskType: "RETRIEVAL_QUERY", outputDimensionality: EMBEDDING_DIMENSIONS },
    },
  });

  return data.chunks
    .map(({ embedding: e, ...rest }) => ({ ...rest, score: cosineSimilarity(embedding, e) }))
    .filter((c) => c.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

export function formatContext(chunks: Retrieved[]): string {
  if (!chunks.length) return "(no relevant excerpt found in the knowledge base)";
  return chunks
    .map((c, i) => {
      const videos = c.videos.length
        ? `\nVideos: ${c.videos.map((v) => `[${v.title}](${v.url})`).join(", ")}`
        : "";
      const autor = c.author ? ` — by ${c.author}` : "";
      return `[${i + 1}] ${c.title} › ${c.section} (position: ${c.position}${autor})\n${c.text}${videos}`;
    })
    .join("\n\n---\n\n");
}
