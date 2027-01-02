'use client';

interface PaddleJs {
  Environment: { set(env: 'sandbox'): void };
  Initialize(options: { token: string; eventCallback?: (event: { name?: string }) => void }): void;
  Checkout: { open(options: { transactionId: string; settings?: Record<string, string> }): void };
}

declare global {
  interface Window {
    Paddle?: PaddleJs;
  }
}

export type BillingConfig = { open: false } | { open: true; environment: 'sandbox' | 'live'; clientToken: string };

let loading: Promise<PaddleJs> | null = null;
let onEvent: ((name: string) => void) | null = null;

/** Loads Paddle.js once. If the address holds `?_ptxn=`, Paddle opens that payment by itself. */
export function loadPaddle(config: Extract<BillingConfig, { open: true }>, listener: (eventName: string) => void): Promise<PaddleJs> {
  onEvent = listener;
  loading ??= new Promise<PaddleJs>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
    script.onload = () => {
      const paddle = window.Paddle;
      if (!paddle) return reject(new Error('Paddle did not load.'));
      if (config.environment === 'sandbox') paddle.Environment.set('sandbox');
      paddle.Initialize({ token: config.clientToken, eventCallback: (e) => e.name && onEvent?.(e.name) });
      resolve(paddle);
    };
    script.onerror = () => {
      script.remove();
      reject(new Error('Paddle did not load.'));
    };
    document.head.appendChild(script);
  }).catch((err) => {
    loading = null; // Lets the next click try again.
    throw err;
  });
  return loading;
}
