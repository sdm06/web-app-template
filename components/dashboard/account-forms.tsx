'use client';

import { AlertCircle, Loader2, Lock, Mail, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useActionState, useRef, useState, useTransition } from 'react';
import { toast } from 'sonner';
import { accountPageData } from '@/app/(dashboard)/dashboard/account/account';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  type ActionResult,
  deleteAccount,
  updatePassword,
  updateProfile,
} from '@/lib/auth/actions';
import { isDemoMode } from '@/lib/demo';
import { createClient } from '@/lib/supabase/client';
import { getInitials } from '@/lib/utils';
import type { AppUser } from '@/types/user';

async function submitProfile(_previous: ActionResult | null, formData: FormData) {
  return updateProfile(formData);
}

async function submitPassword(_previous: ActionResult | null, formData: FormData) {
  return updatePassword(formData);
}

function FormMessage({ state }: { state: ActionResult | null }) {
  if (!state) return null;

  return (
    <p role="status" className={state.ok ? 'text-sm text-green-600' : 'text-destructive text-sm'}>
      {state.message}
    </p>
  );
}

function AvatarUpload({ user }: { user: AppUser }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (isDemoMode) {
      toast.error('Avatar uploads are disabled in demo mode.');
      return;
    }

    const maxBytes = accountPageData.avatar.maxSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      toast.error(`File must be smaller than ${accountPageData.avatar.maxSizeMb}MB.`);
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const extension = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
      const path = `${user.id}/${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true, cacheControl: '3600' });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('avatars').getPublicUrl(path);

      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: data.publicUrl },
      });

      if (updateError) throw updateError;

      const { error: profileError } = await supabase.from('profiles').upsert({
        id: user.id,
        email: user.email,
        full_name: user.fullName,
        avatar_url: data.publicUrl,
      });

      if (profileError) throw profileError;

      toast.success('Avatar updated.');
      router.refresh();
    } catch {
      toast.error('Could not upload the avatar.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <Avatar className="size-24">
        <AvatarImage src={user.avatarUrl ?? ''} alt={user.fullName ?? user.email} />
        <AvatarFallback className="text-2xl">
          {getInitials(user.fullName ?? user.email)}
        </AvatarFallback>
      </Avatar>
      <div>
        <Button
          type="button"
          variant="outline"
          disabled={uploading || isDemoMode}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              {accountPageData.avatar.uploadingLabel}
            </>
          ) : (
            accountPageData.avatar.changeLabel
          )}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          onChange={handleUpload}
        />
        <p className="text-muted-foreground mt-1 text-sm">{accountPageData.avatar.hint}</p>
      </div>
    </div>
  );
}

function DeleteAccountButton() {
  const [pending, startTransition] = useTransition();

  const handleDelete = () => {
    if (!window.confirm(accountPageData.dangerZone.confirmText)) return;

    startTransition(async () => {
      const result = await deleteAccount();
      if (result && !result.ok) toast.error(result.message);
    });
  };

  return (
    <Button
      type="button"
      variant="destructive"
      disabled={pending || isDemoMode}
      onClick={handleDelete}
    >
      {pending ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
      {accountPageData.dangerZone.actionLabel}
    </Button>
  );
}

export function AccountForms({ user }: { user: AppUser }) {
  const [profileState, profileAction, profilePending] = useActionState(submitProfile, null);
  const [passwordState, passwordAction, passwordPending] = useActionState(submitPassword, null);

  return (
    <Tabs defaultValue="profile" className="space-y-6">
      <TabsList className="w-full">
        <TabsTrigger value="profile" className="flex-1">
          Profile
        </TabsTrigger>
        <TabsTrigger value="security" className="flex-1">
          Security
        </TabsTrigger>
      </TabsList>

      <TabsContent value="profile">
        <Card>
          <CardHeader>
            <CardTitle>Profile information</CardTitle>
            <CardDescription>Update your name and avatar.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={profileAction} className="space-y-6">
              <AvatarUpload user={user} />

              <Separator />

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full name</Label>
                  <div className="relative">
                    <User className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                    <Input
                      id="fullName"
                      name="fullName"
                      defaultValue={user.fullName ?? ''}
                      placeholder="Your name"
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                    <Input
                      id="email"
                      value={user.email}
                      readOnly
                      disabled
                      className="bg-muted pl-10"
                    />
                  </div>
                </div>
              </div>

              <FormMessage state={profileState} />

              <Button type="submit" disabled={profilePending || isDemoMode}>
                {profilePending ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
                Save changes
              </Button>
            </form>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="security" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Password</CardTitle>
            <CardDescription>Change the password for your account.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={passwordAction} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current password</Label>
                <div className="relative">
                  <Lock className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                  <Input
                    id="currentPassword"
                    name="currentPassword"
                    type="password"
                    autoComplete="current-password"
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New password</Label>
                  <Input
                    id="newPassword"
                    name="newPassword"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm new password</Label>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                  />
                </div>
              </div>

              <FormMessage state={passwordState} />

              <Button type="submit" disabled={passwordPending || isDemoMode}>
                {passwordPending ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
                Update password
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2">
              <AlertCircle className="size-5" />
              {accountPageData.dangerZone.title}
            </CardTitle>
            <CardDescription>{accountPageData.dangerZone.description}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-muted-foreground text-sm">
              Deleting your account removes your profile, avatar, and subscription data.
            </p>
            <DeleteAccountButton />
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
