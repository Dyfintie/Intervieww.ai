import type { TranscriptResult } from '@intervieww/shared';

/**
 * Speech-to-Text service interface.
 * Implementations: DeepgramSTT
 */
export interface ISTTService {
  transcribe(audioBuffer: Buffer, mimeType: string): Promise<TranscriptResult>;
}
