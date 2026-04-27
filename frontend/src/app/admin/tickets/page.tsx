'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../../lib/authStore';
import { ticketService } from '../../../services/api';
import { Ticket, TicketStatus, TicketPriority } from '../../../types';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { Ticket as TicketIcon, Filter, ChevronLeft, Bot, BarChart2, MessageSquare, FileQuestion, Users, LogOut } from 'lucide-react';
import Link from 'next/link';

const STATUS_OPTIONS: TicketStatus[] = ['open', 'in_progress', 'resolved', 'closed'];
const PRIORITY_OPTIONS: TicketPriority[] = ['low', 'medium', 'high', 'urgent'];

const statusColor = (s: string) => ({ open: 'var(--red)', in_progress: 'var(--peach)', resolved: 'var(--green)', closed: 'var(--overlay0)' }[s] || 'var(--subtext)');
const statusBg = (s: string) => ({ open: 'rgba(243,139,168,0.1)', in_progress: 'rgba(250,179,135,0.1)', resolved: 'rgba(166,227,161,0.1)', closed: 'rgba(108,112,134,0.1)' }[s] || '');
const priorityColor = (p: string) => ({ urgent: 'var(--red)', high: 'var(--peach)', medium: 'var(--yellow)', low: 'var(--green)' }[p] || 'var(--subtext)');

function NavItem({ href, icon: Icon, label, active }: { href: string; icon: React.ElementType; label: string; active?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-80"
      style={{ background: active ? 'var(--surface0)' : 'transparent', color: active ? 'var(--text)' : 'var(--subtext)' }}>
      <Icon size={16} />{label}
    </Link>
  );
}

