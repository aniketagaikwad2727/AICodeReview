
import type { CodeChunk } from "@/features/reviews/types/review";
import { getPineconeIndex } from "@/features/pinecone/client";

const CONTEXT_RESULTS = 10;

export function buildPrNamespace(repoFullName: string, prNumber: number) {
  return `${repoFullName.replace("/", "--")}--pr-${prNumber}`;
}

export async function saveChunksToPinecone(
  namespace: string,
  chunks: CodeChunk[]
) {
  if (chunks.length === 0) return;

  const index = getPineconeIndex().namespace(namespace);

  const documents = chunks.map((chunk) => ({
    _id: chunk.id,
    chunk_text: chunk.text,
    filePath: chunk.filePath,
  }));

  await index.documents.upsert({ documents });
}

export async function searchPrContext(
  namespace: string,
  query: string
) {
  const index = getPineconeIndex().namespace(namespace);

  const response = await index.documents.search({
    scoreBy: [
      {
        type: "embed",
        field: "chunk_text",
        query,
      },
    ],
    topK: CONTEXT_RESULTS,
    includeFields: ["chunk_text", "filePath"],
  });

  return response.matches
    .filter((hit) => typeof hit.chunk_text === "string")
    .map(
      (hit) =>
        `File: ${hit.filePath ?? "Unknown"}\n${hit.chunk_text}`
    );
}
