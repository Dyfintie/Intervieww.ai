import { Server, Socket } from 'socket.io';
import { orchestrator, scoreRepo, sessionRepo } from './di/container.js';
import { logger } from './utils/logger.js';
import { supabase } from './config/supabase.js';

export function setupSocketServer(io: Server) {
  // Middleware for Socket Auth — use Supabase to verify ES256 tokens
  io.use(async (socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }
    try {
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (error || !user) {
        return next(new Error('Authentication error'));
      }
      socket.data.user = {
        id: user.id,
        email: user.email || '',
        displayName: user.user_metadata?.full_name || user.user_metadata?.name || user.user_metadata?.display_name || user.email?.split('@')[0] || 'User',
      };
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: Socket) => {
    logger.info({ socketId: socket.id, user: socket.data.user?.id }, 'Client connected to WS');

    socket.on('join_session', (sessionId: string) => {
      socket.join(sessionId);
      logger.info({ socketId: socket.id, sessionId }, 'Joined session room');
    });

    socket.on('voice_turn', async (data: { sessionId: string, audioBase64: string, mimeType: string }) => {
      const { sessionId, audioBase64, mimeType } = data;
      
      if (!sessionId || !audioBase64) {
        socket.emit('turn_error', { error: 'Missing session ID or audio buffer.' });
        return;
      }

      const audioBuffer = Buffer.from(audioBase64, 'base64');

      try {
        const stream = orchestrator.processVoiceTurn(sessionId, audioBuffer, mimeType);
        
        for await (const event of stream) {
          switch (event.type) {
            case 'text':
              socket.emit('turn_text', event.data);
              break;
            case 'reasoning':
              socket.emit('turn_reasoning', { text: event.data });
              break;
            case 'audio':
              socket.emit('turn_audio', event.data);
              break;
            case 'error':
              socket.emit('turn_error', { error: event.data });
              break;
            case 'session_ended':
              // Time limit reached — auto-end the session and generate feedback
              socket.emit('turn_complete');
              try {
                const session = await sessionRepo.getSessionWithTurns(sessionId);
                if (session) {
                  const scores = await orchestrator.endSession(sessionId);
                  await scoreRepo.saveScore(sessionId, session.user_id, scores);
                  socket.emit('session_feedback', scores);
                }
              } catch (fbErr) {
                logger.error({ fbErr }, 'Failed to generate feedback after time-up');
                socket.emit('session_feedback', null);
              }
              return; // Don't emit turn_complete again
          }
        }
        
        socket.emit('turn_complete');
      } catch (err: any) {
        logger.error({ err }, 'Unhandled error in voice_turn socket event');
        socket.emit('turn_error', { error: 'Internal server error.' });
      }
    });

    // Manual end session — user clicks "End Interview"
    socket.on('end_session', async (data: { sessionId: string }) => {
      const { sessionId } = data;
      logger.info({ socketId: socket.id, sessionId }, 'Client requested session end');

      try {
        const scores = await orchestrator.endSession(sessionId);
        
        // Save scores to DB
        const session = await sessionRepo.getSessionWithTurns(sessionId);
        if (session) {
          await scoreRepo.saveScore(sessionId, session.user_id, scores);
        }

        socket.emit('session_feedback', scores);
      } catch (err: any) {
        logger.error({ err, sessionId }, 'Failed to end session and generate feedback');
        socket.emit('turn_error', { error: 'Failed to generate feedback: ' + err.message });
      }
    });

    socket.on('disconnect', () => {
      logger.info({ socketId: socket.id }, 'Client disconnected from WS');
    });
  });
}
