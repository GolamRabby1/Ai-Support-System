// ─── Auth ───────────────────────────────────────────────────────────────────
export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface AuthState {
  user: User | null;
  tokens: TokenPair | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ─── Chat ───────────────────────────────────────────────────────────────────
export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  confidenceScore?: number;
}

export interface Conversation {
  _id: string;
  sessionId: string;
  userId: string | User;
  title: string;
  messages: Message[];
  isActive: boolean;
  totalMessages: number;
  summary?: string;
  ticketId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SendMessageResponse {
  sessionId: string;
  userMessage: Message;
  assistantMessage: Message;
  ticketCreated?: { ticketNumber: string; id: string };
}

// ─── Tickets ────────────────────────────────────────────────────────────────
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface TicketNote {
  content: string;
  addedBy: string | User;
  addedAt: string;
}

export interface Ticket {
  _id: string;
  ticketNumber: string;
  userId: string | User;
  conversationId?: string;
  subject: string;
  message: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignedTo?: string | User;
  notes: TicketNote[];
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── FAQ ────────────────────────────────────────────────────────────────────
export interface FAQ {
  _id: string;
  question: string;
  answer: string;
  category: string;
  keywords: string[];
  isActive: boolean;
  viewCount: number;
  helpfulCount: number;
  createdBy: string | User;
  createdAt: string;
  updatedAt: string;
}

// ─── Analytics ──────────────────────────────────────────────────────────────
export interface DashboardAnalytics {
  overview: {
    totalUsers: number;
    newUsersLast30Days: number;
    totalChats: number;
    chatsLast7Days: number;
    openTickets: number;
    totalTickets: number;
    totalFaqs: number;
    activeFaqs: number;
  };
  ticketsByStatus: { _id: string; count: number }[];
  dailyChats: { _id: string; count: number }[];
}

// ─── API ────────────────────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}
