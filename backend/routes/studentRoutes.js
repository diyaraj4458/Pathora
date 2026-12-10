import { Router } from 'express';
import { body } from 'express-validator';
import { getProfile, updateProfile } from '../controllers/studentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/profile', getProfile);

router.put(
  '/profile',
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Name must be between 2 and 80 characters.'),
    body('classLevel')
      .optional()
      .isIn([9, 10, 11, 12, '9', '10', '11', '12'])
      .withMessage('Class level must be 9, 10, 11, or 12.'),
    body('interests')
      .optional()
      .isArray({ max: 12 })
      .withMessage('Interests must be an array of at most 12 items.'),
    validateRequest,
  ],
  updateProfile
);

export default router;
