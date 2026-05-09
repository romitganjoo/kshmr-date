import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/database';

const safeParse = (val: any, fallback: any) => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'object') return val;
  try { return JSON.parse(val); } catch { return fallback; }
};

export const signup = async (req: Request, res: Response) => {
  const client = await pool.connect();
  
  try {
    const { email, password, firstName, lastName, dateOfBirth, gender } = req.body;

    const existingUser = await client.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ success: false, error: 'Email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await client.query(
      `INSERT INTO users (email, password, first_name, last_name, date_of_birth, gender, photos, preferences)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, email, first_name, last_name, date_of_birth, gender, photos, verified, created_at`,
      [
        email,
        hashedPassword,
        firstName,
        lastName,
        dateOfBirth,
        gender,
        JSON.stringify([]),
        JSON.stringify({ minAge: 18, maxAge: 100, maxDistance: 50, interestedIn: [gender === 'male' ? 'female' : 'male'] })
      ]
    );

    const user = result.rows[0];

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!);

    const refreshToken = jwt.sign({ userId: user.id }, process.env.JWT_REFRESH_SECRET!);

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          dateOfBirth: user.date_of_birth,
          gender: user.gender,
          photos: safeParse(user.photos, []),
          verified: user.verified,
          createdAt: user.created_at,
          preferences: safeParse(user.preferences, {}),
          location: { latitude: 0, longitude: 0 }
        },
        token,
        refreshToken,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  } finally {
    client.release();
  }
};

export const login = async (req: Request, res: Response) => {
  const client = await pool.connect();
  
  try {
    const { email, password } = req.body;

    const result = await client.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!);

    const refreshToken = jwt.sign({ userId: user.id }, process.env.JWT_REFRESH_SECRET!);

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          dateOfBirth: user.date_of_birth,
          gender: user.gender,
          bio: user.bio,
          photos: safeParse(user.photos, []),
          verified: user.verified,
          occupation: user.occupation,
          education: user.education,
          preferences: safeParse(user.preferences, {}),
          location: safeParse(user.location, { latitude: 0, longitude: 0 }),
          createdAt: user.created_at,
        },
        token,
        refreshToken,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  } finally {
    client.release();
  }
};

export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ success: false, error: 'No refresh token provided' });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as { userId: string };

    const token = jwt.sign({ userId: decoded.userId }, process.env.JWT_SECRET!);

    const newRefreshToken = jwt.sign({ userId: decoded.userId }, process.env.JWT_REFRESH_SECRET!);

    res.json({
      success: true,
      data: { token, refreshToken: newRefreshToken },
    });
  } catch (error) {
    res.status(401).json({ success: false, error: 'Invalid refresh token' });
  }
};
