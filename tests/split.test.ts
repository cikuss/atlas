import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCorpus, splitText } from '../src/corpus/split.js';

describe('splitText', () => {
  it('keeps short documents intact', () => {
    expect(splitText('One paragraph.\n\nTwo paragraph.')).toEqual([
      'One paragraph.\n\nTwo paragraph.',
    ]);
  });

  it('splits oversized paragraphs with overlap', () => {
    const text = 'word '.repeat(400);
    const chunks = splitText(text, 120, 20);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => chunk.length <= 120)).toBe(true);
  });

  it('returns no chunks for blank input', () => {
    expect(splitText('   \n\n ')).toEqual([]);
  });
});

describe('loadCorpus', () => {
  it('reads supported files and assigns stable ids', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'atlas-corpus-'));
    try {
      await writeFile(join(directory, 'one.md'), '# One\n\nAlpha text.', 'utf8');
      await writeFile(join(directory, 'two.txt'), 'Beta text.', 'utf8');
      await writeFile(join(directory, 'skip.json'), '{}', 'utf8');

      const chunks = await loadCorpus(directory);
      expect(chunks.map((chunk) => chunk.source).sort()).toEqual(['one.md', 'two.txt']);
      expect(chunks[0]?.id).toMatch(/#1$/);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});

it('bounds overlap and never emits a redundant tail', () => {
  expect(splitText('abcdefghijk', 6, 3)).toEqual(['abcdef', 'defghi', 'ghijk']);
  expect(splitText('abcde\n\n12345', 5, 0)).toEqual(['abcde', '12345']);
  expect(splitText('abcde\n\n1234', 5, 3)).toEqual(['abcde', '1234']);
  expect(() => splitText('abcdefgh', 4, 4)).toThrow(RangeError);
  expect(() => splitText('abc', 3, -1)).toThrow(RangeError);
});
