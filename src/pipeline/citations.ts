import type { Brief, Chunk } from '../types/research.js';

export interface CitationValidation {
  valid: boolean;
  unknownSourceIds: string[];
}

export function validateCitations(brief: Brief, chunks: Chunk[]): CitationValidation {
  const known = new Set(chunks.map((chunk) => chunk.id));
  const referenced = new Set<string>();

  for (const citation of brief.citations) {
    referenced.add(citation.sourceId);
  }
  for (const section of brief.sections) {
    for (const sourceId of section.sourceIds) {
      referenced.add(sourceId);
    }
  }
  for (const conflict of brief.conflicts) {
    for (const sourceId of conflict.sources) {
      referenced.add(sourceId);
    }
  }

  const unknownSourceIds = [...referenced].filter((sourceId) => !known.has(sourceId)).sort();
  return {
    valid: unknownSourceIds.length === 0,
    unknownSourceIds,
  };
}
