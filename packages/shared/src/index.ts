import { z } from 'zod';

// ─── User ──────────────────────────────────
export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  display_name: z.string().min(1).max(100),
  created_at: z.string().datetime(),
});
export type User = z.infer<typeof UserSchema>;

// ─── Category ──────────────────────────────
export const CategorySchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
});
export type Category = z.infer<typeof CategorySchema>;

// ─── Question ──────────────────────────────
export const QuestionSchema = z.object({
  id: z.string().uuid(),
  category_id: z.string().uuid(),
  question_text: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  created_at: z.string().datetime(),
});
export type Question = z.infer<typeof QuestionSchema>;

// ─── Question Set ──────────────────────────
export const QuestionSetSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  role: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard']),
});
export type QuestionSet = z.infer<typeof QuestionSetSchema>;

// ─── Session ───────────────────────────────
export const SessionStatusSchema = z.enum([
  'created',
  'in_progress',
  'completed',
  'abandoned',
]);
export type SessionStatus = z.infer<typeof SessionStatusSchema>;

export const SessionSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  question_set_id: z.string().uuid().nullable(),
  role: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  status: SessionStatusSchema,
  started_at: z.string().datetime(),
  ended_at: z.string().datetime().nullable(),
});
export type Session = z.infer<typeof SessionSchema>;

// ─── Turn ──────────────────────────────────
export const TurnSchema = z.object({
  id: z.string().uuid(),
  session_id: z.string().uuid(),
  turn_index: z.number().int().min(0),
  user_transcript: z.string(),
  ai_response: z.string(),
  reasoning_trace: z.string().optional(),
  latency_ms: z.number().min(0),
  created_at: z.string().datetime(),
});
export type Turn = z.infer<typeof TurnSchema>;

// ─── Score ─────────────────────────────────
export const ScoreBreakdownSchema = z.object({
  technical_accuracy: z.number().min(0).max(100),
  communication: z.number().min(0).max(100),
  problem_solving: z.number().min(0).max(100),
  code_quality: z.number().min(0).max(100).optional(),
  time_management: z.number().min(0).max(100).optional(),
});
export type ScoreBreakdown = z.infer<typeof ScoreBreakdownSchema>;

export const ScoreSchema = z.object({
  id: z.string().uuid(),
  session_id: z.string().uuid(),
  user_id: z.string().uuid(),
  overall_score: z.number().min(0).max(100),
  breakdown: ScoreBreakdownSchema,
  feedback_summary: z.string(),
  reasoning_trace: z.string().optional(),
  created_at: z.string().datetime(),
});
export type Score = z.infer<typeof ScoreSchema>;

// ─── Session with Turns (for feedback) ─────
export const SessionWithTurnsSchema = SessionSchema.extend({
  turns: z.array(TurnSchema),
});
export type SessionWithTurns = z.infer<typeof SessionWithTurnsSchema>;

// ─── Chat Message (for LLM) ────────────────
export const ChatMessageSchema = z.object({
  role: z.enum(['system', 'user', 'assistant']),
  content: z.string(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

// ─── LLM Options ───────────────────────────
export const LLMOptionsSchema = z.object({
  temperature: z.number().min(0).max(2).default(1),
  top_p: z.number().min(0).max(1).default(0.95),
  max_tokens: z.number().int().min(1).default(8192),
  thinking: z.boolean().default(true),
  reasoningEffort: z.enum(['low', 'medium', 'max']).default('max'),
});
export type LLMOptions = z.infer<typeof LLMOptionsSchema>;

// ─── LLM Stream Chunk ──────────────────────
export const LLMStreamChunkSchema = z.object({
  type: z.enum(['reasoning', 'content']),
  text: z.string(),
});
export type LLMStreamChunk = z.infer<typeof LLMStreamChunkSchema>;

// ─── Transcript Result (from STT) ──────────
export const TranscriptResultSchema = z.object({
  transcript: z.string(),
  confidence: z.number().min(0).max(1),
  words: z.array(z.object({
    word: z.string(),
    start: z.number(),
    end: z.number(),
    confidence: z.number(),
  })).optional(),
});
export type TranscriptResult = z.infer<typeof TranscriptResultSchema>;

// ─── Score Result (from feedback engine) ────
export const ScoreResultSchema = z.object({
  overall_score: z.number().min(0).max(100),
  breakdown: ScoreBreakdownSchema,
  feedback_summary: z.string(),
  reasoning_trace: z.string().optional(),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
});
export type ScoreResult = z.infer<typeof ScoreResultSchema>;

// ─── WebSocket Events ──────────────────────
export type WSClientEvent =
  | { event: 'join_session'; payload: { sessionId: string; token: string } }
  | { event: 'audio_chunk'; payload: Buffer }
  | { event: 'end_turn'; payload: Record<string, never> }
  | { event: 'end_session'; payload: Record<string, never> };

export type WSServerEvent =
  | { event: 'turn:transcribing'; payload: Record<string, never> }
  | { event: 'turn:reasoning'; payload: { text: string } }
  | { event: 'turn:thinking'; payload: Record<string, never> }
  | { event: 'turn:text_chunk'; payload: { text: string } }
  | { event: 'turn:audio_chunk'; payload: Buffer }
  | { event: 'turn:complete'; payload: { turnIndex: number; latencyMs: number } }
  | { event: 'session:feedback'; payload: ScoreResult }
  | { event: 'error'; payload: { code: string; message: string } };

// ─── API Request/Response Schemas ──────────
export const CreateSessionRequestSchema = z.object({
  role: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard']),
});
export type CreateSessionRequest = z.infer<typeof CreateSessionRequestSchema>;

export const SignupRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  display_name: z.string().min(1).max(100),
});
export type SignupRequest = z.infer<typeof SignupRequestSchema>;

export const LoginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
