import apiClient from '../lib/apiClient';
import { ApiResponse, Conversation, SendMessageResponse, Ticket, TicketStatus, TicketPriority, FAQ, DashboardAnalytics } from '../types';

// ─── Chat Service ──────────────────────────────────────────────────────────
export const chatService = {
  sendMessage: async (message: string, sessionId?: string) => {
    const { data } = await apiClient.post<ApiResponse<SendMessageResponse>>('/chat/message', { message, sessionId });
    return data.data!;
  },
  getConversation: async (sessionId: string) => {
    const { data } = await apiClient.get<ApiResponse<Conversation>>(`/chat/conversations/${sessionId}`);
    return data.data!;
  },
  getMyConversations: async (page = 1, limit = 10) => {
    const { data } = await apiClient.get<ApiResponse<Conversation[]>>(`/chat/conversations?page=${page}&limit=${limit}`);
    return { conversations: data.data!, meta: data.meta };
  },
  getAllConversations: async (page = 1, limit = 20) => {
    const { data } = await apiClient.get<ApiResponse<Conversation[]>>(`/chat/conversations/all?page=${page}&limit=${limit}`);
    return { conversations: data.data!, meta: data.meta };
  },
  summarize: async (sessionId: string) => {
    const { data } = await apiClient.get<ApiResponse<{ summary: string }>>(`/chat/conversations/${sessionId}/summary`);
    return data.data!.summary;
  },
  deleteConversation: async (sessionId: string) => {
    await apiClient.delete(`/chat/conversations/${sessionId}`);
  },
};

// ─── Ticket Service ────────────────────────────────────────────────────────
export const ticketService = {
  createTicket: async (subject: string, message: string, priority?: TicketPriority) => {
    const { data } = await apiClient.post<ApiResponse<Ticket>>('/tickets', { subject, message, priority });
    return data.data!;
  },
  getMyTickets: async (page = 1) => {
    const { data } = await apiClient.get<ApiResponse<Ticket[]>>(`/tickets/my?page=${page}`);
    return { tickets: data.data!, meta: data.meta };
  },
  getAllTickets: async (page = 1, status?: TicketStatus, priority?: TicketPriority) => {
    const params = new URLSearchParams({ page: String(page) });
    if (status) params.append('status', status);
    if (priority) params.append('priority', priority);
    const { data } = await apiClient.get<ApiResponse<Ticket[]>>(`/tickets?${params}`);
    return { tickets: data.data!, meta: data.meta };
  },
  updateTicket: async (id: string, updates: { status?: TicketStatus; priority?: TicketPriority; note?: string }) => {
    const { data } = await apiClient.patch<ApiResponse<Ticket>>(`/tickets/${id}`, updates);
    return data.data!;
  },
  getAnalytics: async () => {
    const { data } = await apiClient.get('/tickets/analytics');
    return data.data;
  },
};

// ─── FAQ Service ───────────────────────────────────────────────────────────
export const faqService = {
  getAll: async (page = 1, category?: string, search?: string, activeOnly = false) => {
    const params = new URLSearchParams({ page: String(page) });
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    if (activeOnly) params.append('activeOnly', 'true');
    const { data } = await apiClient.get<ApiResponse<FAQ[]>>(`/faqs?${params}`);
    return { faqs: data.data!, meta: data.meta };
  },
  getById: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse<FAQ>>(`/faqs/${id}`);
    return data.data!;
  },
  create: async (faq: { question: string; answer: string; category: string; keywords?: string[] }) => {
    const { data } = await apiClient.post<ApiResponse<FAQ>>('/faqs', faq);
    return data.data!;
  },
  update: async (id: string, updates: Partial<FAQ>) => {
    const { data } = await apiClient.patch<ApiResponse<FAQ>>(`/faqs/${id}`, updates);
    return data.data!;
  },
  delete: async (id: string) => {
    await apiClient.delete(`/faqs/${id}`);
  },
  getCategories: async () => {
    const { data } = await apiClient.get<ApiResponse<string[]>>('/faqs/categories');
    return data.data!;
  },
  markHelpful: async (id: string) => {
    await apiClient.post(`/faqs/${id}/helpful`);
  },
};

// ─── Analytics Service ─────────────────────────────────────────────────────
export const analyticsService = {
  getDashboard: async (): Promise<DashboardAnalytics> => {
    const { data } = await apiClient.get<ApiResponse<DashboardAnalytics>>('/analytics/dashboard');
    return data.data!;
  },
};
