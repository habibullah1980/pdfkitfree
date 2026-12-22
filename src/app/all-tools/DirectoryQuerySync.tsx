'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

/**
 * Reports ?q= and ?category= on load and whenever a link changes them while the
 * page is open. Renders nothing. Keep it inside its own <Suspense>: useSearchParams
 * would otherwise take the whole tool list out of the server-rendered HTML.
 */
export function DirectoryQuerySync({ onChange }: { onChange: (query: string, category: string | null) => void }) {
  const params = useSearchParams();
  const query = params.get('q') ?? '';
  const category = params.get('category');
  useEffect(() => onChange(query, category), [query, category, onChange]);
  return null;
}
