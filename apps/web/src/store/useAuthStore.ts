import { create } from 'zustand';
import { supabase } from '../utils/supabase';

interface User {
  id: string;
  email: string;
  displayName: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  _hasHydrated: boolean;
  initialize: () => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  _hasHydrated: false,
  
  initialize: () => {
    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        set({
          user: {
            id: session.user.id,
            email: session.user.email || '',
            displayName: session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.user_metadata?.display_name || session.user.email?.split('@')[0] || 'User',
          },
          token: session.access_token,
          _hasHydrated: true,
        });
      } else {
        set({ _hasHydrated: true });
      }
    });

    // Listen for auth changes (login, logout, token refresh)
    supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        set({
          user: {
            id: session.user.id,
            email: session.user.email || '',
            displayName: session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.user_metadata?.display_name || session.user.email?.split('@')[0] || 'User',
          },
          token: session.access_token,
          _hasHydrated: true,
        });
      } else {
        set({ user: null, token: null, _hasHydrated: true });
      }
    });
  },

  logout: async () => {
    await supabase.auth.signOut();
    set({ user: null, token: null });
  },
}));

// Initialize the listener immediately on the client
if (typeof window !== 'undefined') {
  useAuthStore.getState().initialize();
}
