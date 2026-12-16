import type { Chunk } from '../types/research.js';

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'by',
  'for',
  'from',
  'has',
  'in',
  'is',
  'it',
  'of',
  'on',
  'or',
  'that',
  'the',
  'to',
  'was',
  'were',
  'with',
]);

export interface SearchHit {
  chunk: Chunk;
  score: number;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function termCounts(tokens: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const token of tokens) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  return counts;
}

export class KeywordIndex {
  private readonly entries: Array<{ chunk: Chunk; counts: Map<string, number> }>;
  private readonly documentFrequency = new Map<string, number>();

  constructor(chunks: Chunk[]) {
    this.entries = chunks.map((chunk) => {
      const counts = termCounts(tokenize(`${chunk.source} ${chunk.text}`));
      for (const term of counts.keys()) {
        this.documentFrequency.set(term, (this.documentFrequency.get(term) ?? 0) + 1);
      }
      return { chunk, counts };
    });
  }

  search(query: string, topK: number): SearchHit[] {
    const terms = [...new Set(tokenize(query))];
    if (terms.length === 0 || this.entries.length === 0) {
      return [];
    }

    const totalDocuments = this.entries.length;
    const hits = this.entries.map(({ chunk, counts }) => {
      let score = 0;
      for (const term of terms) {
        const frequency = counts.get(term) ?? 0;
        if (frequency === 0) {
          continue;
        }
        const documentFrequency = this.documentFrequency.get(term) ?? 1;
        const inverseDocumentFrequency = Math.log((totalDocuments + 1) / (documentFrequency + 0.5));
        score += (1 + Math.log(frequency)) * inverseDocumentFrequency;
      }
      return { chunk, score };
    });

    return hits
      .filter((hit) => hit.score > 0)
      .sort((left, right) => right.score - left.score)
      .slice(0, topK);
  }
}
