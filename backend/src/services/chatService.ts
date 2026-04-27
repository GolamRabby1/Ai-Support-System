import { v4 as uuidv4 } from 'uuid';
import { Conversation, IConversation, IMessage } from '../models/Conversation';
import { Ticket } from '../models/Ticket';
import { aiService } from './aiService';
import { AppError } from '../middleware/errorHandler';
import logger from '../utils/logger';

export interface SendMessageInput {
  userId: string;
  sessionId?: string;
  message: string;
}

export interface MessageResult {
  sessionId: string;
  userMessage: IMessage;
  assistantMessage: IMessage;
  conversation: IConversation;
  ticketCreated?: { ticketNumber: string; id: string };
}

export class ChatService {
  async sendMessage(input: SendMessageInput): Promise<MessageResult> {
    const { userId, message } = input;
    let { sessionId } = input;

    // Get or create conversation
    let conversation: IConversation;

    if (sessionId) {
      const existing = await Conversation.findOne({ sessionId, userId });
      if (!existing) throw new AppError('Conversation not found', 404);
      conversation = existing;
    } else {
      sessionId = uuidv4();
      conversation = new Conversation({
        userId,
        sessionId,
        messages: [],
        title: message.substring(0, 60),
      });
    }

    // Add user message
    const userMessage: IMessage = {
      role: 'user',
      content: message,
      timestamp: new Date(),
    };
    conversation.messages.push(userMessage);

    // Generate AI response
    const aiResponse = await aiService.generateResponse(
      message,
      conversation.messages
    );

    // Add assistant message
    const assistantMessage: IMessage = {
      role: 'assistant',
      content: aiResponse.content,
      timestamp: new Date(),
      confidenceScore: aiResponse.confidenceScore,
    };
    conversation.messages.push(assistantMessage);

    await conversation.save();

    // Auto-create ticket if AI doesn't know
    let ticketCreated: MessageResult['ticketCreated'];
    if (aiResponse.shouldCreateTicket) {
      try {
        const ticket = await Ticket.create({
          userId,
          conversationId: conversation._id,
          subject: `Auto-ticket: ${message.substring(0, 80)}`,
          message,
          status: 'open',
          priority: 'medium',
        });

        // Link ticket to conversation
        conversation.ticketId = ticket._id;
        await conversation.save();

        ticketCreated = {
          ticketNumber: ticket.ticketNumber,
          id: String(ticket._id),
        };

        logger.info(`Auto-ticket created: ${ticket.ticketNumber} for user ${userId}`);
      } catch (err) {
        logger.error('Failed to auto-create ticket:', err);
      }
    }

    return {
      sessionId,
      userMessage,
      assistantMessage,
      conversation,
      ticketCreated,
    };
  }

  async getConversation(sessionId: string, userId: string): Promise<IConversation> {
    const conv = await Conversation.findOne({ sessionId, userId });
    if (!conv) throw new AppError('Conversation not found', 404);
    return conv;
  }

  async getUserConversations(userId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [conversations, total] = await Promise.all([
      Conversation.find({ userId })
        .sort('-updatedAt')
        .skip(skip)
        .limit(limit)
        .select('-messages')
        .lean(),
      Conversation.countDocuments({ userId }),
    ]);
    return { conversations, total, page, totalPages: Math.ceil(total / limit) };
  }

  async getAllConversations(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [conversations, total] = await Promise.all([
      Conversation.find()
        .populate('userId', 'name email')
        .sort('-updatedAt')
        .skip(skip)
        .limit(limit)
        .select('-messages')
        .lean(),
      Conversation.countDocuments(),
    ]);
    return { conversations, total, page, totalPages: Math.ceil(total / limit) };
  }

  async summarizeConversation(sessionId: string, userId: string): Promise<string> {
    const conv = await Conversation.findOne({ sessionId, userId });
    if (!conv) throw new AppError('Conversation not found', 404);

    if (conv.summary) return conv.summary;

    const summary = await aiService.summarizeConversation(conv.messages);
    conv.summary = summary;
    await conv.save();
    return summary;
  }

  async deleteConversation(sessionId: string, userId: string): Promise<void> {
    const result = await Conversation.findOneAndDelete({ sessionId, userId });
    if (!result) throw new AppError('Conversation not found', 404);
  }
}

export const chatService = new ChatService();
