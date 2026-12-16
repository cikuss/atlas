import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { runTextChain } from './text-chain.js';

const SYSTEM = `You are an analyst. Turn raw evidence into a structured argument.
Separate claims from evidence, note where sources disagree, and keep every claim traceable to a source id.
Do not invent sources or quotes. If the evidence is thin, say so.`;

export async function analyzeEvidence(
  model: BaseChatModel,
  question: string,
  scoutNotes: string,
): Promise<string> {
  return runTextChain(
    model,
    SYSTEM,
    `Question: ${question}\n\nScout evidence memo:\n${scoutNotes}\n\nWrite an analysis with claim/evidence pairs.`,
  );
}
