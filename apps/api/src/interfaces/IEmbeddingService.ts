/**
 * Text embedding service interface for RAG.
 * Implementations: NvidiaEmbedding (nv-embedqa-e5-v5)
 */
export interface IEmbeddingService {
  embed(text: string): Promise<number[]>;
  embedBatch(texts: string[]): Promise<number[][]>;
}
