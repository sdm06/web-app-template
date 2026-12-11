import { demoUser, isDemoMode } from '@/lib/demo';
import { createClient } from '@/lib/supabase/server';
import { type AppUser, mapSupabaseUser } from '@/types/user';

/** Get the signed-in user in a server component or route handler. */
export async function getCurrentUser(): Promise<AppUser | null> {
  if (isDemoMode) {
    return {
      id: demoUser.id,
      email: demoUser.email,
      fullName: demoUser.fullName,
      avatarUrl: demoUser.avatarUrl,
      role: demoUser.role,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user ? mapSupabaseUser(user) : null;
}
