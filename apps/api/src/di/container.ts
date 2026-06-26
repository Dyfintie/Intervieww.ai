import { DeepgramSTT } from '../services/stt/DeepgramSTT.js';
import { NvidiaLLM } from '../services/llm/NvidiaLLM.js';
import { DeepgramTTS } from '../services/tts/DeepgramTTS.js';
import { NvidiaEmbedding } from '../services/embedding/NvidiaEmbedding.js';
import { FeedbackEngine } from '../services/feedback/FeedbackEngine.js';

import { SupabaseUserRepo } from '../repositories/SupabaseUserRepo.js';
import { SupabaseSessionRepo } from '../repositories/SupabaseSessionRepo.js';
import { SupabaseQuestionRepo } from '../repositories/SupabaseQuestionRepo.js';
import { SupabaseScoreRepo } from '../repositories/SupabaseScoreRepo.js';
import { RedisSessionRepo } from '../repositories/RedisSessionRepo.js';

import { InterviewOrchestrator } from '../orchestrator/InterviewOrchestrator.js';

// Instantiate singletons
export const sttService = new DeepgramSTT();
export const llmService = new NvidiaLLM();
export const ttsService = new DeepgramTTS();
export const embeddingService = new NvidiaEmbedding();
export const feedbackService = new FeedbackEngine();

export const userRepo = new SupabaseUserRepo();
export const sessionRepo = new SupabaseSessionRepo();
export const questionRepo = new SupabaseQuestionRepo();
export const scoreRepo = new SupabaseScoreRepo();
export const redisSessionRepo = new RedisSessionRepo();

// Instantiate Orchestrator
export const orchestrator = new InterviewOrchestrator(
  sttService,
  llmService,
  ttsService,
  feedbackService,
  sessionRepo,
  redisSessionRepo,
  questionRepo
);
