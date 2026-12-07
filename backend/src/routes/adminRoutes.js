import { Router } from 'express';
import {
  getAdminComments,
  getAdminDashboard,
  getAdminPosts,
  getAdminUsers,
  updateAdminUser,
} from '../controllers/adminController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { adminUpdateUserSchema } from '../validators/userValidator.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAdminUsers);
router.patch('/users/:id', validate(adminUpdateUserSchema), updateAdminUser);
router.get('/posts', getAdminPosts);
router.get('/comments', getAdminComments);

export default router;
