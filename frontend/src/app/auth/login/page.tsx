'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
//import { useAuthStore } from '../../lib/authStore';
import { useAuthStore } from '../../../lib/authStore';
import { Bot, Mail, Lock, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(form.email, form.password);
      const user = useAuthStore.getState().user;
      toast.success(`Welcome back, ${user?.name}!`);
      router.push(user?.role === 'admin' ? '/admin/dashboard' : '/chat');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Login failed';
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg-crust)' }}>
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 pulse-glow"
            style={{ background: 'linear-gradient(135deg, var(--blue), var(--mauve))' }}>
            <Bot size={32} color="white" />
          </div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>AI Support</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--subtext)' }}>Sign in to your account</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}
          className="rounded-2xl p-8 space-y-5"
          style={{ background: 'var(--bg-mantle)', border: '1px solid var(--surface0)' }}>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--subtext)' }}>Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--overlay0)' }} />
              <input type="email" required value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{ background: 'var(--bg-base)', border: '1px solid var(--surface0)', color: 'var(--text)' }}
                placeholder="you@example.com"
                onFocus={e => e.target.style.borderColor = 'var(--blue)'}
                onBlur={e => e.target.style.borderColor = 'var(--surface0)'}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--subtext)' }}>Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--overlay0)' }} />
              <input type="password" required value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{ background: 'var(--bg-base)', border: '1px solid var(--surface0)', color: 'var(--text)' }}
                placeholder="••••••••"
                onFocus={e => e.target.style.borderColor = 'var(--blue)'}
                onBlur={e => e.target.style.borderColor = 'var(--surface0)'}
              />
            </div>
          </div>

          <button type="submit" disabled={isLoading}
            className="w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2"
            style={{
              background: isLoading ? 'var(--surface0)' : 'linear-gradient(135deg, var(--blue), var(--mauve))',
              color: 'white', cursor: isLoading ? 'not-allowed' : 'pointer',
            }}>
            {isLoading ? <><Loader2 size={16} className="animate-spin" /> Signing in...</> : 'Sign In'}
          </button>

          <p className="text-center text-sm" style={{ color: 'var(--subtext)' }}>
            No account?{' '}
            <Link href="/auth/register" style={{ color: 'var(--blue)' }} className="hover:underline">Register</Link>
          </p>

          {/* Demo credentials hint */}
          <div className="rounded-xl p-3 text-xs space-y-1" style={{ background: 'var(--surface0)', color: 'var(--subtext)' }}>
            <p className="font-semibold" style={{ color: 'var(--yellow)' }}>Demo Credentials</p>
            <p>Admin: admin@example.com / admin123</p>
            <p>User: user@example.com / user123</p>
          </div>
        </form>
      </div>
    </div>
  );
}