export default function AdminTicketsPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<TicketStatus | ''>('');
  const [filterPriority, setFilterPriority] = useState<TicketPriority | ''>('');
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [note, setNote] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') { router.replace('/auth/login'); return; }
    loadTickets();
  }, [isAuthenticated, user, page, filterStatus, filterPriority]);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const { tickets: t, meta } = await ticketService.getAllTickets(page, filterStatus || undefined, filterPriority || undefined);
      setTickets(t);
      setTotalPages(meta?.totalPages || 1);
    } catch { toast.error('Failed to load tickets'); }
    finally { setLoading(false); }
  };

  const handleUpdate = async (id: string, updates: { status?: TicketStatus; priority?: TicketPriority; note?: string }) => {
    try {
      const updated = await ticketService.updateTicket(id, updates);
      setTickets(prev => prev.map(t => t._id === id ? updated : t));
      if (selected?._id === id) setSelected(updated);
      setNote('');
      toast.success('Ticket updated');
    } catch { toast.error('Update failed'); }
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
          <NavItem href="/admin/tickets" icon={TicketIcon} label="Tickets" active />
          <NavItem href="/admin/chats" icon={MessageSquare} label="All Chats" />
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

      {/* Main */}
      <div className="flex-1 flex overflow-hidden">
        {/* Ticket list */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-5 flex items-center gap-4" style={{ borderBottom: '1px solid var(--surface0)', background: 'var(--bg-mantle)' }}>
            <h1 className="text-lg font-bold flex-1" style={{ color: 'var(--text)' }}>Tickets</h1>
            <Filter size={14} style={{ color: 'var(--overlay0)' }} />
            <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value as TicketStatus | ''); setPage(1); }}
              className="text-xs px-3 py-1.5 rounded-lg outline-none" style={{ background: 'var(--surface0)', color: 'var(--text)', border: 'none' }}>
              <option value="">All Status</option>
              {STATUS_OPTIONS.map(s => <option key={s} value={s} className="capitalize">{s.replace('_', ' ')}</option>)}
            </select>
            <select value={filterPriority} onChange={e => { setFilterPriority(e.target.value as TicketPriority | ''); setPage(1); }}
              className="text-xs px-3 py-1.5 rounded-lg outline-none" style={{ background: 'var(--surface0)', color: 'var(--text)', border: 'none' }}>
              <option value="">All Priority</option>
              {PRIORITY_OPTIONS.map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
            </select>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {loading ? (
              <div className="flex items-center justify-center h-40">
                <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--blue)' }} />
              </div>
            ) : tickets.map(ticket => (
              <button key={ticket._id} onClick={() => setSelected(ticket)}
                className="w-full text-left p-4 rounded-xl transition-all hover:opacity-80"
                style={{ background: selected?._id === ticket._id ? 'var(--surface0)' : 'var(--bg-mantle)', border: `1px solid ${selected?._id === ticket._id ? 'var(--blue)' : 'var(--surface0)'}` }}>
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <span className="text-xs font-mono" style={{ color: 'var(--overlay0)' }}>{ticket.ticketNumber}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs px-2 py-0.5 rounded-full capitalize font-medium"
                      style={{ background: statusBg(ticket.status), color: statusColor(ticket.status) }}>
                      {ticket.status.replace('_', ' ')}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full capitalize font-medium"
                      style={{ background: `${priorityColor(ticket.priority)}15`, color: priorityColor(ticket.priority) }}>
                      {ticket.priority}
                    </span>
                  </div>
                </div>
                <p className="text-sm font-medium mb-1 line-clamp-1" style={{ color: 'var(--text)' }}>{ticket.subject}</p>
                <p className="text-xs line-clamp-1" style={{ color: 'var(--subtext)' }}>{ticket.message}</p>
                <p className="text-xs mt-1.5" style={{ color: 'var(--overlay0)' }}>
                  {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}
                </p>
              </button>
            ))}
            {!loading && tickets.length === 0 && (
              <p className="text-center py-16 text-sm" style={{ color: 'var(--overlay0)' }}>No tickets found</p>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 p-4" style={{ borderTop: '1px solid var(--surface0)' }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-1.5 rounded-lg" style={{ color: page === 1 ? 'var(--overlay0)' : 'var(--text)' }}>
                <ChevronLeft size={16} />
              </button>
              <span className="text-sm" style={{ color: 'var(--subtext)' }}>{page} / {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="p-1.5 rounded-lg" style={{ color: page === totalPages ? 'var(--overlay0)' : 'var(--text)' }}>
                <ChevronLeft size={16} style={{ transform: 'rotate(180deg)' }} />
              </button>
            </div>
          )}
        </div>

        {/* Ticket detail panel */}
        {selected && (
          <div className="w-96 flex flex-col" style={{ borderLeft: '1px solid var(--surface0)', background: 'var(--bg-mantle)' }}>
            <div className="p-5" style={{ borderBottom: '1px solid var(--surface0)' }}>
              <div className="flex items-start justify-between mb-1">
                <span className="text-xs font-mono" style={{ color: 'var(--overlay0)' }}>{selected.ticketNumber}</span>
                <button onClick={() => setSelected(null)} className="text-xs" style={{ color: 'var(--overlay0)' }}>✕</button>
              </div>
              <h2 className="text-base font-semibold" style={{ color: 'var(--text)' }}>{selected.subject}</h2>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div className="p-3 rounded-xl" style={{ background: 'var(--bg-base)' }}>
                <p className="text-sm" style={{ color: 'var(--subtext)' }}>{selected.message}</p>
              </div>

              {/* Status update */}
              <div>
                <p className="text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'var(--overlay0)' }}>Update Status</p>
                <div className="grid grid-cols-2 gap-2">
                  {STATUS_OPTIONS.map(s => (
                    <button key={s} onClick={() => handleUpdate(selected._id, { status: s })}
                      className="py-2 px-3 rounded-xl text-xs font-medium transition-all capitalize"
                      style={{
                        background: selected.status === s ? statusBg(s) : 'var(--surface0)',
                        color: selected.status === s ? statusColor(s) : 'var(--subtext)',
                        border: selected.status === s ? `1px solid ${statusColor(s)}` : '1px solid transparent',
                      }}>
                      {s.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Priority update */}
              <div>
                <p className="text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'var(--overlay0)' }}>Priority</p>
                <div className="grid grid-cols-2 gap-2">
                  {PRIORITY_OPTIONS.map(p => (
                    <button key={p} onClick={() => handleUpdate(selected._id, { priority: p })}
                      className="py-2 px-3 rounded-xl text-xs font-medium transition-all capitalize"
                      style={{
                        background: selected.priority === p ? `${priorityColor(p)}15` : 'var(--surface0)',
                        color: selected.priority === p ? priorityColor(p) : 'var(--subtext)',
                      }}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <p className="text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'var(--overlay0)' }}>Add Note</p>
                <textarea value={note} onChange={e => setNote(e.target.value)}
                  rows={3} placeholder="Internal note..."
                  className="w-full p-3 rounded-xl text-sm outline-none resize-none"
                  style={{ background: 'var(--bg-base)', border: '1px solid var(--surface0)', color: 'var(--text)' }}
                />
                <button onClick={() => note.trim() && handleUpdate(selected._id, { note })} disabled={!note.trim()}
                  className="w-full py-2 mt-2 rounded-xl text-sm font-medium transition-all"
                  style={{ background: note.trim() ? 'var(--blue)' : 'var(--surface0)', color: 'white' }}>
                  Add Note
                </button>
              </div>

              {/* Existing notes */}
              {selected.notes.length > 0 && (
                <div>
                  <p className="text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'var(--overlay0)' }}>Notes History</p>
                  <div className="space-y-2">
                    {selected.notes.map((n, i) => (
                      <div key={i} className="p-3 rounded-xl" style={{ background: 'var(--bg-base)' }}>
                        <p className="text-xs" style={{ color: 'var(--subtext)' }}>{n.content}</p>
                        <p className="text-xs mt-1" style={{ color: 'var(--overlay0)' }}>
                          {formatDistanceToNow(new Date(n.addedAt), { addSuffix: true })}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
