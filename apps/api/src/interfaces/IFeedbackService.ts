import type { SessionWithTurns, ScoreResult } from '@intervieww/shared';

/**
 * Feedback evaluation service interface.
 * Implementations: FeedbackEngine
 */
export interface IFeedbackService {
  evaluate(session: SessionWithTurns): Promise<ScoreResult>;
}
