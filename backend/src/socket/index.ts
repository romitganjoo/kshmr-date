import { Server as SocketServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import jwt from 'jsonwebtoken';
import pool from '../config/database';

export const initializeSocket = (httpServer: HTTPServer) => {
  const io = new SocketServer(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN?.split(',') || '*',
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
      socket.data.userId = decoded.userId;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log('User connected:', socket.data.userId);

    socket.on('join_match', ({ matchId }) => {
      socket.join(`match_${matchId}`);
    });

    socket.on('leave_match', ({ matchId }) => {
      socket.leave(`match_${matchId}`);
    });

    socket.on('send_message', async ({ matchId, content }) => {
      try {
        const client = await pool.connect();
        
        const matchResult = await client.query(
          'SELECT * FROM matches WHERE id = $1 AND (user_id_1 = $2 OR user_id_2 = $2)',
          [matchId, socket.data.userId]
        );

        if (matchResult.rows.length === 0) {
          client.release();
          return;
        }

        const match = matchResult.rows[0];
        const receiverId = match.user_id_1 === socket.data.userId ? match.user_id_2 : match.user_id_1;

        const result = await client.query(
          'INSERT INTO messages (match_id, sender_id, receiver_id, content, type) VALUES ($1, $2, $3, $4, $5) RETURNING *',
          [matchId, socket.data.userId, receiverId, content, 'text']
        );

        const message = result.rows[0];
        client.release();

        const messageData = {
          id: message.id,
          matchId: message.match_id,
          senderId: message.sender_id,
          receiverId: message.receiver_id,
          content: message.content,
          type: message.type,
          read: message.read,
          createdAt: message.created_at,
        };

        io.to(`match_${matchId}`).emit('new_message', messageData);
      } catch (error) {
        console.error('Send message error:', error);
      }
    });

    socket.on('mark_read', async ({ matchId, messageIds }) => {
      try {
        const client = await pool.connect();
        
        await client.query(
          'UPDATE messages SET read = true WHERE match_id = $1 AND receiver_id = $2',
          [matchId, socket.data.userId]
        );

        client.release();

        io.to(`match_${matchId}`).emit('message_read', { matchId, messageIds });
      } catch (error) {
        console.error('Mark read error:', error);
      }
    });

    socket.on('typing', ({ matchId, isTyping }) => {
      socket.to(`match_${matchId}`).emit('typing', {
        matchId,
        userId: socket.data.userId,
        isTyping,
      });
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.data.userId);
    });
  });

  return io;
};
