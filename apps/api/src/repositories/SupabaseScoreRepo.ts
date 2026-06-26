import { supabase } from '../config/supabase.js';
import type { ScoreResult } from '@intervieww/shared';

export class SupabaseScoreRepo {
  async saveScore(sessionId: string, userId: string, scores: ScoreResult): Promise<void> {
    const { error } = await supabase
      .from('scores')
      .insert({
        session_id: sessionId,
        user_id: userId,
        overall_score: scores.overallScore,
        breakdown: scores.breakdown,
        feedback_summary: scores.feedbackSummary,
        reasoning_trace: scores.reasoningTrace || null,
      });

    if (error) {
      throw new Error(`Failed to save score: ${error.message}`);
    }
  }

  async getScoreBySessionId(sessionId: string): Promise<any | null> {
    const { data, error } = await supabase
      .from('scores')
      .select('*')
      .eq('session_id', sessionId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      throw new Error(`Failed to fetch score: ${error.message}`);
    }
    return data;
  }
}
