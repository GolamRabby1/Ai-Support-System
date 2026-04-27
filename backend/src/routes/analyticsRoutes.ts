import { Router } from 'express';
import { analyticsController } from '../controllers/analyticsController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/dashboard',
  authenticate,
  authorize('admin'),
  analyticsController.getDashboard.bind(analyticsController)
);

export default router;
