import type { AtlasConfig } from '../config/env.js';

export interface CliOptions {
  question: string;
  docs: string;
  out?: string;
  topK?: string;
}

export function applyOverrides(config: AtlasConfig, options: CliOptions): AtlasConfig {
  const topK = options.topK === undefined ? config.topK : Number(options.topK);
  if (!Number.isInteger(topK) || topK < 1 || topK > 20) {
    throw new Error('--top-k must be an integer between 1 and 20');
  }
  return {
    ...config,
    topK,
    outputDir: options.out ?? config.outputDir,
  };
}
