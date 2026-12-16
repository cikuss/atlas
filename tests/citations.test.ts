import { describe, expect, it } from 'vitest';
import { renderBriefMarkdown } from '../src/tools/artifacts.js';
import { validateCitations } from '../src/pipeline/citations.js';
import type { Brief, Chunk } from '../src/types/research.js';

const chunks: Chunk[] = [
  { id: 'a.md#1', source: 'a.md', text: 'Event sourcing keeps an append-only log.' },
  { id: 'b.md#1', source: 'b.md', text: 'CRUD mutates rows in place.' },
];

const brief: Brief = {
  title: 'Audit-friendly storage',
  summary: 'Event sourcing is a strong fit when the audit trail is a product requirement.',
  sections: [
    {
      heading: 'Evidence',
      body: 'Event sourcing records every change as an event.',
      sourceIds: ['a.md#1'],
    },
  ],
  citations: [
    {
      sourceId: 'a.md#1',
      claim: 'Events are append-only.',
      quote: 'Event sourcing keeps an append-only log.',
    },
  ],
  conflicts: [
    {
      claim: 'Operational complexity',
      sources: ['a.md#1', 'b.md#1'],
      note: 'The sources do not compare maintenance cost directly.',
    },
  ],
  openQuestions: ['What is the rebuild time for a large event store?'],
};

describe('citation validation', () => {
  it('accepts known source ids', () => {
    expect(validateCitations(brief, chunks)).toEqual({ valid: true, unknownSourceIds: [] });
  });

  it('reports unknown source ids', () => {
    const broken = {
      ...brief,
      citations: [{ ...brief.citations[0]!, sourceId: 'ghost.md#9' }],
    };
    expect(validateCitations(broken, chunks)).toEqual({
      valid: false,
      unknownSourceIds: ['ghost.md#9'],
    });
  });
});

describe('renderBriefMarkdown', () => {
  it('includes sections, citations and open questions', () => {
    const markdown = renderBriefMarkdown(brief);
    expect(markdown).toContain('## Evidence');
    expect(markdown).toContain('[a.md#1]');
    expect(markdown).toContain('## Open questions');
  });
});
