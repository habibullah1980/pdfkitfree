import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/server/session';
import { cancelUserSubscription } from '@/lib/server/auth-store';
import { cancelPaddleSubscription, readPaddleConfig } from '@/lib/server/billing/paddle';
import { syncSubscription } from '@/lib/server/billing/sync';

export async function POST() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const sub = session.user.subscription;
  if (!sub || sub.planId === 'free') {
    return NextResponse.json({ error: 'There is no paid plan on this account.' }, { status: 400 });
  }

  try {
    if (sub.paymentProvider !== 'paddle') {
      await cancelUserSubscription(session.user.id);
      return NextResponse.json({ success: true });
    }

    const { config } = readPaddleConfig();
    if (!config || config.environment !== sub.environment || !sub.subscriptionId) {
      return NextResponse.json(
        { error: 'This could not be cancelled here. Please cancel at paddle.net or write to support@pdfkitfree.online.' },
        { status: 503 }
      );
    }
    // Cancel at Paddle first: the account only shows "cancelled" once billing has really stopped.
    const updated = await cancelPaddleSubscription(config, sub.subscriptionId, 'next_billing_period');
    await syncSubscription(config, updated, updated.updated_at ?? new Date().toISOString());
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[billing] Could not cancel:', err);
    return NextResponse.json({ error: 'Your plan could not be cancelled. Please try again.' }, { status: 502 });
  }
}
