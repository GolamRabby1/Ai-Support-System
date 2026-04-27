'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
//import { useAuthStore } from '../lib/authStore';
import { useAuthStore } from '../../lib/authStore';
import { chatService } from '../../services/api';
import { Message, Conversation } from '../../types';
import { Bot, Send, Plus, Trash2, LogOut, MessageSquare, Ticket, ChevronRight, User, Sparkles } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 fade-in">
      <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: 'linear-gradient(135deg, var(--blue), var(--mauve))' }}>
        <Bot size={14} color="white" />
      </div>
      <div className="px-4 py-3 rounded-2xl rounded-bl-sm flex gap-1 items-center"
        style={{ background: 'var(--surface0)' }}>
        {[0, 1, 2].map(i => (
          <div key={i} className="typing-dot w-2 h-2 rounded-full" style={{ background: 'var(--subtext)' }} />
        ))}
      </div>
    </div>
  );
}

function ChatMessage({ msg }: { msg: Message }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex items-end gap-2 fade-in ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: isUser ? 'var(--surface1)' : 'linear-gradient(135deg, var(--blue), var(--mauve))' }}>
        {isUser ? <User size={14} style={{ color: 'var(--subtext)' }} /> : <Bot size={14} color="white" />}
      </div>
      <div className="max-w-[75%]">
        <div className={`px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${isUser ? 'rounded-2xl rounded-br-sm' : 'rounded-2xl rounded-bl-sm'}`}
          style={{
            background: isUser ? 'linear-gradient(135deg, var(--blue), var(--mauve))' : 'var(--surface0)',
            color: isUser ? 'white' : 'var(--text)',
          }}>
          {msg.content}
        </div>
        <div className={`flex items-center gap-2 mt-1 ${isUser ? 'justify-end' : ''}`}>
          <span className="text-xs" style={{ color: 'var(--overlay0)' }}>
            {formatDistanceToNow(new Date(msg.timestamp), { addSuffix: true })}
          </span>
          {!isUser && msg.confidenceScore !== undefined && (
            <span className="text-xs px-2 py-0.5 rounded-full"
              style={{
                background: msg.confidenceScore > 0.8 ? 'rgba(166,227,161,0.15)' : msg.confidenceScore > 0.5 ? 'rgba(249,226,175,0.15)' : 'rgba(243,139,168,0.15)',
                color: msg.confidenceScore > 0.8 ? 'var(--green)' : msg.confidenceScore > 0.5 ? 'var(--yellow)' : 'var(--red)',
              }}>
              {Math.round(msg.confidenceScore * 100)}% confidence
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [isTyping, setIsTyping] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [ticketAlert, setTicketAlert] = useState<{ number: string; id: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isAuthenticated) { router.replace('/auth/login'); return; }
    loadConversations();
  }, [isAuthenticated]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping]);

  const loadConversations = async () => {
    try {
      const { conversations } = await chatService.getMyConversations();
      setConversations(conversations);
    } catch { /* ignore */ }
  };

  const startNewChat = () => {
    setMessages([]);
    setSessionId(undefined);
    setTicketAlert(null);
    inputRef.current?.focus();
  };

  const loadConversation = async (conv: Conversation) => {
    try {
      const full = await chatService.getConversation(conv.sessionId);
      setMessages(full.messages.filter(m => m.role !== 'system'));
      setSessionId(conv.sessionId);
      setTicketAlert(null);
    } catch { toast.error('Failed to load conversation'); }
  };

  const handleSend = useCallback(async () => {
    if (!input.trim() || isTyping) return;
    const text = input.trim();
    setInput('');

    const userMsg: Message = { role: 'user', content: text, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);
    setTicketAlert(null);

    try {
      const result = await chatService.sendMessage(text, sessionId);
      setSessionId(result.sessionId);
      setMessages(prev => [...prev, result.assistantMessage]);

      if (result.ticketCreated) {
        setTicketAlert(result.ticketCreated);
        toast.success(`Support ticket ${result.ticketCreated.number} created!`);
      }

      loadConversations();
    } catch {
      toast.error('Failed to send message');
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsTyping(false);
    }
  }, [input, isTyping, sessionId]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleLogout = () => { logout(); router.push('/auth/login'); };

  return (
    <div className="flex h-screen" style={{ background: 'var(--bg-crust)' }}>

      {/* Sidebar */}
      <div className={`flex flex-col transition-all duration-300 ${sidebarOpen ? 'w-72' : 'w-0 overflow-hidden'}`}
        style={{ background: 'var(--bg-mantle)', borderRight: '1px solid var(--surface0)' }}>

        {/* Sidebar header */}
        <div className="p-4 flex items-center gap-3" style={{ borderBottom: '1px solid var(--surface0)' }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, var(--blue), var(--mauve))' }}>
            <Bot size={18} color="white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate" style={{ color: 'var(--text)' }}>{user?.name}</p>
            <p className="text-xs truncate" style={{ color: 'var(--overlay0)' }}>{user?.email}</p>
          </div>
        </div>

        {/* New chat button */}
        <div className="p-3">
          <button onClick={startNewChat}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-80"
            style={{ background: 'linear-gradient(135deg, var(--blue), var(--mauve))', color: 'white' }}>
            <Plus size={16} /> New Conversation
          </button>
        </div>

        {/* Conversations list */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          <p className="text-xs font-semibold px-2 py-1 uppercase tracking-wider" style={{ color: 'var(--overlay0)' }}>History</p>
          {conversations.length === 0 && (
            <p className="text-xs text-center py-8" style={{ color: 'var(--overlay0)' }}>No conversations yet</p>
          )}
          {conversations.map(conv => (
            <button key={conv._id} onClick={() => loadConversation(conv)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all hover:opacity-80 ${conv.sessionId === sessionId ? 'opacity-100' : 'opacity-70'}`}
              style={{
                background: conv.sessionId === sessionId ? 'var(--surface0)' : 'transparent',
                color: 'var(--text)',
              }}>
              <div className="flex items-center gap-2">
                <MessageSquare size={13} style={{ color: 'var(--overlay0)', flexShrink: 0 }} />
                <span className="truncate flex-1">{conv.title}</span>
              </div>
              <p className="text-xs mt-0.5 pl-5" style={{ color: 'var(--overlay0)' }}>
                {conv.totalMessages} messages
              </p>
            </button>
          ))}
        </div>

        {/* Sidebar footer */}
        <div className="p-3 space-y-1" style={{ borderTop: '1px solid var(--surface0)' }}>
          <button onClick={() => router.push('/tickets')}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all hover:opacity-80"
            style={{ color: 'var(--subtext)', background: 'var(--surface0)' }}>
            <Ticket size={14} /> My Tickets
          </button>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all hover:opacity-80"
            style={{ color: 'var(--red)', background: 'rgba(243,139,168,0.1)' }}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Chat header */}
        <div className="flex items-center gap-3 px-5 py-4" style={{ borderBottom: '1px solid var(--surface0)', background: 'var(--bg-mantle)' }}>
          <button onClick={() => setSidebarOpen(p => !p)} className="p-1.5 rounded-lg transition-all hover:opacity-70" style={{ color: 'var(--subtext)' }}>
            <ChevronRight size={18} style={{ transform: sidebarOpen ? 'rotate(180deg)' : '', transition: 'transform 0.2s' }} />
          </button>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, var(--blue), var(--mauve))' }}>
            <Sparkles size={15} color="white" />
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>AI Support Assistant</p>
            <p className="text-xs" style={{ color: 'var(--green)' }}>● Online</p>
          </div>
        </div>

        {/* Ticket alert banner */}
        {ticketAlert && (
          <div className="mx-4 mt-3 p-3 rounded-xl flex items-center gap-3 fade-in"
            style={{ background: 'rgba(249,226,175,0.1)', border: '1px solid var(--yellow)' }}>
            <Ticket size={16} style={{ color: 'var(--yellow)', flexShrink: 0 }} />
            <p className="text-sm flex-1" style={{ color: 'var(--yellow)' }}>
              Support ticket <strong>{ticketAlert.number}</strong> created. Our team will contact you soon.
            </p>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full gap-5 text-center">
              <div className="w-20 h-20 rounded-3xl flex items-center justify-center pulse-glow"
                style={{ background: 'linear-gradient(135deg, var(--blue), var(--mauve))' }}>
                <Bot size={40} color="white" />
              </div>
              <div>
                <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--text)' }}>How can I help you?</h2>
                <p className="text-sm max-w-sm" style={{ color: 'var(--subtext)' }}>
                  Ask me anything. I'll answer using our knowledge base, or create a support ticket if I can't help.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 w-full max-w-sm">
                {['How do I reset my password?', 'What are your business hours?', 'How to cancel subscription?', 'Track my order status'].map(q => (
                  <button key={q} onClick={() => { setInput(q); inputRef.current?.focus(); }}
                    className="text-left px-3 py-2.5 rounded-xl text-xs transition-all hover:opacity-80"
                    style={{ background: 'var(--surface0)', color: 'var(--subtext)', border: '1px solid var(--surface1)' }}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => <ChatMessage key={i} msg={msg} />)}
          {isTyping && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="px-5 pb-5 pt-3" style={{ borderTop: '1px solid var(--surface0)' }}>
          <div className="flex items-end gap-3 p-3 rounded-2xl"
            style={{ background: 'var(--bg-mantle)', border: '1px solid var(--surface0)' }}>
            <textarea ref={inputRef} value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message... (Enter to send, Shift+Enter for new line)"
              rows={1}
              className="flex-1 bg-transparent resize-none outline-none text-sm leading-relaxed"
              style={{ color: 'var(--text)', maxHeight: '120px' }}
            />
            <button onClick={handleSend} disabled={!input.trim() || isTyping}
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
              style={{
                background: input.trim() && !isTyping ? 'linear-gradient(135deg, var(--blue), var(--mauve))' : 'var(--surface0)',
                cursor: input.trim() && !isTyping ? 'pointer' : 'not-allowed',
              }}>
              <Send size={15} color="white" />
            </button>
          </div>
          <p className="text-center text-xs mt-2" style={{ color: 'var(--overlay0)' }}>
            AI may make mistakes. For urgent issues, a support ticket is created automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
