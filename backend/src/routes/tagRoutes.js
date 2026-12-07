import { Router } from 'express';
import { createTag, getTags } from '../controllers/tagController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createTagSchema } from '../validators/categoryValidator.js';

const router = Router();

router.get('/', getTags);
router.post('/', authenticate, validate(createTagSchema), createTag);

export default router;
