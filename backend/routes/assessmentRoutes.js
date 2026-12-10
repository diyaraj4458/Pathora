import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  getQuestions,
  startAssessment,
  saveAnswers,
  submitAssessment,
  getHistory,
} from '../controllers/assessmentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/questions', getQuestions);
router.get('/history', getHistory);

router.post('/start', startAssessment);

router.put(
  '/:id/answers',
  [
    param('id').isMongoId().withMessage('Invalid assessment ID.'),
    body('answers').optional().isArray().withMessage('Answers must be an array.'),
    body('currentStep').optional().isInt({ min: 0 }).withMessage('currentStep must be a non-negative integer.'),
    validateRequest,
  ],
  saveAnswers
);

router.post(
  '/:id/submit',
  [param('id').isMongoId().withMessage('Invalid assessment ID.'), validateRequest],
  submitAssessment
);

export default router;
