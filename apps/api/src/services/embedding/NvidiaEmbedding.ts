import OpenAI from 'openai';
import type { IEmbeddingService } from '../../interfaces/IEmbeddingService.js';
import { logger } from '../../utils/logger.js';

export class NvidiaEmbedding implements IEmbeddingService {
  private client: OpenAI;
  private defaultModel = 'nvidia/nv-embedqa-e5-v5';

  constructor() {
    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
      logger.warn('NVIDIA_API_KEY is not set. Embedding calls will fail.');
    }
    
    // Using the OpenAI client configured for NVIDIA NIM endpoints
    this.client = new OpenAI({
      apiKey: apiKey || '',
      baseURL: 'https://integrate.api.nvidia.com/v1',
    });
  }

  async embed(text: string): Promise<number[]> {
    try {
      const response = await this.client.embeddings.create({
        input: text,
        model: this.defaultModel,
        encoding_format: "float",
        extra_body: {
            input_type: "query",
            truncate: "NONE"
        }
      });
      return response.data[0].embedding;
    } catch (err: any) {
      logger.error({ err }, 'NVIDIA Embedding failed');
      throw new Error(`Embedding Failed: ${err.message}`);
    }
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    try {
      const response = await this.client.embeddings.create({
        input: texts,
        model: this.defaultModel,
        encoding_format: "float",
        extra_body: {
            input_type: "query",
            truncate: "NONE"
        }
      });
      return response.data.map(d => d.embedding);
    } catch (err: any) {
      logger.error({ err }, 'NVIDIA Batch Embedding failed');
      throw new Error(`Batch Embedding Failed: ${err.message}`);
    }
  }
}
