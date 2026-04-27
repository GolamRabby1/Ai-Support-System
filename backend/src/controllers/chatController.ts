import { Response, NextFunction } from 'express';
import { chatService } from '../services/chatService';
import { AuthRequest } from '../middleware/auth';
import { sendSuccess, sendCreated } from '../utils/apiResponse';

export class ChatController {
  async sendMessage(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await chatService.sendMessage({
        userId: String(req.user!._id),
        sessionId: req.body.sessionId,
        message: req.body.message,
      });
      sendCreated(res, 'Message sent', {
        sessionId: result.sessionId,
        userMessage: result.userMessage,
        assistantMessage: result.assistantMessage,
        ticketCreated: result.ticketCreated,
      });
    } catch (err) { next(err); }
  }

  async getConversation(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const conv = await chatService.getConversation(req.params.sessionId, String(req.user!._id));
      sendSuccess(res, 'Conversation retrieved', conv);
    } catch (err) { next(err); }
  }

  async getUserConversations(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await chatService.getUserConversations(String(req.user!._id), page, limit);
      sendSuccess(res, 'Conversations retrieved', result.conversations, 200, {
        page: result.page, total: result.total, totalPages: result.totalPages,
      });
    } catch (err) { next(err); }
  }

  async getAllConversations(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await chatService.getAllConversations(page, limit);
      sendSuccess(res, 'All conversations retrieved', result.conversations, 200, {
        page: result.page, total: result.total, totalPages: result.totalPages,
      });
    } catch (err) { next(err); }
  }

  async summarize(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const summary = await chatService.summarizeConversation(
        req.params.sessionId, String(req.user!._id)
      );
      sendSuccess(res, 'Summary generated', { summary });
    } catch (err) { next(err); }
  }

  async deleteConversation(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await chatService.deleteConversation(req.params.sessionId, String(req.user!._id));
      sendSuccess(res, 'Conversation deleted');
    } catch (err) { next(err); }
  }
}

export const chatController = new ChatController();
