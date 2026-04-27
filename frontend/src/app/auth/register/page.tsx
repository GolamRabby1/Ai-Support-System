'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
//import { useAuthStore } from '../../lib/authStore';
import { useAuthStore } from '../../../lib/authStore';
import { Bot, User, Mail, Lock, Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading } = useAuthStore();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.name.length < 2) e.name = 'Name must be at least 2 characters';
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created! Welcome aboard.');
      router.push('/chat');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Registration failed';
      toast.error(msg);
    }
  };

  const inputStyle = { background: 'var(--bg-base)', border: '1px solid var(--surface0)', color: 'var(--text)' };
  const focusHandler = (e: React.FocusEvent<HTMLInputElement>) => { e.target.style.borderColor = 'var(--blue)'; };
  const blurHandler = (e: React.FocusEvent<HTMLInputElement>) => { e.target.style.borderColor = 'var(--surface0)'; };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg-crust)' }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: 'linear-gradient(135deg, var(--green), var(--teal))' }}>
            <Bot size={32} color="white" />
          </div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Create Account</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--subtext)' }}>Join our support platform</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl p-8 space-y-4"
          style={{ background: 'var(--bg-mantle)', border: '1px solid var(--surface0)' }}>

          {[
            { key: 'name', label: 'Full Name', type: 'text', icon: User, placeholder: 'John Doe' },
            { key: 'email', label: 'Email', type: 'email', icon: Mail, placeholder: 'john@example.com' },
            { key: 'password', label: 'Password', type: 'password', icon: Lock, placeholder: '••••••••' },
            { key: 'confirm', label: 'Confirm Password', type: 'password', icon: Lock, placeholder: '••••••••' },
          ].map(({ key, label, type, icon: Icon, placeholder }) => (
            <div key={key}>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--subtext)' }}>{label}</label>
              <div className="relative">
                <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--overlay0)' }} />
                <input type={type} required value={form[key as keyof typeof form]}
                  onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all"
                  style={inputStyle} placeholder={placeholder}
                  onFocus={focusHandler} onBlur={blurHandler}
                />
              </div>
              {errors[key] && <p className="text-xs mt-1" style={{ color: 'var(--red)' }}>{errors[key]}</p>}
            </div>
          ))}

          <button type="submit" disabled={isLoading}
            className="w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 mt-2"
            style={{
              background: isLoading ? 'var(--surface0)' : 'linear-gradient(135deg, var(--green), var(--teal))',
              color: 'white', cursor: isLoading ? 'not-allowed' : 'pointer',
            }}>
            {isLoading ? <><Loader2 size={16} className="animate-spin" /> Creating account...</> : 'Create Account'}
          </button>

          <p className="text-center text-sm" style={{ color: 'var(--subtext)' }}>
            Already have an account?{' '}
            <Link href="/auth/login" style={{ color: 'var(--blue)' }} className="hover:underline">Sign In</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
