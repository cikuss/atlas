import 'dotenv/config';
import { z } from 'zod';

export const providerSchema = z.enum(['openai', 'anthropic', 'openai-compatible']);
export type Provider = z.infer<typeof providerSchema>;

export interface AtlasModels {
  planner: string;
  scout: string;
  analyst: string;
  redTeam: string;
  synthesizer: string;
}

export interface AtlasConfig {
  provider: Provider;
  apiKey: string;
  baseUrl: string;
  models: AtlasModels;
  topK: number;
  outputDir: string;
}

export class AtlasConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AtlasConfigurationError';
  }
}

const envSchema = z.object({
  MODEL_PROVIDER: providerSchema.default('openai'),
  MODEL_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
  MODEL_BASE_URL: z.string().url().optional(),
  PLANNER_MODEL: z.string().min(1).optional(),
  SCOUT_MODEL: z.string().min(1).optional(),
  ANALYST_MODEL: z.string().min(1).optional(),
  REDTEAM_MODEL: z.string().min(1).optional(),
  SYNTHESIZER_MODEL: z.string().min(1).optional(),
  TOP_K: z.coerce.number().int().min(1).max(20).default(6),
  OUTPUT_DIR: z.string().min(1).default('output'),
});

const defaults: Record<Provider, AtlasModels> = {
  openai: {
    planner: 'gpt-4.1-mini',
    scout: 'gpt-4.1-mini',
    analyst: 'gpt-4.1',
    redTeam: 'gpt-4.1-mini',
    synthesizer: 'gpt-4.1',
  },
  anthropic: {
    planner: 'claude-haiku-5-5',
    scout: 'claude-haiku-5-5',
    analyst: 'claude-sonnet-5-5',
    redTeam: 'claude-haiku-5-5',
    synthesizer: 'claude-sonnet-5-5',
  },
  'openai-compatible': {
    planner: 'gpt-4.1-mini',
    scout: 'gpt-4.1-mini',
    analyst: 'gpt-4.1',
    redTeam: 'gpt-4.1-mini',
    synthesizer: 'gpt-4.1',
  },
};

const baseUrls: Record<Provider, string> = {
  openai: 'https://api.openai.com/v1',
  anthropic: 'https://api.anthropic.com/v1',
  'openai-compatible': '',
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AtlasConfig {
  const parsed = envSchema.parse(env);
  const provider = parsed.MODEL_PROVIDER;
  const apiKey =
    parsed.MODEL_API_KEY ??
    (provider === 'anthropic' ? parsed.ANTHROPIC_API_KEY : parsed.OPENAI_API_KEY);
  if (!apiKey) {
    throw new AtlasConfigurationError(
      'No API key found. Set MODEL_API_KEY, OPENAI_API_KEY or ANTHROPIC_API_KEY.',
    );
  }

  const baseUrl = parsed.MODEL_BASE_URL ?? baseUrls[provider];
  if (!baseUrl) {
    throw new AtlasConfigurationError(
      'MODEL_BASE_URL is required for openai-compatible providers.',
    );
  }

  const modelDefaults = defaults[provider];
  return {
    provider,
    apiKey,
    baseUrl: baseUrl.replace(/\/$/, ''),
    models: {
      planner: parsed.PLANNER_MODEL ?? modelDefaults.planner,
      scout: parsed.SCOUT_MODEL ?? modelDefaults.scout,
      analyst: parsed.ANALYST_MODEL ?? modelDefaults.analyst,
      redTeam: parsed.REDTEAM_MODEL ?? modelDefaults.redTeam,
      synthesizer: parsed.SYNTHESIZER_MODEL ?? modelDefaults.synthesizer,
    },
    topK: parsed.TOP_K,
    outputDir: parsed.OUTPUT_DIR,
  };
}
