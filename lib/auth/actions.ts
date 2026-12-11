'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { isDemoMode } from '@/lib/demo';
import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';
import { updatePasswordSchema, updateProfileSchema } from '@/lib/validations';

export interface ActionResult {
  ok: boolean;
  message: string;
}

export async function signOut() {
  if (!isDemoMode) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }

  redirect('/login');
}

export async function updateProfile(formData: FormData): Promise<ActionResult> {
  if (isDemoMode) {
    return { ok: false, message: 'Profile changes are disabled in demo mode.' };
  }

  const parsed = updateProfileSchema.safeParse({
    fullName: String(formData.get('fullName') ?? '').trim() || undefined,
    avatarUrl: String(formData.get('avatarUrl') ?? '').trim() || undefined,
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid profile data.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: 'You must be signed in.' };
  }

  const fullName = parsed.data.fullName ?? null;
  const avatarUrl = parsed.data.avatarUrl ?? null;

  const { error: authError } = await supabase.auth.updateUser({
    data: {
      full_name: fullName,
      avatar_url: avatarUrl,
    },
  });

  if (authError) {
    return { ok: false, message: authError.message };
  }

  const { error: profileError } = await supabase.from('profiles').upsert({
    id: user.id,
    email: user.email ?? '',
    full_name: fullName,
    avatar_url: avatarUrl,
  });

  if (profileError) {
    return { ok: false, message: profileError.message };
  }

  revalidatePath('/dashboard/account');
  return { ok: true, message: 'Profile updated successfully.' };
}

export async function updatePassword(formData: FormData): Promise<ActionResult> {
  if (isDemoMode) {
    return { ok: false, message: 'Password changes are disabled in demo mode.' };
  }

  const parsed = updatePasswordSchema.safeParse({
    currentPassword: String(formData.get('currentPassword') ?? ''),
    newPassword: String(formData.get('newPassword') ?? ''),
    confirmPassword: String(formData.get('confirmPassword') ?? ''),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid password data.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return { ok: false, message: 'You must be signed in.' };
  }

  // Verify the current password before changing it.
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.currentPassword,
  });

  if (verifyError) {
    return { ok: false, message: 'Current password is incorrect.' };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.newPassword,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  return { ok: true, message: 'Password updated successfully.' };
}

export async function deleteAccount(): Promise<ActionResult> {
  if (isDemoMode) {
    return { ok: false, message: 'Account deletion is disabled in demo mode.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: 'You must be signed in.' };
  }

  const service = createServiceClient();
  const { error } = await service.auth.admin.deleteUser(user.id);

  if (error) {
    return { ok: false, message: error.message };
  }

  await supabase.auth.signOut();
  redirect('/');
}
