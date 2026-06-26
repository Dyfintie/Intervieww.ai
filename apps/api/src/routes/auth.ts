import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { SignupRequestSchema, LoginRequestSchema } from '@intervieww/shared';
import { SupabaseUserRepo } from '../repositories/SupabaseUserRepo.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-for-dev';
const SALT_ROUNDS = 10;

export function createAuthRouter(userRepo: SupabaseUserRepo) {
  const router = Router();

  router.post('/signup', async (req: Request, res: Response) => {
    try {
      const result = SignupRequestSchema.safeParse(req.body);
      if (!result.success) {
        res.status(400).json({ error: 'Invalid input', details: result.error.format() });
        return;
      }

      const { email, password, display_name } = result.data;
      
      const existingUser = await userRepo.findByEmail(email);
      if (existingUser) {
        res.status(409).json({ error: 'Email already exists' });
        return;
      }

      const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
      const user = await userRepo.createUser(email, passwordHash, display_name);

      const token = jwt.sign(
        { id: user.id, email: user.email, displayName: user.display_name },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({ user, token });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  router.post('/login', async (req: Request, res: Response) => {
    try {
      const result = LoginRequestSchema.safeParse(req.body);
      if (!result.success) {
        res.status(400).json({ error: 'Invalid input', details: result.error.format() });
        return;
      }

      const { email, password } = result.data;
      
      const user = await userRepo.findByEmail(email);
      if (!user) {
        res.status(401).json({ error: 'Invalid credentials' });
        return;
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        res.status(401).json({ error: 'Invalid credentials' });
        return;
      }

      const { password_hash, ...userWithoutPassword } = user;

      const token = jwt.sign(
        { id: user.id, email: user.email, displayName: user.display_name },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({ user: userWithoutPassword, token });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  router.get('/me', authMiddleware, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }
      
      const user = await userRepo.findById(req.user.id);
      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }
      
      res.json({ user });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}
