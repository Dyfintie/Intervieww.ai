/**
 * Text-to-Speech service interface.
 * Implementations: MockTTS, KokoroTTS
 */
export interface ITTSService {
  synthesize(text: string, voice?: string): Promise<Buffer>;
  synthesizeStream(text: string, voice?: string): AsyncGenerator<Buffer>;
}
