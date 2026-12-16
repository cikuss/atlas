import { ChatAnthropic, type AnthropicMessagesModelId } from '@langchain/anthropic';
import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { ChatOpenAI } from '@langchain/openai';
import type { AtlasConfig } from '../config/env.js';

export function createChatModel(
  config: AtlasConfig,
  model: string,
  temperature = 0.3,
): BaseChatModel {
  if (config.provider === 'anthropic') {
    return new ChatAnthropic({
      model: model as AnthropicMessagesModelId,
      apiKey: config.apiKey,
      temperature,
      anthropicApiUrl: config.baseUrl,
    });
  }

  return new ChatOpenAI({
    model,
    apiKey: config.apiKey,
    temperature,
    configuration:
      config.provider === 'openai-compatible' ? { baseURL: config.baseUrl } : undefined,
  });
}
