import { Redis } from '@upstash/redis';

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

// We use a mock or throw if missing in production, but for dev we can handle missing gracefully or throw.
// It's safer to throw if not provided to ensure it's configured.
if (!redisUrl || !redisToken) {
    console.warn('Missing UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN. Redis functions will fail if called.');
}

// Initialize Upstash Redis client
export const redis = new Redis({
  url: redisUrl || '',
  token: redisToken || '',
});
