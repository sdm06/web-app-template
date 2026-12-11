'use client';

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { demoUser, isDemoMode } from '@/lib/demo';
import { createClient } from '@/lib/supabase/client';
import { type AppUser, mapSupabaseUser } from '@/types/user';

interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const demoAppUser: AppUser = {
  id: demoUser.id,
  email: demoUser.email,
  fullName: demoUser.fullName,
  avatarUrl: demoUser.avatarUrl,
  role: demoUser.role,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(isDemoMode ? demoAppUser : null);
  const [loading, setLoading] = useState(!isDemoMode);
  const [supabase] = useState(() => (isDemoMode ? null : createClient()));

  const refreshUser = useCallback(async () => {
    if (!supabase) {
      setUser(demoAppUser);
      setLoading(false);
      return;
    }

    const {
      data: { user: supabaseUser },
    } = await supabase.auth.getUser();

    setUser(supabaseUser ? mapSupabaseUser(supabaseUser) : null);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    if (!supabase) return;

    void refreshUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ? mapSupabaseUser(session.user) : null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase, refreshUser]);

  const value = useMemo(() => ({ user, loading, refreshUser }), [user, loading, refreshUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
