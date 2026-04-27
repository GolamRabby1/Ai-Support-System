'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../../lib/authStore';
import { faqService } from '../../../services/api';
import { FAQ } from '../../../types';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, Search, Tag, Bot, BarChart2, Ticket, MessageSquare, FileQuestion, Users, LogOut, X, Check } from 'lucide-react';
import Link from 'next/link';

function NavItem({ href, icon: Icon, label, active }: { href: string; icon: React.ElementType; label: string; active?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-80"
      style={{ background: active ? 'var(--surface0)' : 'transparent', color: active ? 'var(--text)' : 'var(--subtext)' }}>
      <Icon size={16} />{label}
    </Link>
  );
}

const emptyForm = { question: '', answer: '', category: '', keywords: '' };

export default function AdminFAQPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<FAQ | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') { router.replace('/auth/login'); return; }
    loadFAQs();
    faqService.getCategories().then(setCategories).catch(() => {});
  }, [isAuthenticated, user]);

  const loadFAQs = async () => {
    setLoading(true);
    try {
      const { faqs: f } = await faqService.getAll(1, filterCategory || undefined, search || undefined);
      setFaqs(f);
    } catch { toast.error('Failed to load FAQs'); }
    finally { setLoading(false); }
  };

  useEffect(() => { const t = setTimeout(loadFAQs, 400); return () => clearTimeout(t); }, [search, filterCategory]);

  const openEdit = (faq: FAQ) => {
    setEditing(faq);
    setForm({ question: faq.question, answer: faq.answer, category: faq.category, keywords: faq.keywords.join(', ') });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.question || !form.answer || !form.category) { toast.error('Question, answer and category are required'); return; }
    setSaving(true);
    try {
      const payload = { ...form, keywords: form.keywords.split(',').map(k => k.trim()).filter(Boolean) };
      if (editing) {
        const updated = await faqService.update(editing._id, payload);
        setFaqs(prev => prev.map(f => f._id === editing._id ? updated : f));
        toast.success('FAQ updated');
      } else {
        const created = await faqService.create(payload);
        setFaqs(prev => [created, ...prev]);
        toast.success('FAQ created');
      }
      setShowForm(false); setEditing(null); setForm(emptyForm);
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this FAQ?')) return;
    try {
      await faqService.delete(id);
      setFaqs(prev => prev.filter(f => f._id !== id));
      toast.success('FAQ deleted');
    } catch { toast.error('Delete failed'); }
  };

  const toggleActive = async (faq: FAQ) => {
    try {
      const updated = await faqService.update(faq._id, { isActive: !faq.isActive });
      setFaqs(prev => prev.map(f => f._id === faq._id ? updated : f));
    } catch { toast.error('Update failed'); }
  };

  const inputStyle = { background: 'var(--bg-base)', border: '1px solid var(--surface0)', color: 'var(--text)' };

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
          <NavItem href="/admin/chats" icon={MessageSquare} label="All Chats" />
          <NavItem href="/admin/faqs" icon={FileQuestion} label="FAQ Manager" active />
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
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 max-w-5xl mx-auto space-y-5">

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold" style={{ color: 'var(--text)' }}>FAQ Manager</h1>
              <p className="text-sm mt-0.5" style={{ color: 'var(--subtext)' }}>{faqs.length} entries in knowledge base</p>
            </div>
            <button onClick={() => { setEditing(null); setForm(emptyForm); setShowForm(true); }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium"
              style={{ background: 'linear-gradient(135deg, var(--blue), var(--mauve))', color: 'white' }}>
              <Plus size={16} /> New FAQ
            </button>
          </div>

          {/* Filters */}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--overlay0)' }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search FAQs..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none" style={inputStyle} />
            </div>
            <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}
              className="px-3 py-2.5 rounded-xl text-sm outline-none" style={inputStyle}>
              <option value="">All Categories</option>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          {/* FAQ list */}
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--blue)' }} />
            </div>
          ) : (
            <div className="space-y-3">
              {faqs.map(faq => (
                <div key={faq._id} className="p-5 rounded-2xl transition-all"
                  style={{ background: 'var(--bg-mantle)', border: '1px solid var(--surface0)', opacity: faq.isActive ? 1 : 0.6 }}>
                  <div className="flex items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="text-xs px-2.5 py-1 rounded-full font-medium"
                          style={{ background: 'rgba(137,180,250,0.15)', color: 'var(--blue)' }}>
                          <Tag size={10} className="inline mr-1" />{faq.category}
                        </span>
                        {!faq.isActive && <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(243,139,168,0.15)', color: 'var(--red)' }}>Inactive</span>}
                        <span className="text-xs" style={{ color: 'var(--overlay0)' }}>{faq.viewCount} views · {faq.helpfulCount} helpful</span>
                      </div>
                      <p className="text-sm font-semibold mb-1.5" style={{ color: 'var(--text)' }}>{faq.question}</p>
                      <p className="text-sm line-clamp-2" style={{ color: 'var(--subtext)' }}>{faq.answer}</p>
                      {faq.keywords.length > 0 && (
                        <div className="flex gap-1 mt-2 flex-wrap">
                          {faq.keywords.map(k => (
                            <span key={k} className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--surface0)', color: 'var(--overlay0)' }}>{k}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button onClick={() => toggleActive(faq)}
                        className="p-2 rounded-lg transition-all hover:opacity-70"
                        style={{ background: faq.isActive ? 'rgba(166,227,161,0.15)' : 'var(--surface0)', color: faq.isActive ? 'var(--green)' : 'var(--overlay0)' }}
                        title={faq.isActive ? 'Deactivate' : 'Activate'}>
                        <Check size={14} />
                      </button>
                      <button onClick={() => openEdit(faq)} className="p-2 rounded-lg hover:opacity-70" style={{ background: 'var(--surface0)', color: 'var(--blue)' }}>
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => handleDelete(faq._id)} className="p-2 rounded-lg hover:opacity-70" style={{ background: 'rgba(243,139,168,0.1)', color: 'var(--red)' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {faqs.length === 0 && <p className="text-center py-16" style={{ color: 'var(--overlay0)' }}>No FAQs found</p>}
            </div>
          )}
        </div>
      </main>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="w-full max-w-lg rounded-2xl p-6 space-y-4" style={{ background: 'var(--bg-mantle)', border: '1px solid var(--surface0)' }}>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold" style={{ color: 'var(--text)' }}>{editing ? 'Edit FAQ' : 'New FAQ'}</h2>
              <button onClick={() => setShowForm(false)} style={{ color: 'var(--overlay0)' }}><X size={18} /></button>
            </div>

            {[
              { key: 'question', label: 'Question', placeholder: 'What is...?', multiline: false },
              { key: 'answer', label: 'Answer', placeholder: 'The answer is...', multiline: true },
              { key: 'category', label: 'Category', placeholder: 'e.g. Account, Billing', multiline: false },
              { key: 'keywords', label: 'Keywords (comma-separated)', placeholder: 'login, account, password', multiline: false },
            ].map(({ key, label, placeholder, multiline }) => (
              <div key={key}>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--subtext)' }}>{label}</label>
                {multiline ? (
                  <textarea value={form[key as keyof typeof form]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    rows={4} placeholder={placeholder} className="w-full p-3 rounded-xl text-sm outline-none resize-none"
                    style={inputStyle} />
                ) : (
                  <input value={form[key as keyof typeof form]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    type="text" placeholder={placeholder} className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                    style={inputStyle} list={key === 'category' ? 'categories' : undefined} />
                )}
                {key === 'category' && <datalist id="categories">{categories.map(c => <option key={c} value={c} />)}</datalist>}
              </div>
            ))}

            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowForm(false)} className="flex-1 py-2.5 rounded-xl text-sm" style={{ background: 'var(--surface0)', color: 'var(--subtext)' }}>Cancel</button>
              <button onClick={handleSave} disabled={saving}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium"
                style={{ background: 'linear-gradient(135deg, var(--blue), var(--mauve))', color: 'white' }}>
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create FAQ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
