import { Router } from 'express';
import { body } from 'express-validator';
import { register, login, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Full name must be between 2 and 80 characters.'),
    body('email').trim().isEmail().withMessage('Please enter a valid email address.').normalizeEmail(),
    body('password')
      .isLength({ min: 8, max: 72 })
      .withMessage('Password must be at least 8 characters long.'),
    body('classLevel')
      .isIn([9, 10, 11, 12, '9', '10', '11', '12'])
      .withMessage('Current class must be 9, 10, 11, or 12.'),
    body('interests').optional().isArray({ max: 12 }).withMessage('Interests must be a list of up to 12 items.'),
    body('consentAccepted')
      .custom((val) => val === true || val === 'true')
      .withMessage('Please accept the student privacy notice to continue.'),
    validateRequest,
  ],
  register
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Please enter a valid email address.').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required.'),
    validateRequest,
  ],
  login
);

router.get('/me', protect, getMe);

export default router;
