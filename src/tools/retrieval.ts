import { tool } from 'langchain';
import { z } from 'zod';
import type { KeywordIndex, SearchHit } from './keyword-index.js';

export interface RetrievalResult {
  sourceId: string;
  source: string;
  text: string;
  score: number;
}

export function toRetrievalResults(hits: SearchHit[]): RetrievalResult[] {
  return hits.map((hit) => ({
    sourceId: hit.chunk.id,
    source: hit.chunk.source,
    text: hit.chunk.text,
    score: Number(hit.score.toFixed(3)),
  }));
}

export function createRetrievalTool(index: KeywordIndex, topK: number) {
  return tool(
    async ({ query }) => {
      const hits = index.search(query, topK);
      return JSON.stringify(toRetrievalResults(hits));
    },
    {
      name: 'search_corpus',
      description:
        'Search the local document corpus. Use short, broad queries first, then narrow down. Returns source ids, source paths, text and a relevance score.',
      schema: z.object({
        query: z.string().min(2).describe('Search query built from distinctive terms'),
      }),
    },
  );
}
