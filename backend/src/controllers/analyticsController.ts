import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { sendSuccess } from '../utils/apiResponse';
import { User } from '../models/User';
import { Conversation } from '../models/Conversation';
import { Ticket } from '../models/Ticket';
import { FAQ } from '../models/FAQ';

export class AnalyticsController {
  async getDashboard(_req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const [
        totalUsers, newUsersLast30Days,
        totalChats, chatsLast7Days,
        openTickets, totalTickets,
        totalFaqs, activeFaqs,
        ticketsByStatus, dailyChats,
      ] = await Promise.all([
        User.countDocuments({ role: 'user' }),
        User.countDocuments({ role: 'user', createdAt: { $gte: thirtyDaysAgo } }),
        Conversation.countDocuments(),
        Conversation.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
        Ticket.countDocuments({ status: 'open' }),
        Ticket.countDocuments(),
        FAQ.countDocuments(),
        FAQ.countDocuments({ isActive: true }),
        Ticket.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
        Conversation.aggregate([
          { $match: { createdAt: { $gte: thirtyDaysAgo } } },
          { $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          }},
          { $sort: { _id: 1 } },
        ]),
      ]);

      sendSuccess(res, 'Dashboard analytics', {
        overview: { totalUsers, newUsersLast30Days, totalChats, chatsLast7Days, openTickets, totalTickets, totalFaqs, activeFaqs },
        ticketsByStatus,
        dailyChats,
      });
    } catch (err) { next(err); }
  }
}

export const analyticsController = new AnalyticsController();
