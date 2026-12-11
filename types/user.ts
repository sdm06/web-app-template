import type { User } from '@supabase/supabase-js';

export type UserRole = 'user' | 'admin' | 'owner';

export interface AppUser {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  role: UserRole;
}

function metadataString(metadata: Record<string, unknown>, key: string): string | null {
  const value = metadata[key];
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function metadataRole(metadata: Record<string, unknown>): UserRole {
  const role = metadata.role;
  if (role === 'admin' || role === 'owner') return role;
  return 'user';
}

/** Convert a Supabase user into the small, serializable shape used by the UI. */
export function mapSupabaseUser(user: User): AppUser {
  const metadata = (user.user_metadata ?? {}) as Record<string, unknown>;

  return {
    id: user.id,
    email: user.email ?? '',
    fullName: metadataString(metadata, 'full_name'),
    avatarUrl: metadataString(metadata, 'avatar_url'),
    role: metadataRole(metadata),
  };
}
