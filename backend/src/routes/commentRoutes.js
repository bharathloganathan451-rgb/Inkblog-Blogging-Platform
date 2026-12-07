import { Router } from 'express';
import { editComment, likeComment, removeComment } from '../controllers/commentController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateCommentSchema } from '../validators/commentValidator.js';

const router = Router();

router.put('/:id', authenticate, validate(updateCommentSchema), editComment);
router.delete('/:id', authenticate, removeComment);
router.post('/:id/like', authenticate, likeComment);

export default router;
