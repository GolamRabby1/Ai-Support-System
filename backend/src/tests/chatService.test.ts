import { ChatService } from '../services/chatService';
import { Conversation } from '../models/Conversation';
import { Ticket } from '../models/Ticket';
import { aiService } from '../services/aiService';
import { AppError } from '../middleware/errorHandler';

jest.mock('../models/Conversation');
jest.mock('../models/Ticket');
jest.mock('../services/aiService');
jest.mock('uuid', () => ({ v4: () => 'mock-session-id-123' }));

const mockConversation = {
  _id: '507f1f77bcf86cd799439011',
  userId: 'user123',
  sessionId: 'test-session',
  title: 'Test conversation',
  messages: [],
  isActive: true,
  totalMessages: 0,
  save: jest.fn().mockResolvedValue(true),
};

const mockAIResponse = {
  content: 'Here is the answer to your question.',
  confidenceScore: 0.9,
  shouldCreateTicket: false,
  usedFAQ: true,
};

describe('ChatService', () => {
  let chatService: ChatService;

  beforeEach(() => {
    chatService = new ChatService();
    jest.clearAllMocks();
  });

  describe('sendMessage', () => {
    it('should create new conversation when no sessionId provided', async () => {
      (aiService.generateResponse as jest.Mock).mockResolvedValue(mockAIResponse);
      
      const newConv = { ...mockConversation, messages: [], save: jest.fn().mockResolvedValue(true) };
      (Conversation as unknown as jest.Mock).mockImplementation(() => newConv);

      const result = await chatService.sendMessage({
        userId: 'user123',
        message: 'Hello, I need help',
      });

      expect(result.sessionId).toBe('mock-session-id-123');
      expect(result.userMessage.content).toBe('Hello, I need help');
      expect(result.assistantMessage.content).toBe(mockAIResponse.content);
    });

    it('should use existing conversation when sessionId provided', async () => {
      (aiService.generateResponse as jest.Mock).mockResolvedValue(mockAIResponse);
      
      const existingConv = {
        ...mockConversation,
        messages: [],
        save: jest.fn().mockResolvedValue(true),
      };
      (Conversation.findOne as jest.Mock).mockResolvedValue(existingConv);

      const result = await chatService.sendMessage({
        userId: 'user123',
        sessionId: 'test-session',
        message: 'Follow up question',
      });

      expect(result.sessionId).toBe('test-session');
      expect(Conversation.findOne).toHaveBeenCalledWith({
        sessionId: 'test-session',
        userId: 'user123',
      });
    });

    it('should auto-create ticket when AI cannot answer', async () => {
      const fallbackResponse = {
        ...mockAIResponse,
        content: "I'm not sure about this. I will create a support ticket for you.",
        shouldCreateTicket: true,
        confidenceScore: 0,
      };
      (aiService.generateResponse as jest.Mock).mockResolvedValue(fallbackResponse);
      
      const conv = { ...mockConversation, messages: [], save: jest.fn().mockResolvedValue(true) };
      (Conversation as unknown as jest.Mock).mockImplementation(() => conv);
      (Ticket.create as jest.Mock).mockResolvedValue({
        _id: 'ticket123',
        ticketNumber: 'TKT-00001',
      });

      const result = await chatService.sendMessage({
        userId: 'user123',
        message: 'Unknown question',
      });

      expect(Ticket.create).toHaveBeenCalled();
      expect(result.ticketCreated).toBeDefined();
      expect(result.ticketCreated?.ticketNumber).toBe('TKT-00001');
    });

    it('should throw 404 for non-existent sessionId', async () => {
      (Conversation.findOne as jest.Mock).mockResolvedValue(null);

      await expect(
        chatService.sendMessage({
          userId: 'user123',
          sessionId: 'nonexistent',
          message: 'test',
        })
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('getConversation', () => {
    it('should return conversation for valid sessionId', async () => {
      (Conversation.findOne as jest.Mock).mockResolvedValue(mockConversation);
      const conv = await chatService.getConversation('test-session', 'user123');
      expect(conv).toBeTruthy();
    });

    it('should throw 404 for missing conversation', async () => {
      (Conversation.findOne as jest.Mock).mockResolvedValue(null);
      await expect(chatService.getConversation('bad-id', 'user123')).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('getUserConversations', () => {
    it('should return paginated conversations', async () => {
      (Conversation.find as jest.Mock).mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([mockConversation]),
      });
      (Conversation.countDocuments as jest.Mock).mockResolvedValue(1);

      const result = await chatService.getUserConversations('user123', 1, 10);
      expect(result.conversations).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });
});
