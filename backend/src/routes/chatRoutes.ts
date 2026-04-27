import { Router } from 'express';
import { body } from 'express-validator';
import { chatController } from '../controllers/chatController';
import { authenticate, authorize } from '../middleware/auth';
import { validateRequest } from '../middleware/errorHandler';

const router = Router();

// All chat routes require authentication
router.use(authenticate);

// POST /api/chat/message
router.post('/message',
  [
    body('message').trim().isLength({ min: 1, max: 2000 }).withMessage('Message must be 1-2000 characters'),
    body('sessionId').optional().isString(),
  ],
  validateRequest,
  chatController.sendMessage.bind(chatController)
);

// GET /api/chat/conversations - user's own conversations
router.get('/conversations', chatController.getUserConversations.bind(chatController));

// GET /api/chat/conversations/all - admin: all conversations
router.get('/conversations/all',
  authorize('admin'),
  chatController.getAllConversations.bind(chatController)
);

// GET /api/chat/conversations/:sessionId
router.get('/conversations/:sessionId', chatController.getConversation.bind(chatController));

// GET /api/chat/conversations/:sessionId/summary
router.get('/conversations/:sessionId/summary', chatController.summarize.bind(chatController));

// DELETE /api/chat/conversations/:sessionId
router.delete('/conversations/:sessionId', chatController.deleteConversation.bind(chatController));

export default router;
