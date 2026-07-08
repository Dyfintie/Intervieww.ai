import { DeepgramClient } from '@deepgram/sdk';
import type { ISTTService } from '../../interfaces/ISTTService.js';
import type { TranscriptResult } from '@intervieww/shared';
import { logger } from '../../utils/logger.js';

export class DeepgramSTT implements ISTTService {
  private deepgram: DeepgramClient;

  constructor() {
    const apiKey = process.env.DEEPGRAM_API_KEY;
    if (!apiKey) {
      logger.warn('DEEPGRAM_API_KEY is not set. Deepgram STT will fail.');
    }
    this.deepgram = new DeepgramClient(apiKey || '');
  }

  async transcribe(audioBuffer: Buffer, mimeType: string): Promise<TranscriptResult> {
    logger.info({ 
      bufferSize: audioBuffer.length, 
      mimeType,
      first8bytes: audioBuffer.slice(0, 8).toString('hex'),
    }, 'Deepgram STT: starting transcription');

    try {
      // v5: transcribeFile returns HttpResponsePromise, throws BadRequestError on failure
      // mimetype is NOT a valid field in v5 — omit it, Deepgram auto-detects from bytes
      const result = await this.deepgram.listen.v1.media.transcribeFile(
        audioBuffer,
        {
          model: 'nova-2',
          smart_format: true,
          punctuate: true,
          utterances: true,
          // ❌ NO mimetype field here — not in MediaTranscribeRequestOctetStream type
          // ❌ NO encoding field unless you know exact PCM format
        }
      );

      const text = result?.results?.channels[0]?.alternatives[0]?.transcript || '';
      const confidence = result?.results?.channels[0]?.alternatives[0]?.confidence || 0;
      const durationMs = (result?.metadata?.duration || 0) * 1000;

      logger.info({ text: text.substring(0, 100), confidence, durationMs, bufferSize: audioBuffer.length }, 'Deepgram STT: transcription complete');

      return { text, confidence, durationMs, language: 'en' };
    } catch (err: any) {
      logger.error({ err: err.message, statusCode: err.statusCode, body: err.body }, 'Deepgram transcription failed');
      throw new Error(`STT Failed: ${err.message}`);
    }
  }
}