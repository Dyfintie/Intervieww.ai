import { supabase } from '../config/supabase.js';
import type { Question } from '@intervieww/shared';

export class SupabaseQuestionRepo {
  async getQuestionsBySetId(setId: string): Promise<Question[]> {
    // Requires a join through question_set_questions table if many-to-many.
    // Based on schema, questions belong to categories, and sets probably select from categories.
    // For simplicity based on current schema, we might select randomly based on role/difficulty or from specific categories.
    // Let's implement category-based fetching.
    throw new Error('Not implemented: getQuestionsBySetId. Use category or semantic search.');
  }

  async getQuestionsByCategory(categoryId: string): Promise<Question[]> {
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .eq('category_id', categoryId);

    if (error) {
      throw new Error(`Failed to fetch questions by category: ${error.message}`);
    }
    return data as Question[];
  }

  async getRandomByDifficulty(difficulty: 'easy' | 'medium' | 'hard'): Promise<Question | null> {
    // Fetch all questions for this difficulty, then pick one at random
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .eq('difficulty', difficulty);

    if (error) {
      throw new Error(`Failed to fetch questions by difficulty: ${error.message}`);
    }

    if (!data || data.length === 0) return null;

    const randomIndex = Math.floor(Math.random() * data.length);
    return data[randomIndex] as Question;
  }

  async searchSimilar(embedding: number[], limit: number = 5, difficulty?: 'easy' | 'medium' | 'hard'): Promise<Question[]> {
    // Requires a stored procedure (RPC) in Supabase to use pgvector order by `<=>` (cosine distance)
    // We will assume an RPC function `match_questions` exists.
    // If not, we will need to create it in the migration.
    // Let's format the embedding array as a string for pgvector: '[0.1, 0.2, ...]'
    const embeddingString = `[${embedding.join(',')}]`;

    // We can use the rpc call for this
    const { data, error } = await supabase.rpc('match_questions', {
      query_embedding: embeddingString,
      match_threshold: 0.7, // Adjust as needed
      match_count: limit,
      filter_difficulty: difficulty || null
    });

    if (error) {
      throw new Error(`Failed to search similar questions: ${error.message}`);
    }
    return data as Question[];
  }
}
