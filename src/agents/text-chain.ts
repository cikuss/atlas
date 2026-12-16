import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { ChatPromptTemplate } from '@langchain/core/prompts';

export async function runTextChain(
  model: BaseChatModel,
  system: string,
  question: string,
): Promise<string> {
  const prompt = ChatPromptTemplate.fromMessages([
    ['system', system],
    ['human', '{question}'],
  ]);
  const chain = prompt.pipe(model).pipe(new StringOutputParser());
  return chain.invoke({ question });
}
