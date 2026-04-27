import { Router } from 'express';
import { body } from 'express-validator';
import { faqController } from '../controllers/faqController';
import { authenticate, authorize } from '../middleware/auth';
import { validateRequest } from '../middleware/errorHandler';

const router = Router();

// Public routes
router.get('/', faqController.getAllFAQs.bind(faqController));
router.get('/categories', faqController.getCategories.bind(faqController));
router.get('/:id', faqController.getFAQ.bind(faqController));
router.post('/:id/helpful', faqController.markHelpful.bind(faqController));

// Admin routes
router.post('/',
  authenticate, authorize('admin'),
  [
    body('question').trim().isLength({ min: 10, max: 500 }).withMessage('Question required (10-500 chars)'),
    body('answer').trim().isLength({ min: 10, max: 5000 }).withMessage('Answer required'),
    body('category').trim().notEmpty().withMessage('Category required'),
    body('keywords').optional().isArray(),
  ],
  validateRequest,
  faqController.createFAQ.bind(faqController)
);

router.patch('/:id',
  authenticate, authorize('admin'),
  [
    body('question').optional().trim().isLength({ min: 10 }),
    body('answer').optional().trim().isLength({ min: 10 }),
    body('isActive').optional().isBoolean(),
  ],
  validateRequest,
  faqController.updateFAQ.bind(faqController)
);

router.delete('/:id',
  authenticate, authorize('admin'),
  faqController.deleteFAQ.bind(faqController)
);

export default router;
