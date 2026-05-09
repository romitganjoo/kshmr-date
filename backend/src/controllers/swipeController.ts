import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import pool from '../config/database';
import { getDistance } from 'geolib';

const safeParse = (val: any, fallback: any) => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'object') return val;
  try { return JSON.parse(val); } catch { return fallback; }
};

export const getDiscoverUsers = async (req: AuthRequest, res: Response) => {
  const client = await pool.connect();
  
  try {
    const limit = parseInt(req.query.limit as string) || 20;

    const currentUserResult = await client.query(
      'SELECT * FROM users WHERE id = $1',
      [req.userId]
    );

    if (currentUserResult.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const currentUser = currentUserResult.rows[0];
    const preferences = safeParse(currentUser.preferences, {});
    const currentLocation = safeParse(currentUser.location, { latitude: 0, longitude: 0 });

    const swipedUsersResult = await client.query(
      'SELECT target_user_id FROM swipes WHERE user_id = $1',
      [req.userId]
    );

    const swipedUserIds = swipedUsersResult.rows.map(row => row.target_user_id);
    swipedUserIds.push(req.userId!);

    const placeholders = swipedUserIds.map((_, i) => `$${i + 2}`).join(',');
    const query = `
      SELECT * FROM users 
      WHERE id NOT IN (${placeholders})
      AND gender = ANY($1)
      ORDER BY RANDOM()
      LIMIT ${limit}
    `;

    const result = await client.query(query, [preferences.interestedIn || ['female'], ...swipedUserIds]);

    const users = result.rows
      .map(user => {
        const userLocation = safeParse(user.location, { latitude: 0, longitude: 0 });
        const hasLocation = currentLocation.latitude !== 0 && currentLocation.longitude !== 0
          && userLocation.latitude !== 0 && userLocation.longitude !== 0;

        if (hasLocation) {
          const distance = getDistance(
            { latitude: currentLocation.latitude, longitude: currentLocation.longitude },
            { latitude: userLocation.latitude, longitude: userLocation.longitude }
          ) / 1000;

          if (distance > (preferences.maxDistance || 50)) {
            return null;
          }
        }

        const age = new Date().getFullYear() - new Date(user.date_of_birth).getFullYear();
        if (age < (preferences.minAge || 18) || age > (preferences.maxAge || 100)) {
          return null;
        }

        return {
          id: user.id,
          firstName: user.first_name,
          lastName: user.last_name,
          dateOfBirth: user.date_of_birth,
          gender: user.gender,
          bio: user.bio,
          photos: safeParse(user.photos, []),
          location: userLocation,
          occupation: user.occupation,
          education: user.education,
          height: user.height,
          verified: user.verified,
          interests: safeParse(user.interests, []),
        };
      })
      .filter(user => user !== null);

    res.json({ success: true, data: users });
  } catch (error) {
    console.error('Get discover users error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  } finally {
    client.release();
  }
};

export const swipe = async (req: AuthRequest, res: Response) => {
  const client = await pool.connect();
  
  try {
    const { targetUserId, action } = req.body;

    await client.query('BEGIN');

    await client.query(
      'INSERT INTO swipes (user_id, target_user_id, action) VALUES ($1, $2, $3)',
      [req.userId, targetUserId, action]
    );

    if (action === 'like' || action === 'superlike') {
      const reciprocalSwipeResult = await client.query(
        'SELECT * FROM swipes WHERE user_id = $1 AND target_user_id = $2 AND action IN ($3, $4)',
        [targetUserId, req.userId, 'like', 'superlike']
      );

      if (reciprocalSwipeResult.rows.length > 0) {
        const matchResult = await client.query(
          'INSERT INTO matches (user_id_1, user_id_2) VALUES ($1, $2) RETURNING *',
          [req.userId, targetUserId]
        );

        const match = matchResult.rows[0];

        const [user1Result, user2Result] = await Promise.all([
          client.query('SELECT * FROM users WHERE id = $1', [req.userId]),
          client.query('SELECT * FROM users WHERE id = $1', [targetUserId]),
        ]);

        await client.query('COMMIT');

        return res.json({
          success: true,
          data: {
            match: {
              id: match.id,
              userId1: match.user_id_1,
              userId2: match.user_id_2,
              user1: formatUser(user1Result.rows[0]),
              user2: formatUser(user2Result.rows[0]),
              matchedAt: match.created_at,
            },
          },
        });
      }
    }

    await client.query('COMMIT');
    res.json({ success: true, data: {} });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Swipe error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  } finally {
    client.release();
  }
};

const formatUser = (user: any) => ({
  id: user.id,
  email: user.email,
  firstName: user.first_name,
  lastName: user.last_name,
  dateOfBirth: user.date_of_birth,
  gender: user.gender,
  bio: user.bio,
  photos: safeParse(user.photos, []),
  location: safeParse(user.location, { latitude: 0, longitude: 0 }),
  occupation: user.occupation,
  education: user.education,
  verified: user.verified,
});
