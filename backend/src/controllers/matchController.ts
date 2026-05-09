import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import pool from '../config/database';

const safeParse = (val: any, fallback: any) => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'object') return val;
  try { return JSON.parse(val); } catch { return fallback; }
};

export const getMatches = async (req: AuthRequest, res: Response) => {
  const client = await pool.connect();
  
  try {
    const result = await client.query(
      `SELECT m.*, 
        u1.id as u1_id, u1.first_name as u1_first_name, u1.last_name as u1_last_name, 
        u1.photos as u1_photos, u1.bio as u1_bio, u1.verified as u1_verified,
        u2.id as u2_id, u2.first_name as u2_first_name, u2.last_name as u2_last_name, 
        u2.photos as u2_photos, u2.bio as u2_bio, u2.verified as u2_verified,
        (SELECT content FROM messages WHERE match_id = m.id ORDER BY created_at DESC LIMIT 1) as last_message_content,
        (SELECT created_at FROM messages WHERE match_id = m.id ORDER BY created_at DESC LIMIT 1) as last_message_time,
        (SELECT COUNT(*) FROM messages WHERE match_id = m.id AND receiver_id = $1 AND read = false) as unread_count
       FROM matches m
       JOIN users u1 ON m.user_id_1 = u1.id
       JOIN users u2 ON m.user_id_2 = u2.id
       WHERE m.user_id_1 = $1 OR m.user_id_2 = $1
       ORDER BY m.created_at DESC`,
      [req.userId]
    );

    const matches = result.rows.map(row => {
      const isUser1 = row.user_id_1 === req.userId;
      const otherUser = isUser1 ? {
        id: row.u2_id,
        firstName: row.u2_first_name,
        lastName: row.u2_last_name,
        photos: safeParse(row.u2_photos, []),
        bio: row.u2_bio,
        verified: row.u2_verified,
      } : {
        id: row.u1_id,
        firstName: row.u1_first_name,
        lastName: row.u1_last_name,
        photos: safeParse(row.u1_photos, []),
        bio: row.u1_bio,
        verified: row.u1_verified,
      };

      return {
        id: row.id,
        userId1: row.user_id_1,
        userId2: row.user_id_2,
        user1: isUser1 ? null : otherUser,
        user2: isUser1 ? otherUser : null,
        matchedAt: row.created_at,
        lastMessage: row.last_message_content ? {
          content: row.last_message_content,
          createdAt: row.last_message_time,
        } : null,
        unreadCount: parseInt(row.unread_count || '0'),
      };
    });

    res.json({ success: true, data: matches });
  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  } finally {
    client.release();
  }
};

export const getMessages = async (req: AuthRequest, res: Response) => {
  const client = await pool.connect();
  
  try {
    const { matchId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = 50;
    const offset = (page - 1) * limit;

    const matchResult = await client.query(
      'SELECT * FROM matches WHERE id = $1 AND (user_id_1 = $2 OR user_id_2 = $2)',
      [matchId, req.userId]
    );

    if (matchResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Match not found' });
    }

    const result = await client.query(
      `SELECT * FROM messages 
       WHERE match_id = $1 
       ORDER BY created_at DESC 
       LIMIT $2 OFFSET $3`,
      [matchId, limit, offset]
    );

    const messages = result.rows.map(row => ({
      id: row.id,
      matchId: row.match_id,
      senderId: row.sender_id,
      receiverId: row.receiver_id,
      content: row.content,
      type: row.type,
      read: row.read,
      createdAt: row.created_at,
    }));

    res.json({ success: true, data: messages });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  } finally {
    client.release();
  }
};

export const sendMessage = async (req: AuthRequest, res: Response) => {
  const client = await pool.connect();
  
  try {
    const { matchId } = req.params;
    const { content, type = 'text' } = req.body;

    const matchResult = await client.query(
      'SELECT * FROM matches WHERE id = $1 AND (user_id_1 = $2 OR user_id_2 = $2)',
      [matchId, req.userId]
    );

    if (matchResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Match not found' });
    }

    const match = matchResult.rows[0];
    const receiverId = match.user_id_1 === req.userId ? match.user_id_2 : match.user_id_1;

    const result = await client.query(
      'INSERT INTO messages (match_id, sender_id, receiver_id, content, type) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [matchId, req.userId, receiverId, content, type]
    );

    const message = result.rows[0];

    res.json({
      success: true,
      data: {
        id: message.id,
        matchId: message.match_id,
        senderId: message.sender_id,
        receiverId: message.receiver_id,
        content: message.content,
        type: message.type,
        read: message.read,
        createdAt: message.created_at,
      },
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  } finally {
    client.release();
  }
};

export const markMessagesAsRead = async (req: AuthRequest, res: Response) => {
  const client = await pool.connect();
  
  try {
    const { matchId } = req.params;

    await client.query(
      'UPDATE messages SET read = true WHERE match_id = $1 AND receiver_id = $2',
      [matchId, req.userId]
    );

    res.json({ success: true, message: 'Messages marked as read' });
  } catch (error) {
    console.error('Mark messages as read error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  } finally {
    client.release();
  }
};

export const unmatch = async (req: AuthRequest, res: Response) => {
  const client = await pool.connect();
  
  try {
    const { matchId } = req.params;

    await client.query('BEGIN');

    await client.query(
      'DELETE FROM messages WHERE match_id = $1',
      [matchId]
    );

    await client.query(
      'DELETE FROM matches WHERE id = $1 AND (user_id_1 = $2 OR user_id_2 = $2)',
      [matchId, req.userId]
    );

    await client.query('COMMIT');

    res.json({ success: true, message: 'Unmatched successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Unmatch error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  } finally {
    client.release();
  }
};
