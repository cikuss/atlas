import { applyOverrides, type CliOptions } from './cli/options.js';
import { Command } from 'commander';
import { loadConfig } from './config/env.js';
import { loadCorpus } from './corpus/split.js';
import { runAtlasPipeline } from './pipeline/run.js';
import { validateCitations } from './pipeline/citations.js';
import { KeywordIndex } from './tools/keyword-index.js';
import { writeAtlasArtifacts } from './tools/artifacts.js';

async function main(): Promise<void> {
  const program = new Command();
  program
    .name('atlas')
    .description('Build a cited research brief from a local document corpus.')
    .requiredOption('-q, --question <text>', 'research question')
    .requiredOption('-d, --docs <directory>', 'folder containing markdown or text documents')
    .option('-o, --out <directory>', 'output directory')
    .option('-k, --top-k <number>', 'number of chunks retrieved per search')
    .parse(process.argv);

  const options = program.opts<CliOptions>();
  const config = applyOverrides(loadConfig(), options);
  const chunks = await loadCorpus(options.docs);
  if (chunks.length === 0) {
    throw new Error(`No markdown or text documents found in ${options.docs}`);
  }

  const index = new KeywordIndex(chunks);
  const result = await runAtlasPipeline(config, index, options.question);
  const validation = validateCitations(result.brief, chunks);
  const paths = await writeAtlasArtifacts(config.outputDir, result, chunks);

  console.log(`Title: ${result.brief.title}`);
  console.log(`Sources indexed: ${chunks.length}`);
  console.log(`Citations: ${result.brief.citations.length}`);
  console.log(`Citation validation: ${validation.valid ? 'ok' : 'unknown ids'}`);
  if (!validation.valid) {
    process.exitCode = 1;
    console.log(`Unknown source ids: ${validation.unknownSourceIds.join(', ')}`);
  }
  console.log(`Artifacts: ${paths.join(', ')}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`atlas failed: ${message}`);
  process.exitCode = 1;
});
