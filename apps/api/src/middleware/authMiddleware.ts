import type { Request, Response, NextFunction } from 'express';
import { supabase } from '../config/supabase.js';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
}

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Missing token' });
    return;
  }

  try {
    // Use Supabase's own auth to verify the token.
    // This handles ES256/RS256/HS256 automatically — no manual secret needed.
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      console.error('[AUTH] Token verification failed:', error?.message);
      res.status(401).json({ error: 'Unauthorized: Invalid token' });
      return;
    }

    // Map Supabase Auth user to our AuthUser interface
    req.user = {
      id: user.id,
      email: user.email || '',
      displayName: user.user_metadata?.full_name || user.user_metadata?.name || user.user_metadata?.display_name || user.email?.split('@')[0] || 'User',
    };

    next();
  } catch (err: any) {
    console.error('[AUTH] Unexpected error:', err.message);
    res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
}
