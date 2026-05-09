import { Router } from 'express';
import { signup, login, refreshToken } from '../controllers/authController';
import { getProfile, updateProfile, uploadPhoto, deletePhoto } from '../controllers/userController';
import { getDiscoverUsers, swipe } from '../controllers/swipeController';
import { getMatches, getMessages, sendMessage, markMessagesAsRead, unmatch } from '../controllers/matchController';
import { authenticate } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.post('/auth/signup', signup);
router.post('/auth/login', login);
router.post('/auth/refresh', refreshToken);
router.post('/auth/logout', authenticate, (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

router.get('/users/me', authenticate, getProfile);
router.put('/users/me', authenticate, updateProfile);
router.post('/users/photos', authenticate, upload.single('photo'), uploadPhoto);
router.delete('/users/photos', authenticate, deletePhoto);

router.get('/discover', authenticate, getDiscoverUsers);
router.post('/swipes', authenticate, swipe);

router.get('/matches', authenticate, getMatches);
router.get('/matches/:matchId/messages', authenticate, getMessages);
router.post('/matches/:matchId/messages', authenticate, sendMessage);
router.put('/matches/:matchId/read', authenticate, markMessagesAsRead);
router.delete('/matches/:matchId', authenticate, unmatch);

export default router;
