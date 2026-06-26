import type { ChatMessage, LLMOptions, LLMStreamChunk } from '@intervieww/shared';

/**
 * Large Language Model service interface.
 * Implementations: NvidiaLLM (DeepSeek V4 Flash)
 */
export interface ILLMService {
  chat(messages: ChatMessage[], options?: Partial<LLMOptions>): Promise<string>;
  chatStream(messages: ChatMessage[], options?: Partial<LLMOptions>): AsyncGenerator<LLMStreamChunk>;
}
