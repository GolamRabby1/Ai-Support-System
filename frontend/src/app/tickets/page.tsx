'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
//import { useAuthStore } from '../lib/authStore';
import { useAuthStore } from '../../lib/authStore';
//import { ticketService } from '../services/api';
import { ticketService } from '../../services/api';
//import { Ticket, TicketStatus } from '../types';
import { Ticket, TicketStatus } from '../../types';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { Ticket as TicketIcon, ArrowLeft, Clock, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import Link from 'next/link';

const statusIcon = (s: TicketStatus) => ({ open: AlertCircle, in_progress: Clock, resolved: CheckCircle, closed: XCircle }[s] || AlertCircle);
const statusColor = (s: string) => ({ open: 'var(--red)', in_progress: 'var(--peach)', resolved: 'var(--green)', closed: 'var(--overlay0)' }[s] || 'var(--subtext)');
const priorityColor = (p: string) => ({ urgent: 'var(--red)', high: 'var(--peach)', medium: 'var(--yellow)', low: 'var(--green)' }[p] || 'var(--subtext)');

export default function UserTicketsPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) { router.replace('/auth/login'); return; }
    ticketService.getMyTickets()
      .then(({ tickets: t }) => setTickets(t))
      .catch(() => toast.error('Failed to load tickets'))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen p-5" style={{ background: 'var(--bg-crust)' }}>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/chat" className="p-2 rounded-xl hover:opacity-70" style={{ background: 'var(--surface0)', color: 'var(--subtext)' }}>
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-xl font-bold" style={{ color: 'var(--text)' }}>My Support Tickets</h1>
            <p className="text-sm" style={{ color: 'var(--subtext)' }}>{tickets.length} tickets</p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--blue)' }} />
          </div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-16">
            <TicketIcon size={48} className="mx-auto mb-3" style={{ color: 'var(--surface1)' }} />
            <p className="text-sm" style={{ color: 'var(--overlay0)' }}>No tickets yet. They appear when the AI can't answer your question.</p>
            <Link href="/chat" className="inline-block mt-4 px-4 py-2 rounded-xl text-sm font-medium"
              style={{ background: 'var(--blue)', color: 'white' }}>
              Start a conversation →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {tickets.map(ticket => {
              const StatusIcon = statusIcon(ticket.status);
              return (
                <div key={ticket._id} className="p-5 rounded-2xl" style={{ background: 'var(--bg-mantle)', border: '1px solid var(--surface0)' }}>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <StatusIcon size={16} style={{ color: statusColor(ticket.status) }} />
                      <span className="text-xs font-mono" style={{ color: 'var(--overlay0)' }}>{ticket.ticketNumber}</span>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-full font-medium capitalize flex-shrink-0"
                      style={{ background: `${priorityColor(ticket.priority)}15`, color: priorityColor(ticket.priority) }}>
                      {ticket.priority}
                    </span>
                  </div>
                  <p className="text-sm font-semibold mb-1" style={{ color: 'var(--text)' }}>{ticket.subject}</p>
                  <p className="text-sm line-clamp-2" style={{ color: 'var(--subtext)' }}>{ticket.message}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs capitalize font-medium" style={{ color: statusColor(ticket.status) }}>
                      {ticket.status.replace('_', ' ')}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--overlay0)' }}>
                      {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
