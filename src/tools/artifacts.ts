import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { AtlasRunResult } from '../pipeline/run.js';
import type { Brief, Chunk } from '../types/research.js';

export function renderBriefMarkdown(brief: Brief): string {
  const sections = brief.sections
    .map((section) => {
      const markers = section.sourceIds.map((sourceId) => `[${sourceId}]`).join(' ');
      return `## ${section.heading}\n\n${section.body}\n\nSources: ${markers}`;
    })
    .join('\n\n');

  const citations = brief.citations
    .map(
      (citation) =>
        `- **${citation.sourceId}** — ${citation.claim}\n  > ${citation.quote.replaceAll('\n', ' ')}`,
    )
    .join('\n');

  const conflicts =
    brief.conflicts.length === 0
      ? '- None found.'
      : brief.conflicts
          .map(
            (conflict) =>
              `- **${conflict.claim}** (${conflict.sources.join(', ')}): ${conflict.note}`,
          )
          .join('\n');

  const openQuestions =
    brief.openQuestions.length === 0
      ? '- None.'
      : brief.openQuestions.map((question) => `- ${question}`).join('\n');

  return `# ${brief.title}

${brief.summary}

${sections}

## Conflicts

${conflicts}

## Citations

${citations}

## Open questions

${openQuestions}
`;
}

export async function writeAtlasArtifacts(
  outputDir: string,
  result: AtlasRunResult,
  chunks: Chunk[],
): Promise<string[]> {
  await mkdir(outputDir, { recursive: true });
  const files: Array<[string, string]> = [
    ['brief.md', renderBriefMarkdown(result.brief)],
    ['brief.json', `${JSON.stringify(result.brief, null, 2)}\n`],
    ['plan.json', `${JSON.stringify(result.plan, null, 2)}\n`],
    ['redteam.json', `${JSON.stringify(result.redTeam, null, 2)}\n`],
    ['scout-notes.md', `${result.scoutNotes}\n`],
    [
      'run.json',
      `${JSON.stringify(
        {
          question: result.question,
          plan: result.plan,
          citationCount: result.brief.citations.length,
          sourceCount: chunks.length,
        },
        null,
        2,
      )}\n`,
    ],
  ];

  const written: string[] = [];
  for (const [name, content] of files) {
    const path = join(outputDir, name);
    await writeFile(path, content, 'utf8');
    written.push(path);
  }
  return written;
}
