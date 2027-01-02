import { NextRequest, NextResponse } from 'next/server';
import { readPaddleConfig, verifyPaddleSignature } from '@/lib/server/billing/paddle';
import { handlePaddleEvent, type PaddleEvent } from '@/lib/server/billing/sync';

/** Receives events from Paddle. This is the only place that turns a payment into a Pro plan. */
export async function POST(req: NextRequest) {
  const { config, problem } = readPaddleConfig();
  if (!config) {
    console.warn('[billing] Webhook received while payments are off:', problem);
    return NextResponse.json({ error: 'Payments are not set up.' }, { status: 503 });
  }

  const rawBody = await req.text();
  if (!verifyPaddleSignature(rawBody, req.headers.get('paddle-signature'), config.webhookSecret)) {
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 });
  }

  try {
    const event = JSON.parse(rawBody) as PaddleEvent;
    const result = await handlePaddleEvent(config, event);
    // One line per event, so a payment question can be traced in the logs.
    const log = result.startsWith('unknown') ? console.error : console.info;
    log(`[billing] ${event.event_type}: ${result}`);
    return NextResponse.json({ received: true, result });
  } catch (err) {
    // A 500 makes Paddle send the event again later.
    console.error('[billing] Webhook failed:', err);
    return NextResponse.json({ error: 'Webhook processing failed.' }, { status: 500 });
  }
}
