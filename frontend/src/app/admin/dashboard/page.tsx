'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
//import { useAuthStore } from '../../lib/authStore';
import { useAuthStore } from '../../../lib/authStore';
//import { analyticsService, ticketService } from '../../services/api';
import { analyticsService, ticketService } from '../../../services/api';
//import { DashboardAnalytics, Ticket } from '../../types';
import { DashboardAnalytics, Ticket } from '../../../types';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, MessageSquare, Ticket as TicketIcon, HelpCircle, TrendingUp, Clock, LogOut, Bot, BarChart2, FileQuestion, Settings } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

const PIE_COLORS = { open: '#f38ba8', in_progress: '#fab387', resolved: '#a6e3a1', closed: '#6c7086' };

function StatCard({ icon: Icon, label, value, sub, color }: { icon: React.ElementType; label: string; value: number | string; sub?: string; color: string }) {
  return (
    <div className="rounded-2xl p-5" style={{ background: 'var(--bg-mantle)', border: '1px solid var(--surface0)' }}>
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
          <Icon size={20} style={{ color }} />
        </div>
      </div>
      <p className="text-2xl font-bold mb-1" style={{ color: 'var(--text)' }}>{value}</p>
      <p className="text-sm font-medium" style={{ color: 'var(--subtext)' }}>{label}</p>
      {sub && <p className="text-xs mt-1" style={{ color: 'var(--overlay0)' }}>{sub}</p>}
    </div>
  );
}

