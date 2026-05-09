import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import pool from '../config/database';

const safeParse = (val: any, fallback: any) => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'object') return val;
  try { return JSON.parse(val); } catch { return fallback; }
};
import cloudinary from '../config/cloudinary';

export const getProfile = async (req: AuthRequest, res: Response) => {
  const client = await pool.connect();
  
  try {
    const result = await client.query(
      'SELECT * FROM users WHERE id = $1',
      [req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const user = result.rows[0];

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        dateOfBirth: user.date_of_birth,
        gender: user.gender,
        bio: user.bio,
        photos: safeParse(user.photos, []),
        location: safeParse(user.location, { latitude: 0, longitude: 0 }),
        preferences: safeParse(user.preferences, {}),
        interests: safeParse(user.interests, []),
        occupation: user.occupation,
        education: user.education,
        height: user.height,
        religion: user.religion,
        verified: user.verified,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
      },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  } finally {
    client.release();
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  const client = await pool.connect();
  
  try {
    const updates = req.body;
    const allowedFields = ['firstName', 'lastName', 'bio', 'occupation', 'education', 'height', 'religion', 'interests', 'preferences', 'location', 'photos'];
    
    const updateFields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.keys(updates).forEach(key => {
      if (allowedFields.includes(key)) {
        const dbField = key.replace(/([A-Z])/g, '_$1').toLowerCase();
        updateFields.push(`${dbField} = $${paramCount}`);
        
        if (typeof updates[key] === 'object') {
          values.push(JSON.stringify(updates[key]));
        } else {
          values.push(updates[key]);
        }
        paramCount++;
      }
    });

    if (updateFields.length === 0) {
      return res.status(400).json({ success: false, error: 'No valid fields to update' });
    }

    values.push(req.userId);
    const query = `UPDATE users SET ${updateFields.join(', ')}, updated_at = NOW() WHERE id = $${paramCount} RETURNING *`;

    const result = await client.query(query, values);
    const user = result.rows[0];

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        dateOfBirth: user.date_of_birth,
        gender: user.gender,
        bio: user.bio,
        photos: safeParse(user.photos, []),
        location: safeParse(user.location, { latitude: 0, longitude: 0 }),
        preferences: safeParse(user.preferences, {}),
        interests: safeParse(user.interests, []),
        occupation: user.occupation,
        education: user.education,
        height: user.height,
        religion: user.religion,
        verified: user.verified,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
      },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  } finally {
    client.release();
  }
};

export const uploadPhoto = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'kashmiri-dating',
          transformation: [
            { width: 1024, height: 1024, crop: 'limit' },
            { quality: 'auto' },
          ],
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(req.file!.buffer);
    });

    const photoUrl = (result as any).secure_url;

    res.json({
      success: true,
      data: { url: photoUrl },
    });
  } catch (error) {
    console.error('Upload photo error:', error);
    res.status(500).json({ success: false, error: 'Failed to upload photo' });
  }
};

export const deletePhoto = async (req: AuthRequest, res: Response) => {
  const client = await pool.connect();
  
  try {
    const { photoUrl } = req.body;

    const result = await client.query(
      'SELECT photos FROM users WHERE id = $1',
      [req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const photos = safeParse(result.rows[0].photos, []);
    const updatedPhotos = photos.filter((p: string) => p !== photoUrl);

    await client.query(
      'UPDATE users SET photos = $1, updated_at = NOW() WHERE id = $2',
      [JSON.stringify(updatedPhotos), req.userId]
    );

    const publicId = photoUrl.split('/').pop()?.split('.')[0];
    if (publicId) {
      await cloudinary.uploader.destroy(`kashmiri-dating/${publicId}`);
    }

    res.json({ success: true, message: 'Photo deleted successfully' });
  } catch (error) {
    console.error('Delete photo error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  } finally {
    client.release();
  }
};
