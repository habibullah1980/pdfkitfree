'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { NAV_CATEGORIES } from '@/lib/nav-categories';
import { getAvailableTools, searchTools, type NavCategoryId } from '@/lib/platform-tools';

type Filter = 'all' | NavCategoryId;

const isFilter = (v: string | null): v is Filter =>
  v === 'all' || NAV_CATEGORIES.some((c) => c.id === v);

export function AllToolsDirectory() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  // Read ?q= and ?category= on load. The full list is rendered on the server first.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    const cat = params.get('category');
    if (q) setQuery(q);
    if (isFilter(cat)) setFilter(cat);
  }, []);

  // Keep the address in step so a filtered view can be shared.
  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (filter !== 'all') params.set('category', filter);
    const next = `${window.location.pathname}${params.toString() ? `?${params}` : ''}`;
    if (next !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(null, '', next);
  }, [query, filter]);

  const matches = useMemo(() => {
    const pool = query.trim() ? searchTools(query) : getAvailableTools();
    return new Set(pool.map((t) => t.id));
  }, [query]);

  const sections = NAV_CATEGORIES.filter((c) => filter === 'all' || c.id === filter)
    .map((cat) => ({
      cat,
      groups: cat.groups
        .map((group) => ({
          group,
          tools: getAvailableTools().filter((t) => t.category === cat.id && t.group === group && matches.has(t.id)),
        }))
        .filter((g) => g.tools.length > 0),
    }))
    .filter((s) => s.groups.length > 0);

  const shown = sections.reduce((n, s) => n + s.groups.reduce((m, g) => m + g.tools.length, 0), 0);

  return (
    <div className="mt-8">
      <div className="sticky top-[60px] z-20 -mx-4 border-b border-slate-200 bg-white/95 px-4 pb-4 pt-3 backdrop-blur lg:top-[68px] sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <label htmlFor="all-tools-search" className="sr-only">
          Search all tools
        </label>
        <div className="flex h-12 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 focus-within:border-brand-600">
          <Search className="h-5 w-5 flex-none text-slate-500" aria-hidden="true" />
          <input
            id="all-tools-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools: compress, merge, JSON, HEIC…"
            className="h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {[{ id: 'all' as Filter, label: 'All' }, ...NAV_CATEGORIES.map((c) => ({ id: c.id as Filter, label: c.label }))].map((chip) => (
            <button
              key={chip.id}
              type="button"
              aria-pressed={filter === chip.id}
              onClick={() => setFilter(chip.id)}
              className={`pk-cat inline-flex min-h-[40px] items-center rounded-full border-[1.5px] px-4 text-sm font-bold transition ${
                filter === chip.id
                  ? 'border-ink bg-ink text-white'
                  : 'border-[#ECEBF8] text-ink-soft hover:border-brand-600 hover:text-ink'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-ink-muted" aria-live="polite">
          {shown} {shown === 1 ? 'tool' : 'tools'}
          {query.trim() ? ` match “${query.trim()}”` : ''}
        </p>
      </div>

      {sections.length === 0 ? (
        <p className="py-12 text-center text-lg text-ink">
          No tool matches “{query.trim()}”. Try “compress” or “convert”.
        </p>
      ) : (
        <div className="space-y-12 pt-8">
          {sections.map(({ cat, groups }) => {
            const Icon = cat.icon;
            return (
              <section key={cat.id} aria-labelledby={`dir-${cat.id}`}>
                <h2 id={`dir-${cat.id}`} className="flex items-center gap-3 font-display text-2xl font-bold text-ink">
                  <span className={`flex h-[26px] w-[26px] items-center justify-center rounded-lg ${cat.chipClass}`} aria-hidden="true">
                    <Icon className="h-[15px] w-[15px]" strokeWidth={2.2} />
                  </span>
                  {cat.id === 'pdf' ? 'PDF tools' : cat.label}
                  {cat.hubHref && (
                    <Link href={cat.hubHref} className="ml-auto text-sm font-bold text-brand-600 hover:underline">
                      Open hub
                    </Link>
                  )}
                </h2>
                {groups.map(({ group, tools }) => (
                  <div key={group} className="mt-5">
                    {cat.groups.length > 1 && <h3 className="mb-2 text-base font-bold text-ink-soft">{group}</h3>}
                    <ul className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
                      {tools.map((tool) => (
                        <li key={tool.id}>
                          <Link
                            href={tool.href}
                            className="flex flex-col rounded-xl px-3 py-2.5 transition hover:bg-brand-50"
                          >
                            <span className="text-[15px] font-semibold text-ink">{tool.navLabel}</span>
                            <span className="text-sm text-ink-muted">{tool.shortDescription}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
