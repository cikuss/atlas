import { readdir, readFile } from 'node:fs/promises';
import { extname, join, relative } from 'node:path';
import type { Chunk } from '../types/research.js';

const SUPPORTED_EXTENSIONS = new Set(['.md', '.markdown', '.txt']);
const MAX_CHARS = 1200;
const OVERLAP_CHARS = 150;

export function splitText(text: string, maxChars = MAX_CHARS, overlap = OVERLAP_CHARS): string[] {
  if (
    !Number.isSafeInteger(maxChars) ||
    maxChars < 1 ||
    !Number.isSafeInteger(overlap) ||
    overlap < 0 ||
    overlap >= maxChars
  ) {
    throw new RangeError('Expected integer window sizes with 0 <= overlap < maxChars');
  }
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (normalized.length === 0) {
    return [];
  }

  const paragraphs = normalized.split(/\n{2,}/);
  const chunks: string[] = [];
  let current = '';

  for (const paragraph of paragraphs) {
    if (paragraph.length > maxChars) {
      if (current.length > 0) {
        chunks.push(current.trim());
        current = '';
      }
      for (let start = 0; start < paragraph.length; start += maxChars - overlap) {
        const slice = paragraph.slice(start, start + maxChars).trim();
        if (slice.length > 0) {
          chunks.push(slice);
        }
        if (start + maxChars >= paragraph.length) break;
      }
      continue;
    }

    const candidate = current.length === 0 ? paragraph : `${current}\n\n${paragraph}`;
    if (candidate.length > maxChars && current.length > 0) {
      chunks.push(current.trim());
      const keep = Math.min(overlap, maxChars - paragraph.length - 2);
      current = keep > 0 ? (current.slice(-keep) + '\n\n' + paragraph).trim() : paragraph;
    } else {
      current = candidate;
    }
  }

  if (current.trim().length > 0) {
    chunks.push(current.trim());
  }
  return chunks;
}

export async function loadCorpus(directory: string): Promise<Chunk[]> {
  const files = await collectFiles(directory);
  const chunks: Chunk[] = [];

  for (const file of files) {
    const text = await readFile(file, 'utf8');
    const source = relative(directory, file).replaceAll('\\', '/');
    const pieces = splitText(text);
    pieces.forEach((piece, index) => {
      chunks.push({
        id: `${source}#${index + 1}`,
        source,
        text: piece,
      });
    });
  }

  return chunks;
}

async function collectFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(fullPath)));
    } else if (entry.isFile() && SUPPORTED_EXTENSIONS.has(extname(entry.name).toLowerCase())) {
      files.push(fullPath);
    }
  }

  return files.sort();
}
