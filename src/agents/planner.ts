import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { planSchema, type Plan } from '../types/research.js';

const SYSTEM = `You are a research planner. Decompose the question into short, independent search queries.
Each query should target a distinct sub-question. Prefer broad queries first, then narrower ones.
Do not answer the question. Return only the plan.`;

export async function planResearch(model: BaseChatModel, question: string): Promise<Plan> {
  const structured = model.withStructuredOutput(planSchema, { name: 'research_plan' });
  const prompt = ChatPromptTemplate.fromMessages([
    ['system', SYSTEM],
    ['human', 'Question: {question}\n\nProduce two to six queries.'],
  ]);
  return prompt.pipe(structured).invoke({ question });
}
