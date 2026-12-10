import { Router } from 'express';
import { getCareers, getCategories, getCareerBySlug } from '../controllers/careerController.js';

const router = Router();

router.get('/', getCareers);
router.get('/categories', getCategories);
router.get('/:slug', getCareerBySlug);

export default router;
