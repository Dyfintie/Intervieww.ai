import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';

const SUPABASE_JWT_SECRET = process.env.SUPABASE_JWT_SECRET || 'your-supabase-jwt-secret';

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

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Missing token' });
    return;
  }

  try {
    // Verify the Supabase JWT using the Supabase JWT Secret
    const decoded = jwt.verify(token, SUPABASE_JWT_SECRET) as any;
    
    // Map Supabase JWT claims to our AuthUser interface
    req.user = {
      id: decoded.sub, // Supabase stores the user ID in the 'sub' claim
      email: decoded.email,
      displayName: decoded.user_metadata?.full_name || decoded.user_metadata?.display_name || decoded.email.split('@')[0],
    };
    
    next();
  } catch (err) {
    res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
}
