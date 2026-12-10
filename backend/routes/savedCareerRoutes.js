import { Router } from 'express';
import { param } from 'express-validator';
import {
  getSavedCareers,
  saveCareer,
  removeSavedCareer,
} from '../controllers/savedCareerController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getSavedCareers);

router.post(
  '/:careerId',
  [param('careerId').isMongoId().withMessage('Invalid career ID.'), validateRequest],
  saveCareer
);

router.delete(
  '/:careerId',
  [param('careerId').isMongoId().withMessage('Invalid career ID.'), validateRequest],
  removeSavedCareer
);

export default router;
