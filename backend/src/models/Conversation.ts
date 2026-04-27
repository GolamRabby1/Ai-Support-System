import mongoose, { Document, Schema } from 'mongoose';

export interface IMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  confidenceScore?: number;
}

export interface IConversation extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  sessionId: string;
  title: string;
  messages: IMessage[];
  isActive: boolean;
  ticketId?: mongoose.Types.ObjectId;
  summary?: string;
  totalMessages: number;
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    role: {
      type: String,
      enum: ['user', 'assistant', 'system'],
      required: true,
    },
    content: {
      type: String,
      required: true,
      maxlength: [5000, 'Message too long'],
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    confidenceScore: {
      type: Number,
      min: 0,
      max: 1,
    },
  },
  { _id: false }
);

const conversationSchema = new Schema<IConversation>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      default: 'New Conversation',
      maxlength: 100,
    },
    messages: [messageSchema],
    isActive: {
      type: Boolean,
      default: true,
    },
    ticketId: {
      type: Schema.Types.ObjectId,
      ref: 'Ticket',
    },
    summary: {
      type: String,
      maxlength: 500,
    },
    totalMessages: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Auto-update totalMessages
conversationSchema.pre('save', function (next) {
  this.totalMessages = this.messages.filter(m => m.role !== 'system').length;
  if (this.messages.length > 0 && this.title === 'New Conversation') {
    const firstUserMsg = this.messages.find(m => m.role === 'user');
    if (firstUserMsg) {
      this.title = firstUserMsg.content.substring(0, 60) + (firstUserMsg.content.length > 60 ? '...' : '');
    }
  }
  next();
});

export const Conversation = mongoose.model<IConversation>('Conversation', conversationSchema);
