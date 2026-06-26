import './env.js';
import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import { pino } from 'pino';

// ─── Logger ────────────────────────────────
import { logger } from './utils/logger.js';
export { logger };

// ─── Express App ───────────────────────────
const app = express();
const httpServer = createServer(app);

// ─── Socket.IO ─────────────────────────────
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
  maxHttpBufferSize: 5 * 1024 * 1024, // 5MB for audio chunks
});

// ─── Middleware ─────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// ─── Health Check ──────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'intervieww-api',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ─── API Routes ─────────────────────────────
import { createSessionRouter } from './routes/session.js';
import { SupabaseUserRepo } from './repositories/SupabaseUserRepo.js';
import { SupabaseSessionRepo } from './repositories/SupabaseSessionRepo.js';
import { SupabaseScoreRepo } from './repositories/SupabaseScoreRepo.js';

const userRepo = new SupabaseUserRepo();
const sessionRepo = new SupabaseSessionRepo();
const scoreRepo = new SupabaseScoreRepo();

app.use('/api/sessions', createSessionRouter(sessionRepo, scoreRepo));

app.get('/api', (_req, res) => {
  res.json({ message: 'Intervieww.ai API v1' });
});

// ─── WebSocket Setup ────────────────────────
import { setupSocketServer } from './socket.js';
setupSocketServer(io);

// ─── Start Server ──────────────────────────
const PORT = parseInt(process.env.PORT || '3001', 10);

httpServer.listen(PORT, () => {
  logger.info(`🚀 Intervieww.ai API running on http://localhost:${PORT}`);
  logger.info(`📡 WebSocket server attached`);
});

export { app, io, httpServer };
