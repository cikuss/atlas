import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import type { BaseMessage } from '@langchain/core/messages';
import { createAgent } from 'langchain';
import type { Plan } from '../types/research.js';
import type { createRetrievalTool } from '../tools/retrieval.js';

const SYSTEM = `You are a retrieval scout. Use the search_corpus tool to gather evidence for the question.
Run several searches from the plan, read the returned chunks, and note which source ids are relevant.
Stop when you have enough evidence. Return a compact evidence memo with source ids, not a final answer.`;

function messageText(message: BaseMessage): string {
  const content = message.content;
  if (typeof content === 'string') {
    return content;
  }
  return content
    .map((part) => {
      if (typeof part === 'string') {
        return part;
      }
      if (
        part !== null &&
        typeof part === 'object' &&
        'text' in part &&
        typeof part.text === 'string'
      ) {
        return part.text;
      }
      return '';
    })
    .join('');
}

export async function runScout(
  model: BaseChatModel,
  retrievalTool: ReturnType<typeof createRetrievalTool>,
  question: string,
  plan: Plan,
): Promise<string> {
  const agent = createAgent({
    model,
    tools: [retrievalTool],
    systemPrompt: SYSTEM,
  });

  const result = await agent.invoke({
    messages: [
      {
        role: 'user',
        content: `Question: ${question}\n\nPlanned queries:\n${plan.queries
          .map((query) => `- ${query}`)
          .join('\n')}`,
      },
    ],
  });

  const last = result.messages.at(-1);
  if (!last) {
    throw new Error('Scout agent returned no messages');
  }
  return messageText(last);
}
