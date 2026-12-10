import { Router } from 'express';
import { param } from 'express-validator';
import {
  getLatestRecommendation,
  getRecommendationById,
} from '../controllers/recommendationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/latest', getLatestRecommendation);
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid recommendation ID.'), validateRequest],
  getRecommendationById
);

export default router;
