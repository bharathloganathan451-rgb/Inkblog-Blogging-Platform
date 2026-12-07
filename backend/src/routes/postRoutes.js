import { Router } from 'express';
import {
  archivePost,
  createNewPost,
  getPost,
  getPosts,
  publishPost,
  removePost,
  updateExistingPost,
} from '../controllers/postController.js';
import { addComment, getPostComments } from '../controllers/commentController.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createPostSchema, updatePostSchema } from '../validators/postValidator.js';
import { createCommentSchema } from '../validators/commentValidator.js';

const router = Router();

router.get('/', getPosts);
router.post('/', authenticate, validate(createPostSchema), createNewPost);

// Comments nested under posts
router.get('/:id/comments', optionalAuth, getPostComments);
router.post('/:id/comments', authenticate, validate(createCommentSchema), addComment);

// Status transitions
router.patch('/:id/publish', authenticate, publishPost);
router.patch('/:id/archive', authenticate, archivePost);

// Single post CRUD
router.get('/:slug', optionalAuth, getPost);
router.put('/:id', authenticate, validate(updatePostSchema), updateExistingPost);
router.delete('/:id', authenticate, removePost);

export default router;
