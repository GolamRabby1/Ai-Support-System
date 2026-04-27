import { Response, NextFunction } from 'express';
import { ticketService } from '../services/ticketService';
import { AuthRequest } from '../middleware/auth';
import { sendSuccess, sendCreated } from '../utils/apiResponse';
import { TicketStatus, TicketPriority } from '../models/Ticket';

export class TicketController {
  async createTicket(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const ticket = await ticketService.createTicket({
        userId: String(req.user!._id),
        ...req.body,
      });
      sendCreated(res, 'Ticket created', ticket);
    } catch (err) { next(err); }
  }

  async getTicket(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const ticket = await ticketService.getTicketById(req.params.id);
      sendSuccess(res, 'Ticket retrieved', ticket);
    } catch (err) { next(err); }
  }

  async getMyTickets(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await ticketService.getUserTickets(String(req.user!._id), page, limit);
      sendSuccess(res, 'Your tickets', result.tickets, 200, {
        page: result.page, total: result.total, totalPages: result.totalPages,
      });
    } catch (err) { next(err); }
  }

  async getAllTickets(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const status = req.query.status as TicketStatus | undefined;
      const priority = req.query.priority as TicketPriority | undefined;
      const result = await ticketService.getAllTickets(page, limit, status, priority);
      sendSuccess(res, 'All tickets', result.tickets, 200, {
        page: result.page, total: result.total, totalPages: result.totalPages,
      });
    } catch (err) { next(err); }
  }

  async updateTicket(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const ticket = await ticketService.updateTicket(req.params.id, {
        ...req.body,
        addedBy: String(req.user!._id),
      });
      sendSuccess(res, 'Ticket updated', ticket);
    } catch (err) { next(err); }
  }

  async getAnalytics(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const analytics = await ticketService.getAnalytics();
      sendSuccess(res, 'Ticket analytics', analytics);
    } catch (err) { next(err); }
  }
}

export const ticketController = new TicketController();
