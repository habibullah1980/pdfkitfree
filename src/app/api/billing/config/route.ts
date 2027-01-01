import { NextResponse } from 'next/server';
import { readPaddleConfig } from '@/lib/server/billing/paddle';

export const dynamic = 'force-dynamic';

/** What the pricing page needs to open Paddle. The client token is made for browsers; no secret is sent. */
export async function GET() {
  const { config } = readPaddleConfig();
  return NextResponse.json(
    config ? { open: true, environment: config.environment, clientToken: config.clientToken } : { open: false }
  );
}
