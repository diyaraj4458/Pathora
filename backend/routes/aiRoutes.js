import { Router } from 'express';
import { body } from 'express-validator';
import { getAiStatus, regenerateCareerExplanation, chat } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/status', getAiStatus);

router.post(
  '/career-explanation',
  [
    body('recommendationId').optional().isMongoId().withMessage('Invalid recommendation ID.'),
    validateRequest,
  ],
  regenerateCareerExplanation
);

router.post(
  '/chat',
  [
    body('message')
      .trim()
      .isLength({ min: 2, max: 1000 })
      .withMessage('Please enter a question between 2 and 1000 characters.'),
    body('history').optional().isArray({ max: 20 }).withMessage('Invalid chat history.'),
    validateRequest,
  ],
  chat
);

export default router;
