import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/server/session';
import { PLANS } from '@/lib/plans';
import { readPaddleConfig } from '@/lib/server/billing/paddle';

// Plans are defined in src/lib/plans.ts, because prices must match Paddle and limits are applied in the tools.
export async function GET() {
  const session = await getServerSession();
  if (!session || session.user.role !== 'superadmin') {
    return NextResponse.json({ error: 'Unauthorized. Super Admin only.' }, { status: 403 });
  }

  const { config, problem } = readPaddleConfig();
  return NextResponse.json({
    success: true,
    plans: PLANS,
    payments: { mode: config?.environment ?? 'off', problem },
  });
}
