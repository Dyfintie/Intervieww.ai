import type { ISTTService } from '../interfaces/ISTTService.js';
import type { ILLMService } from '../interfaces/ILLMService.js';
import type { ITTSService } from '../interfaces/ITTSService.js';
import type { IFeedbackService } from '../interfaces/IFeedbackService.js';
import type { SupabaseSessionRepo } from '../repositories/SupabaseSessionRepo.js';
import type { RedisSessionRepo } from '../repositories/RedisSessionRepo.js';
import type { SupabaseQuestionRepo } from '../repositories/SupabaseQuestionRepo.js';
import type { SessionWithTurns, ChatMessage, ScoreResult } from '@intervieww/shared';
import { PromptBuilder } from '../services/llm/PromptBuilder.js';
import { logger } from '../utils/logger.js';

const INTERVIEW_TIME_LIMIT_MS = 10 * 60 * 1000; // 10 minutes

export class InterviewOrchestrator {
  constructor(
    private stt: ISTTService,
    private llm: ILLMService,
    private tts: ITTSService,
    private feedback: IFeedbackService,
    private sessionRepo: SupabaseSessionRepo,
    private redisRepo: RedisSessionRepo,
    private questionRepo: SupabaseQuestionRepo
  ) {}

  /**
   * Processes a voice turn from the user.
   * 1. STT -> Transcript
   * 2. Pick a random DSA question (first turn only)
   * 3. Build Prompt (Context + Transcript)
   * 4. LLM -> Stream
   * 5. Sentence-chunk TTS -> Yield Audio Buffers
   * 6. Save Turn to DB
   */
  async *processVoiceTurn(
    sessionId: string,
    audioBuffer: Buffer,
    mimeType: string
  ): AsyncGenerator<{ type: 'audio' | 'text' | 'reasoning' | 'error' | 'session_ended', data: any }> {
    const startTime = Date.now();
    let lockAcquired = false;

    logger.info('STT input:', {
      bufferLength: audioBuffer.length,
      mimeType,
      first4bytes: audioBuffer.slice(0, 4).toString('hex'),
    });

    try {
      // 1. Lock Session
      lockAcquired = await this.redisRepo.acquireSessionLock(sessionId);
      if (!lockAcquired) {
        yield { type: 'error', data: 'Session is currently processing another turn.' };
        return;
      }

      // 2. Transcribe
      const sttResult = await this.stt.transcribe(audioBuffer, mimeType);
      const userTranscript = sttResult.text.trim();
      
      if (!userTranscript) {
        yield { type: 'error', data: 'No speech detected. Please try again.' };
        return;
      }
      yield { type: 'text', data: { source: 'user', text: userTranscript } };

      // 3. Load Context
      let session = await this.redisRepo.getCachedSession(sessionId);
      if (!session) {
        session = await this.sessionRepo.getSessionWithTurns(sessionId);
        if (!session) throw new Error('Session not found');
        await this.redisRepo.cacheSession(sessionId, session);
      }

      // 4. Check time limit
      const sessionStartTime = new Date(session.started_at).getTime();
      const elapsed = Date.now() - sessionStartTime;
      const isTimeUp = elapsed >= INTERVIEW_TIME_LIMIT_MS;

      // 5. Pick a DSA question on first turn
      let currentQuestion = null;
      if (session.turns.length === 0 && !isTimeUp) {
        try {
          currentQuestion = await this.questionRepo.getRandomByDifficulty(session.difficulty);
          if (currentQuestion) {
            // Cache the question ID so we know which question was asked
            await this.redisRepo.cacheSessionQuestion(sessionId, currentQuestion.id);
            logger.info({ questionId: currentQuestion.id, text: currentQuestion.question_text.substring(0, 60) }, 'Selected DSA question');
          }
        } catch (qErr) {
          logger.warn({ qErr }, 'Question selection failed, falling back to conversational mode');
        }
      }

      // 6. Build Messages
      const messages: ChatMessage[] = [
        { role: 'system', content: PromptBuilder.buildSystemPrompt(session, currentQuestion, isTimeUp) }
      ];

      // Append past turns (up to 10 to save tokens)
      const recentTurns = session.turns.slice(-10);
      for (const turn of recentTurns) {
        messages.push({ role: 'user', content: turn.user_transcript });
        messages.push({ role: 'assistant', content: turn.ai_response });
      }

      // Append current transcript
      messages.push({ role: 'user', content: userTranscript });

      // 7. LLM Stream
      const llmStream = this.llm.chatStream(messages);
      let aiResponseFull = '';
      let reasoningTraceFull = '';
      let sentenceBuffer = '';
      const sentenceRegex = /([.?!])\s/g;

      for await (const chunk of llmStream) {
        if (chunk.reasoning) {
          reasoningTraceFull += chunk.reasoning;
          yield { type: 'reasoning', data: chunk.reasoning };
        }
        
        if (chunk.text) {
          aiResponseFull += chunk.text;
          sentenceBuffer += chunk.text;
          yield { type: 'text', data: { source: 'ai', text: chunk.text } };

          // 8. Chunk for TTS
          const match = sentenceRegex.exec(sentenceBuffer);
          if (match) {
            const splitIndex = match.index + 1;
            const sentenceToSpeak = sentenceBuffer.substring(0, splitIndex).trim();
            sentenceBuffer = sentenceBuffer.substring(splitIndex).trim();

            if (sentenceToSpeak.length > 5) {
              try {
                const audio = await this.tts.synthesize(sentenceToSpeak);
                yield { type: 'audio', data: audio };
              } catch (ttsErr) {
                logger.error({ ttsErr }, 'TTS failed during streaming');
              }
            }
          }
        }
      }

      // Flush remaining sentence buffer to TTS
      if (sentenceBuffer.trim().length > 0) {
        try {
          const audio = await this.tts.synthesize(sentenceBuffer.trim());
          yield { type: 'audio', data: audio };
        } catch (ttsErr) {
          logger.error({ ttsErr }, 'TTS failed during streaming flush');
        }
      }

      // 9. Save to DB
      const latencyMs = Date.now() - startTime;
      const turnIndex = session.turns.length + 1;
      
      const newTurn = await this.sessionRepo.addTurn({
        session_id: sessionId,
        turn_index: turnIndex,
        user_transcript: userTranscript,
        ai_response: aiResponseFull,
        reasoning_trace: reasoningTraceFull,
        latency_ms: latencyMs,
      });

      // Update cache
      session.turns.push(newTurn);
      await this.redisRepo.cacheSession(sessionId, session);

      // 10. If time was up, mark session as completed
      if (isTimeUp) {
        await this.sessionRepo.updateStatus(sessionId, 'completed');
        yield { type: 'session_ended', data: { reason: 'time_up' } };
      }

    } catch (err: any) {
      logger.error({ err, sessionId }, 'Orchestrator failed');
      yield { type: 'error', data: err.message || 'An error occurred during processing.' };
    } finally {
      if (lockAcquired) {
        await this.redisRepo.releaseSessionLock(sessionId);
      }
    }
  }

  /**
   * Ends the session and generates feedback scores.
   */
  async endSession(sessionId: string): Promise<ScoreResult> {
    const session = await this.sessionRepo.getSessionWithTurns(sessionId);
    if (!session) throw new Error('Session not found');

    // Mark session as completed
    await this.sessionRepo.updateStatus(sessionId, 'completed');

    // Generate feedback
    const scores = await this.feedback.evaluate(session);

    // Clean up Redis cache
    await this.redisRepo.releaseSessionLock(sessionId);

    return scores;
  }
}
