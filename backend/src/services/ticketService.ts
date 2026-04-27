import { Ticket, ITicket, TicketStatus, TicketPriority } from '../models/Ticket';
import { AppError } from '../middleware/errorHandler';

export interface CreateTicketInput {
  userId: string;
  subject: string;
  message: string;
  priority?: TicketPriority;
  conversationId?: string;
}

export interface UpdateTicketInput {
  status?: TicketStatus;
  priority?: TicketPriority;
  assignedTo?: string;
  note?: string;
  addedBy?: string;
}

export class TicketService {
  async createTicket(input: CreateTicketInput): Promise<ITicket> {
    return Ticket.create({
      userId: input.userId,
      subject: input.subject,
      message: input.message,
      priority: input.priority || 'medium',
      conversationId: input.conversationId,
    });
  }

  async getTicketById(ticketId: string): Promise<ITicket> {
    const ticket = await Ticket.findById(ticketId)
      .populate('userId', 'name email')
      .populate('assignedTo', 'name email');
    if (!ticket) throw new AppError('Ticket not found', 404);
    return ticket;
  }

  async getUserTickets(userId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [tickets, total] = await Promise.all([
      Ticket.find({ userId }).sort('-createdAt').skip(skip).limit(limit),
      Ticket.countDocuments({ userId }),
    ]);
    return { tickets, total, page, totalPages: Math.ceil(total / limit) };
  }

  async getAllTickets(
    page = 1,
    limit = 20,
    status?: TicketStatus,
    priority?: TicketPriority
  ) {
    const filter: Record<string, string> = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const skip = (page - 1) * limit;
    const [tickets, total] = await Promise.all([
      Ticket.find(filter)
        .populate('userId', 'name email')
        .populate('assignedTo', 'name email')
        .sort('-createdAt')
        .skip(skip)
        .limit(limit),
      Ticket.countDocuments(filter),
    ]);
    return { tickets, total, page, totalPages: Math.ceil(total / limit) };
  }

  async updateTicket(
    ticketId: string,
    input: UpdateTicketInput
  ): Promise<ITicket> {
    const ticket = await Ticket.findById(ticketId);
    if (!ticket) throw new AppError('Ticket not found', 404);

    if (input.status) ticket.status = input.status;
    if (input.priority) ticket.priority = input.priority;
    if (input.assignedTo) ticket.assignedTo = input.assignedTo as unknown as typeof ticket.assignedTo;

    if (input.note && input.addedBy) {
      ticket.notes.push({
        content: input.note,
        addedBy: input.addedBy as unknown as typeof ticket.notes[0]['addedBy'],
        addedAt: new Date(),
      });
    }

    return ticket.save();
  }

  async getAnalytics() {
    const [total, open, inProgress, resolved, closed, byPriority] = await Promise.all([
      Ticket.countDocuments(),
      Ticket.countDocuments({ status: 'open' }),
      Ticket.countDocuments({ status: 'in_progress' }),
      Ticket.countDocuments({ status: 'resolved' }),
      Ticket.countDocuments({ status: 'closed' }),
      Ticket.aggregate([
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
    ]);

    return { total, open, inProgress, resolved, closed, byPriority };
  }
}

export const ticketService = new TicketService();
