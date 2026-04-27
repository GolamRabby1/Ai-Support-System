import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import apiClient from '../lib/apiClient';
import { User, TokenPair } from '../types';

interface AuthStore {
  user: User | null;
  tokens: TokenPair | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const { data } = await apiClient.post('/auth/login', { email, password });
          const { user, tokens } = data.data;
          set({ user, tokens, isAuthenticated: true, isLoading: false });
          localStorage.setItem('tokens', JSON.stringify(tokens));
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      register: async (name, email, password) => {
        set({ isLoading: true });
        try {
          const { data } = await apiClient.post('/auth/register', { name, email, password });
          const { user, tokens } = data.data;
          set({ user, tokens, isAuthenticated: true, isLoading: false });
          localStorage.setItem('tokens', JSON.stringify(tokens));
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      logout: () => {
        set({ user: null, tokens: null, isAuthenticated: false });
        localStorage.removeItem('tokens');
        localStorage.removeItem('auth-storage');
      },

      loadUser: async () => {
        const { tokens } = get();
        if (!tokens?.accessToken) return;
        try {
          const { data } = await apiClient.get('/auth/me');
          set({ user: data.data, isAuthenticated: true });
        } catch {
          get().logout();
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, tokens: state.tokens, isAuthenticated: state.isAuthenticated }),
    }
  )
);