function NavItem({ href, icon: Icon, label, active }: { href: string; icon: React.ElementType; label: string; active?: boolean }) {
  return (
    <Link href={href} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${active ? '' : 'hover:opacity-80'}`}
      style={{
        background: active ? 'var(--surface0)' : 'transparent',
        color: active ? 'var(--text)' : 'var(--subtext)',
      }}>
      <Icon size={16} />
      {label}
    </Link>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [recentTickets, setRecentTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') { router.replace('/auth/login'); return; }
    loadData();
  }, [isAuthenticated, user]);

  const loadData = async () => {
    try {
      const [analyticsData, ticketsData] = await Promise.all([
        analyticsService.getDashboard(),
        ticketService.getAllTickets(1),
      ]);
      setAnalytics(analyticsData);
      setRecentTickets(ticketsData.tickets.slice(0, 6));
    } catch { toast.error('Failed to load dashboard'); }
    finally { setLoading(false); }
  };

  const handleLogout = () => { logout(); router.push('/auth/login'); };

  const statusColor = (s: string) => ({ open: 'var(--red)', in_progress: 'var(--peach)', resolved: 'var(--green)', closed: 'var(--overlay0)' }[s] || 'var(--subtext)');
  const priorityBg = (p: string) => ({ urgent: 'rgba(243,139,168,0.15)', high: 'rgba(250,179,135,0.15)', medium: 'rgba(249,226,175,0.15)', low: 'rgba(166,227,161,0.15)' }[p] || '');

  return (
    <div className="flex h-screen" style={{ background: 'var(--bg-crust)' }}>

      {/* Sidebar */}
      <div className="w-60 flex flex-col" style={{ background: 'var(--bg-mantle)', borderRight: '1px solid var(--surface0)' }}>
        <div className="p-5 flex items-center gap-3" style={{ borderBottom: '1px solid var(--surface0)' }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, var(--mauve), var(--blue))' }}>
            <Bot size={18} color="white" />
          </div>
          <div>
            <p className="text-sm font-bold" style={{ color: 'var(--text)' }}>AI Support</p>
            <p className="text-xs" style={{ color: 'var(--mauve)' }}>Admin Panel</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <NavItem href="/admin/dashboard" icon={BarChart2} label="Dashboard" active />
          <NavItem href="/admin/tickets" icon={TicketIcon} label="Tickets" />
          <NavItem href="/admin/chats" icon={MessageSquare} label="All Chats" />
          <NavItem href="/admin/faqs" icon={FileQuestion} label="FAQ Manager" />
          <NavItem href="/admin/users" icon={Users} label="Users" />
        </nav>

        <div className="p-3 space-y-1" style={{ borderTop: '1px solid var(--surface0)' }}>
          <div className="px-4 py-2">
            <p className="text-xs font-medium truncate" style={{ color: 'var(--text)' }}>{user?.name}</p>
            <p className="text-xs truncate" style={{ color: 'var(--overlay0)' }}>{user?.email}</p>
          </div>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all hover:opacity-80"
            style={{ color: 'var(--red)', background: 'rgba(243,139,168,0.1)' }}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-6xl mx-auto space-y-6">

          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Dashboard</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--subtext)' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--blue)' }} />
            </div>
          ) : analytics && (
            <>
              {/* Stats grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={Users} label="Total Users" value={analytics.overview.totalUsers}
                  sub={`+${analytics.overview.newUsersLast30Days} this month`} color="var(--blue)" />
                <StatCard icon={MessageSquare} label="Total Chats" value={analytics.overview.totalChats}
                  sub={`${analytics.overview.chatsLast7Days} this week`} color="var(--mauve)" />
                <StatCard icon={TicketIcon} label="Open Tickets" value={analytics.overview.openTickets}
                  sub={`${analytics.overview.totalTickets} total`} color="var(--red)" />
                <StatCard icon={HelpCircle} label="Active FAQs" value={analytics.overview.activeFaqs}
                  sub={`${analytics.overview.totalFaqs} total`} color="var(--green)" />
              </div>

              {/* Charts row */}
              <div className="grid grid-cols-3 gap-4">

                {/* Area chart */}
                <div className="col-span-2 rounded-2xl p-5" style={{ background: 'var(--bg-mantle)', border: '1px solid var(--surface0)' }}>
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp size={16} style={{ color: 'var(--blue)' }} />
                    <h3 className="text-sm font-semibold" style={{ color: 'var(--text)' }}>Daily Conversations (30 days)</h3>
                  </div>
                  <ResponsiveContainer width="100%" height={180}>
                    <AreaChart data={analytics.dailyChats}>
                      <defs>
                        <linearGradient id="chatGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#89b4fa" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#89b4fa" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="_id" tick={{ fontSize: 10, fill: '#6c7086' }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: '#6c7086' }} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ background: '#1e1e2e', border: '1px solid #313244', borderRadius: '12px', color: '#cdd6f4', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="count" stroke="#89b4fa" strokeWidth={2} fill="url(#chatGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Pie chart */}
                <div className="rounded-2xl p-5" style={{ background: 'var(--bg-mantle)', border: '1px solid var(--surface0)' }}>
                  <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text)' }}>Tickets by Status</h3>
                  <ResponsiveContainer width="100%" height={140}>
                    <PieChart>
                      <Pie data={analytics.ticketsByStatus} cx="50%" cy="50%" innerRadius={35} outerRadius={60}
                        dataKey="count" nameKey="_id" paddingAngle={3}>
                        {analytics.ticketsByStatus.map((entry, i) => (
                          <Cell key={i} fill={PIE_COLORS[entry._id as keyof typeof PIE_COLORS] || '#6c7086'} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#1e1e2e', border: '1px solid #313244', borderRadius: '12px', color: '#cdd6f4', fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-1.5 mt-2">
                    {analytics.ticketsByStatus.map(s => (
                      <div key={s._id} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[s._id as keyof typeof PIE_COLORS] || '#6c7086' }} />
                          <span style={{ color: 'var(--subtext)' }} className="capitalize">{s._id.replace('_', ' ')}</span>
                        </div>
                        <span className="font-medium" style={{ color: 'var(--text)' }}>{s.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent tickets */}
              <div className="rounded-2xl p-5" style={{ background: 'var(--bg-mantle)', border: '1px solid var(--surface0)' }}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Clock size={16} style={{ color: 'var(--peach)' }} />
                    <h3 className="text-sm font-semibold" style={{ color: 'var(--text)' }}>Recent Tickets</h3>
                  </div>
                  <Link href="/admin/tickets" className="text-xs hover:underline" style={{ color: 'var(--blue)' }}>View all →</Link>
                </div>
                <div className="space-y-2">
                  {recentTickets.map(ticket => (
                    <Link key={ticket._id} href={`/admin/tickets`}
                      className="flex items-center gap-4 p-3 rounded-xl transition-all hover:opacity-80 cursor-pointer"
                      style={{ background: 'var(--bg-base)' }}>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-xs font-mono" style={{ color: 'var(--overlay0)' }}>{ticket.ticketNumber}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full capitalize"
                            style={{ background: priorityBg(ticket.priority), color: statusColor(ticket.priority) }}>
                            {ticket.priority}
                          </span>
                        </div>
                        <p className="text-sm truncate" style={{ color: 'var(--text)' }}>{ticket.subject}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-xs font-medium capitalize" style={{ color: statusColor(ticket.status) }}>{ticket.status.replace('_', ' ')}</p>
                        <p className="text-xs" style={{ color: 'var(--overlay0)' }}>
                          {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </Link>
                  ))}
                  {recentTickets.length === 0 && (
                    <p className="text-center py-6 text-sm" style={{ color: 'var(--overlay0)' }}>No tickets yet</p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
