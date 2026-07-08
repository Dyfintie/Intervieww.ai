import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { SupabaseSessionRepo } from '../repositories/SupabaseSessionRepo.js';
import { SupabaseScoreRepo } from '../repositories/SupabaseScoreRepo.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const CreateSessionSchema = z.object({
  role: z.string().min(2),
  difficulty: z.enum(['easy', 'medium', 'hard']),
});

export function createSessionRouter(sessionRepo: SupabaseSessionRepo, scoreRepo?: SupabaseScoreRepo) {
  const router = Router();
  router.use(authMiddleware);

  router.post('/', async (req: Request, res: Response) => {
    try {
      if (!req.user) return;
      
      const result = CreateSessionSchema.safeParse(req.body);
      if (!result.success) {
        res.status(400).json({ error: 'Invalid input', details: result.error.format() });
        return;
      }

      const { role, difficulty } = result.data;
      
      // Ensure the user exists in public.users (Supabase Auth doesn't automatically sync to public schema without a trigger)
      const { supabase } = await import('../config/supabase.js');
      const { error: upsertErr } = await supabase.from('users').upsert({
        id: req.user.id,
        email: req.user.email,
        display_name: req.user.displayName,
        password_hash: 'supabase_auth' // Dummy hash since they use Supabase Auth
      }, { onConflict: 'id' });

      if (upsertErr) {
        throw new Error(`Failed to sync user to public schema: ${upsertErr.message}`);
      }

      const session = await sessionRepo.createSession(req.user.id, null, role, difficulty);
      res.status(201).json(session);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  router.get('/', async (req: Request, res: Response) => {
    try {
      if (!req.user) return;
      const sessions = await sessionRepo.getUserSessions(req.user.id);
      res.json(sessions);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  router.get('/:id', async (req: Request, res: Response) => {
    try {
      if (!req.user) return;
      const session = await sessionRepo.getSessionWithTurns(req.params.id);
      
      if (!session) {
        res.status(404).json({ error: 'Session not found' });
        return;
      }

      if (session.user_id !== req.user.id) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }

      res.json(session);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get score/feedback for a session
  router.get('/:id/score', async (req: Request, res: Response) => {
    try {
      if (!req.user) return;
      if (!scoreRepo) {
        res.status(501).json({ error: 'Score service not configured' });
        return;
      }

      const score = await scoreRepo.getScoreBySessionId(req.params.id);
      if (!score) {
        res.status(404).json({ error: 'Score not found for this session' });
        return;
      }

      res.json(score);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
