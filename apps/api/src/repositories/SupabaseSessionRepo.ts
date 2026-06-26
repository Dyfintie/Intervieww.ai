import { supabase } from '../config/supabase.js';
import type { Session, SessionStatus, Turn, SessionWithTurns } from '@intervieww/shared';

export class SupabaseSessionRepo {
  async createSession(userId: string, questionSetId: string | null, role: string, difficulty: 'easy' | 'medium' | 'hard'): Promise<Session> {
    const { data, error } = await supabase
      .from('sessions')
      .insert({
        user_id: userId,
        question_set_id: questionSetId,
        role,
        difficulty,
        status: 'created',
      })
      .select('*')
      .single();

    if (error) {
      throw new Error(`Failed to create session: ${error.message}`);
    }
    return data as Session;
  }

  async updateStatus(sessionId: string, status: SessionStatus): Promise<void> {
    const updateData: any = { status };
    if (status === 'completed' || status === 'abandoned') {
      updateData.ended_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from('sessions')
      .update(updateData)
      .eq('id', sessionId);

    if (error) {
      throw new Error(`Failed to update session status: ${error.message}`);
    }
  }

  async getSessionWithTurns(sessionId: string): Promise<SessionWithTurns | null> {
    // 1. Get Session
    const { data: sessionData, error: sessionError } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (sessionError) {
      if (sessionError.code === 'PGRST116') return null;
      throw new Error(`Failed to fetch session: ${sessionError.message}`);
    }

    // 2. Get Turns
    const { data: turnsData, error: turnsError } = await supabase
      .from('turns')
      .select('*')
      .eq('session_id', sessionId)
      .order('turn_index', { ascending: true });

    if (turnsError) {
      throw new Error(`Failed to fetch session turns: ${turnsError.message}`);
    }

    return {
      ...(sessionData as Session),
      turns: turnsData as Turn[],
    };
  }

  async addTurn(turn: Omit<Turn, 'id' | 'created_at'>): Promise<Turn> {
    const { data, error } = await supabase
      .from('turns')
      .insert(turn)
      .select('*')
      .single();

    if (error) {
      throw new Error(`Failed to add turn: ${error.message}`);
    }
    return data as Turn;
  }

  async getUserSessions(userId: string): Promise<Session[]> {
    const { data, error } = await supabase
      .from('sessions')
      .select('*, scores(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch user sessions: ${error.message}`);
    }
    return data as Session[];
  }
}
