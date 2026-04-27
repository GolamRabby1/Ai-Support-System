import { Router } from 'express';
import { body } from 'express-validator';
import { ticketController } from '../controllers/ticketController';
import { authenticate, authorize } from '../middleware/auth';
import { validateRequest } from '../middleware/errorHandler';

const router = Router();
router.use(authenticate);

// POST /api/tickets
router.post('/',
  [
    body('subject').trim().isLength({ min: 3, max: 200 }).withMessage('Subject required (3-200 chars)'),
    body('message').trim().isLength({ min: 10 }).withMessage('Message required (min 10 chars)'),
    body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  ],
  validateRequest,
  ticketController.createTicket.bind(ticketController)
);

// GET /api/tickets/my - user's own tickets
router.get('/my', ticketController.getMyTickets.bind(ticketController));

// GET /api/tickets/analytics - admin only
router.get('/analytics', authorize('admin'), ticketController.getAnalytics.bind(ticketController));

// GET /api/tickets - admin: all tickets
router.get('/', authorize('admin'), ticketController.getAllTickets.bind(ticketController));

// GET /api/tickets/:id
router.get('/:id', ticketController.getTicket.bind(ticketController));

// PATCH /api/tickets/:id - admin only
router.patch('/:id',
  authorize('admin'),
  [
    body('status').optional().isIn(['open', 'in_progress', 'resolved', 'closed']),
    body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
    body('note').optional().isString().isLength({ max: 1000 }),
  ],
  validateRequest,
  ticketController.updateTicket.bind(ticketController)
);

export default router;
