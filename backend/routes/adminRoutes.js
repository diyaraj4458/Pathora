import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  getAdminStats,
  getStudents,
  createCareer,
  updateCareer,
  deleteCareer,
  getAllQuestionsAdmin,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { CAREER_CATEGORIES, QUESTION_CATEGORIES, QUESTION_TYPES } from '../utils/traits.js';

const router = Router();

// Server-side authentication + role authorization
router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/students', getStudents);

router.post(
  '/careers',
  [
    body('title').trim().isLength({ min: 2, max: 100 }).withMessage('Career title is required.'),
    body('category').isIn(CAREER_CATEGORIES).withMessage('Valid career category is required.'),
    body('shortDescription').trim().isLength({ min: 10, max: 260 }).withMessage('Short description is required.'),
    body('description').trim().isLength({ min: 20 }).withMessage('Detailed description is required.'),
    validateRequest,
  ],
  createCareer
);

router.put(
  '/careers/:id',
  [
    param('id').isMongoId().withMessage('Invalid career ID.'),
    body('category').optional().isIn(CAREER_CATEGORIES).withMessage('Invalid career category.'),
    validateRequest,
  ],
  updateCareer
);

router.delete(
  '/careers/:id',
  [param('id').isMongoId().withMessage('Invalid career ID.'), validateRequest],
  deleteCareer
);

router.get('/questions', getAllQuestionsAdmin);

router.post(
  '/questions',
  [
    body('questionText').trim().isLength({ min: 8, max: 400 }).withMessage('Question text is required.'),
    body('category').isIn(QUESTION_CATEGORIES).withMessage('Valid question category is required.'),
    body('questionType').isIn(QUESTION_TYPES).withMessage('Valid question type is required.'),
    body('order').isInt({ min: 1 }).withMessage('Order must be a positive integer.'),
    body('options').isArray({ min: 2 }).withMessage('At least 2 options are required.'),
    validateRequest,
  ],
  createQuestion
);

router.put(
  '/questions/:id',
  [
    param('id').isMongoId().withMessage('Invalid question ID.'),
    body('category').optional().isIn(QUESTION_CATEGORIES).withMessage('Invalid question category.'),
    body('questionType').optional().isIn(QUESTION_TYPES).withMessage('Invalid question type.'),
    validateRequest,
  ],
  updateQuestion
);

router.delete(
  '/questions/:id',
  [param('id').isMongoId().withMessage('Invalid question ID.'), validateRequest],
  deleteQuestion
);

export default router;
