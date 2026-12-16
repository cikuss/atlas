import { describe, expect, it } from 'vitest';
import { KeywordIndex } from '../src/tools/keyword-index.js';
import { toRetrievalResults } from '../src/tools/retrieval.js';

const chunks = [
  {
    id: 'event-sourcing.md#1',
    source: 'event-sourcing.md',
    text: 'Event sourcing stores every state change as an immutable event. Audit trails are a natural fit.',
  },
  {
    id: 'crud.md#1',
    source: 'crud.md',
    text: 'CRUD updates rows in place. Auditing usually requires a separate history table.',
  },
  {
    id: 'caching.md#1',
    source: 'caching.md',
    text: 'Redis caching reduces read latency for hot keys.',
  },
];

describe('KeywordIndex', () => {
  it('ranks the chunk that matches the query terms', () => {
    const index = new KeywordIndex(chunks);
    const hits = index.search('event sourcing audit', 2);
    expect(hits[0]?.chunk.id).toBe('event-sourcing.md#1');
  });

  it('honours top-k', () => {
    const index = new KeywordIndex(chunks);
    expect(index.search('audit', 1)).toHaveLength(1);
  });

  it('returns nothing for empty queries', () => {
    const index = new KeywordIndex(chunks);
    expect(index.search('', 3)).toEqual([]);
  });

  it('formats retrieval results with source ids', () => {
    const index = new KeywordIndex(chunks);
    const results = toRetrievalResults(index.search('redis latency', 1));
    expect(results[0]?.sourceId).toBe('caching.md#1');
    expect(results[0]?.score).toBeGreaterThan(0);
  });
});
