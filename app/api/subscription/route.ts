import { NextResponse } from 'next/server';
import { demoSubscription, isDemoMode } from '@/lib/demo';
import { getSubscriptionStatus } from '@/lib/stripe/actions';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  if (isDemoMode) {
    return NextResponse.json(demoSubscription);
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json(await getSubscriptionStatus());
}
