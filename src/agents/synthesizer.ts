import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { briefSchema, type Brief, type RedTeamReport } from '../types/research.js';

const SYSTEM = `You are a research synthesizer. Write a short, useful brief with citations.
Use only source ids that appear in the evidence. Every section must reference at least one source id.
Include conflicts between sources and leave genuine unknowns as open questions. No marketing language.`;

export async function synthesizeBrief(
  model: BaseChatModel,
  question: string,
  analysis: string,
  redTeam: RedTeamReport,
): Promise<Brief> {
  const structured = model.withStructuredOutput(briefSchema, { name: 'research_brief' });
  const prompt = ChatPromptTemplate.fromMessages([
    ['system', SYSTEM],
    ['human', 'Question: {question}\n\nAnalysis:\n{analysis}\n\nRed-team report:\n{redTeam}'],
  ]);
  return prompt.pipe(structured).invoke({
    question,
    analysis,
    redTeam: JSON.stringify(redTeam, null, 2),
  });
}
