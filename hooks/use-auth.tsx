'use client';

import { type ReactNode, useCallback, useEffect } from 'react';
import { isDemoMode } from '@/lib/demo';
import { createClient } from '@/lib/supabase/client';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectAuthError, selectAuthLoading, selectAuthUser } from '@/store/selectors';
import { refreshUser as refreshUserThunk, setUser } from '@/store/slices/auth-slice';
import { mapSupabaseUser } from '@/types/user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (isDemoMode) return;

    void dispatch(refreshUserThunk());

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      dispatch(setUser(session?.user ? mapSupabaseUser(session.user) : null));
    });

    return () => subscription.unsubscribe();
  }, [dispatch]);

  return <>{children}</>;
}

export function useAuth() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const loading = useAppSelector(selectAuthLoading);
  const error = useAppSelector(selectAuthError);

  const refreshUser = useCallback(async () => {
    await dispatch(refreshUserThunk());
  }, [dispatch]);

  return { user, loading, error, refreshUser };
}
