import { Router } from 'express';
import { body } from 'express-validator';
import { authController } from '../controllers/authController';
import { authenticate, authorize } from '../middleware/auth';
import { validateRequest } from '../middleware/errorHandler';

const router = Router();

// POST /api/auth/register
router.post('/register',
  [
    body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['user', 'admin']).withMessage('Invalid role'),
  ],
  validateRequest,
  authController.register.bind(authController)
);

// POST /api/auth/login
router.post('/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required'),
  ],
  validateRequest,
  authController.login.bind(authController)
);

// POST /api/auth/refresh
router.post('/refresh',
  body('refreshToken').notEmpty().withMessage('Refresh token required'),
  validateRequest,
  authController.refreshToken.bind(authController)
);

// GET /api/auth/me
router.get('/me', authenticate, authController.getMe.bind(authController));

// GET /api/auth/users (admin only)
router.get('/users',
  authenticate,
  authorize('admin'),
  authController.getAllUsers.bind(authController)
);

export default router;
