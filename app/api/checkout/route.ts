import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const priceId = searchParams.get('priceId');

  if (!priceId) {
    return NextResponse.redirect(new URL('/pricing?error=missing_price_id', request.url));
  }

  if (process.env.NODE_ENV === 'development') {
    return NextResponse.redirect(new URL('/dashboard?success=true', request.url));
  }

  return NextResponse.redirect(new URL('/pricing?error=not_configured', request.url));
}
