import { redis } from '../config/redis.js';
import type { SessionWithTurns } from '@intervieww/shared';

export class RedisSessionRepo {
  private readonly CACHE_TTL_SECONDS = 3600; // 1 hour

  async cacheSession(sessionId: string, data: SessionWithTurns): Promise<void> {
    await redis.set(`session:${sessionId}`, JSON.stringify(data), {
      ex: this.CACHE_TTL_SECONDS
    });
  }

  async getCachedSession(sessionId: string): Promise<SessionWithTurns | null> {
    const data = await redis.get<SessionWithTurns>(`session:${sessionId}`);
    return data;
  }

  async invalidateSessionCache(sessionId: string): Promise<void> {
    await redis.del(`session:${sessionId}`);
  }

  async acquireSessionLock(sessionId: string): Promise<boolean> {
    // Prevent overlapping requests on the same session
    const lockKey = `session:lock:${sessionId}`;
    // Upstash redis doesn't have a direct 'setnx' with 'ex' in the HTTP API shorthand sometimes,
    // but the Node SDK supports standard SET options.
    const acquired = await redis.set(lockKey, 'locked', { nx: true, ex: 10 }); // 10s lock max
    return acquired === 'OK';
  }

  async releaseSessionLock(sessionId: string): Promise<void> {
    await redis.del(`session:lock:${sessionId}`);
  }

  async cacheSessionQuestion(sessionId: string, questionId: string): Promise<void> {
    await redis.set(`session:question:${sessionId}`, questionId, {
      ex: this.CACHE_TTL_SECONDS
    });
  }

  async getSessionQuestion(sessionId: string): Promise<string | null> {
    return await redis.get<string>(`session:question:${sessionId}`);
  }
}
