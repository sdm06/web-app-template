import { ImageResponse } from 'next/og';
import { siteConfig } from '@/lib/site';

export const alt = siteConfig.name;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 24,
        padding: 80,
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        color: 'white',
      }}
    >
      <div style={{ fontSize: 28, opacity: 0.7 }}>{siteConfig.name}</div>
      <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.1 }}>Build your SaaS faster</div>
      <div style={{ fontSize: 30, opacity: 0.8 }}>Next.js 16 · Supabase · Stripe · shadcn/ui</div>
    </div>,
    size,
  );
}
