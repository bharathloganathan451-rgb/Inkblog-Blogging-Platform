import { Router } from 'express';
import {
  getDashboardStats,
  getMyArticles,
  getMyComments,
} from '../controllers/dashboardController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/stats', getDashboardStats);
router.get('/my-articles', getMyArticles);
router.get('/my-comments', getMyComments);

export default router;
