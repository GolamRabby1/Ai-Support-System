import { TicketService } from '../services/ticketService';
import { Ticket } from '../models/Ticket';
import { AppError } from '../middleware/errorHandler';

jest.mock('../models/Ticket');

const mockTicket = {
  _id: '507f1f77bcf86cd799439011',
  ticketNumber: 'TKT-00001',
  userId: 'user123',
  subject: 'Test issue',
  message: 'I need help with something',
  status: 'open' as const,
  priority: 'medium' as const,
  notes: [],
  save: jest.fn().mockResolvedValue(true),
};

describe('TicketService', () => {
  let ticketService: TicketService;

  beforeEach(() => {
    ticketService = new TicketService();
    jest.clearAllMocks();
  });

  describe('createTicket', () => {
    it('should create ticket successfully', async () => {
      (Ticket.create as jest.Mock).mockResolvedValue(mockTicket);

      const ticket = await ticketService.createTicket({
        userId: 'user123',
        subject: 'Test issue',
        message: 'I need help with something',
      });

      expect(ticket.ticketNumber).toBe('TKT-00001');
      expect(Ticket.create).toHaveBeenCalledWith(expect.objectContaining({
        userId: 'user123',
        subject: 'Test issue',
        priority: 'medium',
      }));
    });
  });

  describe('getTicketById', () => {
    it('should return ticket if found', async () => {
      (Ticket.findById as jest.Mock).mockReturnValue({
        populate: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockTicket),
      });
      // Simplified mock
      (Ticket.findById as jest.Mock).mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(mockTicket),
        }),
      });

      const ticket = await ticketService.getTicketById('507f1f77bcf86cd799439011');
      expect(ticket).toBeTruthy();
    });

    it('should throw 404 for non-existent ticket', async () => {
      (Ticket.findById as jest.Mock).mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(null),
        }),
      });

      await expect(ticketService.getTicketById('nonexistent')).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('updateTicket', () => {
    it('should update ticket status', async () => {
      const updatedTicket = { ...mockTicket, status: 'resolved', save: jest.fn().mockResolvedValue(true) };
      (Ticket.findById as jest.Mock).mockResolvedValue(updatedTicket);

      const result = await ticketService.updateTicket('507f1f77bcf86cd799439011', {
        status: 'resolved',
      });

      expect(updatedTicket.save).toHaveBeenCalled();
    });

    it('should add note when provided', async () => {
      const ticketWithNotes = {
        ...mockTicket,
        notes: [],
        save: jest.fn().mockResolvedValue(true),
      };
      (Ticket.findById as jest.Mock).mockResolvedValue(ticketWithNotes);

      await ticketService.updateTicket('507f1f77bcf86cd799439011', {
        note: 'Looking into this',
        addedBy: 'admin123',
      });

      expect(ticketWithNotes.notes).toHaveLength(1);
      expect(ticketWithNotes.notes[0].content).toBe('Looking into this');
    });

    it('should throw 404 for non-existent ticket', async () => {
      (Ticket.findById as jest.Mock).mockResolvedValue(null);

      await expect(
        ticketService.updateTicket('nonexistent', { status: 'closed' })
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('getAnalytics', () => {
    it('should return ticket analytics', async () => {
      (Ticket.countDocuments as jest.Mock)
        .mockResolvedValueOnce(100) // total
        .mockResolvedValueOnce(30)  // open
        .mockResolvedValueOnce(20)  // in_progress
        .mockResolvedValueOnce(40)  // resolved
        .mockResolvedValueOnce(10); // closed
      (Ticket.aggregate as jest.Mock).mockResolvedValue([
        { _id: 'high', count: 15 },
        { _id: 'medium', count: 60 },
      ]);

      const analytics = await ticketService.getAnalytics();

      expect(analytics.total).toBe(100);
      expect(analytics.open).toBe(30);
      expect(analytics.byPriority).toHaveLength(2);
    });
  });
});
