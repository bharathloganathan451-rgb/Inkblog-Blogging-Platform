import { Router } from 'express';
import { uploadSingleImage } from '../controllers/uploadController.js';
import { authenticate } from '../middleware/auth.js';
import { uploadImage } from '../config/upload.js';

const router = Router();

router.post('/image', authenticate, uploadImage.single('image'), uploadSingleImage);

export default router;
