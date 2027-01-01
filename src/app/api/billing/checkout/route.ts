import { NextRequest, NextResponse } from 'next/server';
import { DEMO_EMAIL } from '@/lib/server/auth-store';
import { getServerSession } from '@/lib/server/session';
import { createProTransaction, readPaddleConfig } from '@/lib/server/billing/paddle';

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Please sign in before you upgrade.' }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as { interval?: string };
  if (body.interval !== 'monthly' && body.interval !== 'yearly') {
    return NextResponse.json({ error: 'Choose monthly or yearly billing.' }, { status: 400 });
  }

  const { config, problem } = readPaddleConfig();
  if (!config) {
    console.warn('[billing] Checkout is off:', problem);
    return NextResponse.json({ error: 'Online payments are not open yet.' }, { status: 503 });
  }

  const { subscription, activePlanId } = session.user;
  if (session.user.email.toLowerCase() === DEMO_EMAIL) {
    return NextResponse.json({ error: 'The demo account cannot buy Pro. Please use your own account.' }, { status: 403 });
  }
  if (activePlanId !== 'free' && subscription?.paymentProvider === 'paddle') {
    return NextResponse.json(
      { error: 'You already have Pro. You can manage it in Settings, under Billing.' },
      { status: 409 }
    );
  }

  try {
    const transactionId = await createProTransaction(config, session.user.id, body.interval);
    return NextResponse.json({ success: true, transactionId });
  } catch (err) {
    console.error('[billing] Could not start checkout:', err);
    return NextResponse.json({ error: 'Checkout could not be started. You have not been charged.' }, { status: 502 });
  }
}
