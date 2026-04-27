'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
//import { useAuthStore } from '../../lib/authStore';
import { useAuthStore } from '../../../lib/authStore';
//import { chatService } from '../../services/api';
import { chatService } from '../../../services/api';
import { Conversation, Message } from '../../../types';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare, Bot, User, BarChart2, Ticket, FileQuestion, Users, LogOut } from 'lucide-react';
import Link from 'next/link';

function NavItem({ href, icon: Icon, label, active }: { href: string; icon: React.ElementType; label: string; active?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-80"
      style={{ background: active ? 'var(--surface0)' : 'transparent', color: active ? 'var(--text)' : 'var(--subtext)' }}>
      <Icon size={16} />{label}
    </Link>
  );
}

export default function AdminChatsPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<Conversation | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingConv, setLoadingConv] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') { router.replace('/auth/login'); return; }
    chatService.getAllConversations(1, 50)
      .then(({ conversations: c }) => setConversations(c))
      .catch(() => toast.error('Failed to load chats'))
      .finally(() => setLoading(false));
  }, [isAuthenticated, user]);

  const loadConv = async (conv: Conversation) => {
    setLoadingConv(true);
    try {
      const full = await chatService.getConversation(conv.sessionId);
      setSelected(full);
    } catch { toast.error('Failed to load conversation'); }
    finally { setLoadingConv(false); }
  };

  return (
    <div className="flex h-screen" style={{ background: 'var(--bg-crust)' }}>
      {/* Sidebar */}
      <div className="w-60 flex flex-col" style={{ background: 'var(--bg-mantle)', borderRight: '1px solid var(--surface0)' }}>
        <div className="p-5 flex items-center gap-3" style={{ borderBottom: '1px solid var(--surface0)' }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--mauve), var(--blue))' }}>
            <Bot size={18} color="white" />
          </div>
          <div><p className="text-sm font-bold" style={{ color: 'var(--text)' }}>AI Support</p><p className="text-xs" style={{ color: 'var(--mauve)' }}>Admin Panel</p></div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          <NavItem href="/admin/dashboard" icon={BarChart2} label="Dashboard" />
          <NavItem href="/admin/tickets" icon={Ticket} label="Tickets" />
          <NavItem href="/admin/chats" icon={MessageSquare} label="All Chats" active />
          <NavItem href="/admin/faqs" icon={FileQuestion} label="FAQ Manager" />
          <NavItem href="/admin/users" icon={Users} label="Users" />
        </nav>
        <div className="p-3" style={{ borderTop: '1px solid var(--surface0)' }}>
          <button onClick={() => { logout(); router.push('/auth/login'); }}
            className="w-full flex items-center gap-2 px-4 py-2 rounded-xl text-sm" style={{ color: 'var(--red)', background: 'rgba(243,139,168,0.1)' }}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </div>

      {/* Chat list */}
      <div className="w-80 flex flex-col" style={{ borderRight: '1px solid var(--surface0)', background: 'var(--bg-mantle)' }}>
        <div className="p-5" style={{ borderBottom: '1px solid var(--surface0)' }}>
          <h1 className="text-lg font-bold" style={{ color: 'var(--text)' }}>All Conversations</h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--subtext)' }}>{conversations.length} total</p>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {loading ? (
            <div className="flex items-center justify-center h-20">
              <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--blue)' }} />
            </div>
          ) : conversations.map(conv => (
            <button key={conv._id} onClick={() => loadConv(conv)}
              className="w-full text-left p-3 rounded-xl transition-all hover:opacity-80"
              style={{ background: selected?._id === conv._id ? 'var(--surface0)' : 'var(--bg-base)', border: `1px solid ${selected?._id === conv._id ? 'var(--blue)' : 'transparent'}` }}>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: 'var(--surface1)' }}>
                  <User size={12} style={{ color: 'var(--subtext)' }} />
                </div>

                
                <span className="text-xs truncate" style={{ color: 'var(--subtext)' }}>
                
                 {typeof conv.userId === 'object' && conv.userId !== null ? (conv.userId as { name: string }).name : 'Unknown'}

                 
                </span>
                
              </div>
              <p className="text-sm truncate font-medium" style={{ color: 'var(--text)' }}>{conv.title}</p>
              <p className="text-xs mt-1" style={{ color: 'var(--overlay0)' }}>
                {conv.totalMessages} messages · {formatDistanceToNow(new Date(conv.updatedAt), { addSuffix: true })}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Chat detail */}
      <div className="flex-1 flex flex-col" style={{ background: 'var(--bg-crust)' }}>
        {!selected && !loadingConv && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare size={48} className="mx-auto mb-3" style={{ color: 'var(--surface1)' }} />
              <p className="text-sm" style={{ color: 'var(--overlay0)' }}>Select a conversation to view</p>
            </div>
          </div>
        )}
        {loadingConv && (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--blue)' }} />
          </div>
        )}
        {selected && !loadingConv && (
          <>
            <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--surface0)', background: 'var(--bg-mantle)' }}>
              <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{selected.title}</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--overlay0)' }}>
                {selected.totalMessages} messages · Session: {selected.sessionId.substring(0, 8)}...
              </p>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {selected.messages.filter(m => m.role !== 'system').map((msg: Message, i: number) => {
                const isUser = msg.role === 'user';
                return (
                  <div key={i} className={`flex items-end gap-2 ${isUser ? 'flex-row-reverse' : ''}`}>
                    <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background: isUser ? 'var(--surface1)' : 'linear-gradient(135deg, var(--blue), var(--mauve))' }}>
                      {isUser ? <User size={14} style={{ color: 'var(--subtext)' }} /> : <Bot size={14} color="white" />}
                    </div>
                    <div className="max-w-[70%]">
                      <div className={`px-4 py-3 text-sm rounded-2xl ${isUser ? 'rounded-br-sm' : 'rounded-bl-sm'}`}
                        style={{ background: isUser ? 'var(--surface1)' : 'var(--surface0)', color: 'var(--text)' }}>
                        {msg.content}
                      </div>
                      <p className={`text-xs mt-1 ${isUser ? 'text-right' : ''}`} style={{ color: 'var(--overlay0)' }}>
                        {formatDistanceToNow(new Date(msg.timestamp), { addSuffix: true })}
                        {!isUser && msg.confidenceScore !== undefined && ` · ${Math.round(msg.confidenceScore * 100)}% conf`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
