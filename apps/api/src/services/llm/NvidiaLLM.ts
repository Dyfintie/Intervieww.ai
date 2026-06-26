import OpenAI from 'openai';
import type { ILLMService } from '../../interfaces/ILLMService.js';
import type { ChatMessage, LLMOptions, LLMStreamChunk } from '@intervieww/shared';
import { logger } from '../../utils/logger.js';

export class NvidiaLLM implements ILLMService {
  private client: OpenAI;
  private defaultModel = 'deepseek-ai/deepseek-v4-flash';

  constructor() {
    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
      logger.warn('NVIDIA_API_KEY is not set. LLM calls will fail.');
    }
    
    this.client = new OpenAI({
      apiKey: apiKey || '',
      baseURL: 'https://integrate.api.nvidia.com/v1',
    });
  }

  private mapMessages(messages: ChatMessage[]) {
    return messages.map(m => ({
      role: m.role as 'system' | 'user' | 'assistant',
      content: m.content, 
    }));
  }

  async chat(messages: ChatMessage[], options?: Partial<LLMOptions>): Promise<string> {
    try {
      const response = await this.client.chat.completions.create({
        model: options?.model || this.defaultModel,
        messages: this.mapMessages(messages),
        temperature: options?.temperature ?? 1,
        max_tokens: options?.maxTokens ?? 8192,
        extra_body: {
          chat_template_kwargs: { "thinking": true, "reasoning_effort": "high" }
        }
      });

      return response.choices[0]?.message?.content || '';
    } catch (err: any) {
      logger.error({ err }, 'NVIDIA LLM chat failed');
      throw new Error(`LLM Failed: ${err.message}`);
    }
  }

  async *chatStream(messages: ChatMessage[], options?: Partial<LLMOptions>): AsyncGenerator<LLMStreamChunk> {
    try {
      const stream = await this.client.chat.completions.create({
        model: options?.model || this.defaultModel,
        messages: this.mapMessages(messages),
        temperature: options?.temperature ?? 1,
        max_tokens: options?.maxTokens ?? 8192,
        extra_body: {
          chat_template_kwargs: { "thinking": true, "reasoning_effort": "high" }
        },
        stream: true,
      });

      for await (const chunk of stream) {
        if (!chunk.choices || chunk.choices.length === 0) continue;
        
        const delta = chunk.choices[0].delta;
        
        // Deepseek reasoning may come in different fields depending on the exact API shape. 
        // The user provided snippet checks for `reasoning` or `reasoning_content`.
        const reasoning = (delta as any).reasoning || (delta as any).reasoning_content || null;
        const text = delta.content || null;

        if (reasoning || text) {
          yield {
            text: text || '',
            reasoning: reasoning || '',
            isFinal: false, // The stream caller can handle finality if needed based on generator end
          };
        }
      }
    } catch (err: any) {
      logger.error({ err }, 'NVIDIA LLM chatStream failed');
      throw new Error(`LLM Stream Failed: ${err.message}`);
    }
  }
}
