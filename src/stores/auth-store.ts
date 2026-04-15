'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { bkend } from '@/lib/bkend';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const res = await bkend.auth.signin({ email, password });
          if (res.accessToken) {
            localStorage.setItem('bkend_access_token', res.accessToken);
          }
          set({ user: res.user, isLoading: false });
        } catch (e) {
          set({ isLoading: false });
          throw e;
        }
      },

      logout: async () => {
        await bkend.auth.signout().catch(() => {});
        localStorage.removeItem('bkend_access_token');
        set({ user: null });
      },

      fetchMe: async () => {
        try {
          const user = await bkend.auth.me();
          set({ user });
        } catch {
          set({ user: null });
        }
      },
    }),
    { name: 'academy-auth' }
  )
);
