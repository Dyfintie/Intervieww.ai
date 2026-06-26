import type { ITTSService } from '../../interfaces/ITTSService.js';
import { logger } from '../../utils/logger.js';

export class DeepgramTTS implements ITTSService {
  private apiKey: string;
  private defaultVoice = 'aura-2-thalia-en';

  constructor() {
    const apiKey = process.env.DEEPGRAM_API_KEY;
    if (!apiKey) {
      logger.warn('DEEPGRAM_API_KEY is not set. Deepgram TTS will fail.');
    }
    this.apiKey = apiKey || '';
  }

  async synthesize(text: string, voice?: string): Promise<Buffer> {
    try {
      const model = voice || this.defaultVoice;
      const url = `https://api.deepgram.com/v1/speak?model=${model}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Token ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errText}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      return Buffer.from(arrayBuffer);
    } catch (err: any) {
      logger.error({ err, text: text.substring(0, 50) }, 'Deepgram TTS synthesis failed');
      throw new Error(`TTS Failed: ${err.message}`);
    }
  }

  async *synthesizeStream(text: string, voice?: string): AsyncGenerator<Buffer> {
    const audioBuffer = await this.synthesize(text, voice);
    yield audioBuffer;
  }
}
