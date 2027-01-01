import Link from 'next/link';

/** One quiet line on tools where Pro raises the limit. Shown to Free users only. */
export function ProLimitHint({ show, children }: { show: boolean; children: React.ReactNode }) {
  if (!show) return null;
  return (
    <p className="mt-2 text-sm text-ink-muted">
      {children}{' '}
      <Link href="/pricing" className="font-semibold text-brand-600 underline underline-offset-2">
        See Pro
      </Link>
    </p>
  );
}
