import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { redTeamSchema, type RedTeamReport } from '../types/research.js';

const SYSTEM = `You are a red-team reviewer. Attack the analysis, not the writer.
Find unsupported claims, missing angles, and assertions that would be risky in a published brief.
Be specific and short. Return only the report.`;

export async function redTeamAnalysis(
  model: BaseChatModel,
  question: string,
  analysis: string,
): Promise<RedTeamReport> {
  const structured = model.withStructuredOutput(redTeamSchema, { name: 'red_team_report' });
  const prompt = ChatPromptTemplate.fromMessages([
    ['system', SYSTEM],
    ['human', 'Question: {question}\n\nAnalysis:\n{analysis}'],
  ]);
  return prompt.pipe(structured).invoke({ question, analysis });
}
