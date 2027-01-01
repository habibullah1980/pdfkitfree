import { NextResponse } from 'next/server';
import { PUBLIC_PLANS } from '@/lib/plans';

export async function GET() {
  return NextResponse.json({ success: true, plans: PUBLIC_PLANS });
}
