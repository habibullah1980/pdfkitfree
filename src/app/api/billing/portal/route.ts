import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/server/session';
import { createPortalUrl, readPaddleConfig } from '@/lib/server/billing/paddle';

/** Opens Paddle's customer portal: change the card, see invoices, cancel. */
export async function POST() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const sub = session.user.subscription;
  const { config } = readPaddleConfig();
  if (!config || sub?.paymentProvider !== 'paddle' || sub.environment !== config.environment || !sub.customerId || !sub.subscriptionId) {
    return NextResponse.json({ error: 'There is no Paddle subscription on this account.' }, { status: 400 });
  }

  try {
    return NextResponse.json({ success: true, url: await createPortalUrl(config, sub.customerId, sub.subscriptionId) });
  } catch (err) {
    console.error('[billing] Could not open the customer portal:', err);
    return NextResponse.json({ error: 'The billing page could not be opened. Please try again.' }, { status: 502 });
  }
}
