import { Router } from 'express';
import {
  changeMyPassword,
  getMyPosts,
  getUserProfile,
  updateMyProfile,
} from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { changePasswordSchema, updateProfileSchema } from '../validators/userValidator.js';

const router = Router();

// Protected user routes placed BEFORE /:username
router.get('/my-posts', authenticate, getMyPosts);
router.put('/profile', authenticate, validate(updateProfileSchema), updateMyProfile);
router.put('/password', authenticate, validate(changePasswordSchema), changeMyPassword);

// Public profile route
router.get('/:username', getUserProfile);

export default router;
