import { NextResponse } from 'next/server';

export async function GET() {
  if (process.env.NODE_ENV === 'development') {
    return NextResponse.json({
      plan: 'pro',
      status: 'active',
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      cancelAtPeriodEnd: false,
    });
  }

  return NextResponse.json({ error: 'Not configured' }, { status: 500 });
}
