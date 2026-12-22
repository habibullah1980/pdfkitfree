'use client';

import React, { Suspense, useCallback, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { brandLink, focusRing, textPrimary, textSecondary } from '@/components/nav/styles';
import { NAV_CATEGORIES, getNavCategory, groupAnchor, type NavCategory } from '@/lib/nav-categories';
import { getAvailableTools, getToolsByGroup, searchTools, type NavCategoryId } from '@/lib/platform-tools';
import { getDirectoryQuickLinks, isDirectoryPopular } from '@/lib/tool-directory';
import { DirectoryEmptyState } from './DirectoryEmptyState';
import { DirectoryQuerySync } from './DirectoryQuerySync';
import { DirectoryToolCard } from './DirectoryToolCard';

type Filter = 'all' | NavCategoryId;

const isFilter = (v: string | null): v is Filter => v === 'all' || NAV_CATEGORIES.some((c) => c.id === v);

const container = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const grid = 'grid auto-rows-fr grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3.5 min-[860px]:grid-cols-3';
const noScrollbar = '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

const sectionTitle = (cat: NavCategory) => (cat.id === 'pdf' ? 'PDF tools' : cat.label);
const stateKey = (query: string, filter: Filter) => JSON.stringify([query.trim(), filter]);

interface AllToolsDirectoryProps {
  /** Breadcrumb, heading and subtitle, rendered on the server. */
  intro: React.ReactNode;
}

export function AllToolsDirectory({ intro }: AllToolsDirectoryProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const inputRef = useRef<HTMLInputElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  /** What is on screen now, readable from applyAddress without re-creating it. */
  const current = useRef(stateKey('', 'all'));

  // Apply ?q= and ?category= from the address. Our own writes come back here too,
  // trimmed and sometimes late: skip those that match the screen or that the
  // address has already moved on from.
  const applyAddress = useCallback((nextQuery: string, category: string | null) => {
    const nextFilter = isFilter(category) ? category : 'all';
    if (stateKey(nextQuery, nextFilter) === current.current) return;
    const live = new URLSearchParams(window.location.search);
    if ((live.get('q') ?? '') !== nextQuery || live.get('category') !== category) return;
    current.current = stateKey(nextQuery, nextFilter);
    setQuery(nextQuery);
    setFilter(nextFilter);
  }, []);

  // Keep the address in step so a filtered view can be shared.
  const update = (nextQuery: string, nextFilter: Filter) => {
    const key = stateKey(nextQuery, nextFilter);
    if (key !== current.current) {
      current.current = key;
      const params = new URLSearchParams(window.location.search);
      if (nextQuery.trim()) params.set('q', nextQuery.trim());
      else params.delete('q');
      if (nextFilter !== 'all') params.set('category', nextFilter);
      else params.delete('category');
      const search = params.toString();
      window.history.replaceState(null, '', `${window.location.pathname}${search ? `?${search}` : ''}`);
    }
    setQuery(nextQuery);
    setFilter(nextFilter);
  };

  const clearSearch = () => {
    update('', filter);
    inputRef.current?.focus();
  };

  const selectFilter = (next: Filter) => {
    update(query, next);
    const chips = chipsRef.current;
    const chip = chips?.querySelector<HTMLElement>(`[data-filter="${next}"]`);
    if (chips && chip) chips.scrollTo({ left: chip.offsetLeft - (chips.clientWidth - chip.offsetWidth) / 2 });
    // When the bar is stuck, go back to the start of the list it filters.
    const bar = barRef.current;
    const start = bar?.previousElementSibling?.getBoundingClientRect().bottom ?? 0;
    const stuckAt = bar ? parseFloat(getComputedStyle(bar).top) : 0;
    if (start < stuckAt) window.scrollBy({ top: start - stuckAt });
  };

  const trimmed = query.trim();
  const matches = useMemo(() => (trimmed ? searchTools(trimmed) : getAvailableTools()), [trimmed]);
  const shown = filter === 'all' ? matches : matches.filter((t) => t.category === filter);
  const categories = NAV_CATEGORIES.filter((c) => filter === 'all' || c.id === filter);
  const activeCategory = filter === 'all' ? null : getNavCategory(filter);

  const chips: { id: Filter; label: string; count: number; icon?: NavCategory['icon'] }[] = [
    { id: 'all', label: 'All', count: matches.length },
    ...NAV_CATEGORIES.map((c) => ({
      id: c.id,
      label: c.label,
      count: matches.filter((t) => t.category === c.id).length,
      icon: c.icon,
    })),
  ];

  return (
    <>
      <Suspense fallback={null}>
        <DirectoryQuerySync onChange={applyAddress} />
      </Suspense>

      <div className={`${container} pb-5 pt-5 sm:pb-8 sm:pt-9`}>
        {intro}
        <div className="relative mt-[18px] flex h-14 max-w-[760px] items-center rounded-2xl border-[1.5px] border-[#C3D4E9] bg-[#FFFFFF] pl-[18px] pr-2 shadow-[0_10px_24px_-14px_rgba(27,58,110,.35)] focus-within:border-[#4B3FE4] focus-within:ring-4 focus-within:ring-[#4B3FE4]/20 dark:border-[#4A4690] dark:bg-[#1C1A3D] dark:shadow-none dark:focus-within:border-[#A9A2FF] dark:focus-within:ring-[#A9A2FF]/20 sm:mt-6">
          <Search className={`h-[22px] w-[22px] flex-none ${brandLink}`} aria-hidden="true" />
          <label htmlFor="all-tools-search" className="sr-only">
            Search all tools
          </label>
          <input
            ref={inputRef}
            id="all-tools-search"
            type="search"
            value={query}
            onChange={(e) => update(e.target.value, filter)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && query) {
                e.preventDefault();
                clearSearch();
              }
            }}
            autoComplete="off"
            placeholder="What do you need to do?"
            className={`pk-search-input h-full min-w-0 flex-1 bg-transparent px-3 text-[17px] outline-none placeholder:text-[#5A5880] dark:bg-transparent dark:placeholder:text-[#B6B4DC] [&::-webkit-search-cancel-button]:hidden ${textPrimary}`}
          />
          {query && (
            <button
              type="button"
              onClick={clearSearch}
              className={`h-10 flex-none rounded-[10px] bg-[#F3F8FE] px-3.5 text-sm font-semibold hover:bg-[#E4EEFA] dark:bg-white/10 dark:hover:bg-white/20 ${textPrimary} ${focusRing}`}
            >
              Clear
            </button>
          )}
        </div>
        <div className={`-ml-0.5 -mr-4 mt-3 flex items-center gap-x-[18px] overflow-x-auto whitespace-nowrap px-0.5 text-[15px] sm:mr-0 sm:flex-wrap ${noScrollbar}`}>
          <span className={textSecondary}>Popular</span>
          {getDirectoryQuickLinks().map((tool) => (
            <Link key={tool.id} href={tool.href} className={`my-0.5 rounded-md py-2 font-semibold hover:underline ${brandLink} ${focusRing}`}>
              {tool.navLabel}
            </Link>
          ))}
        </div>
      </div>

      <div
        ref={barRef}
        className="sticky top-[60px] z-20 border-b border-[#DAE6F4] bg-[#FFFFFF] dark:border-[#33306A] dark:bg-[#17163A] lg:top-[68px]"
      >
        <div className={container}>
          <div
            ref={chipsRef}
            role="group"
            aria-label="Filter by category"
            className={`relative -mx-4 flex gap-1.5 overflow-x-auto px-4 py-1.5 sm:-mx-6 sm:px-6 sm:py-2 lg:mx-0 lg:px-0 ${noScrollbar}`}
          >
            {chips.map(({ id, label, count, icon: Icon }) => (
              <button
                key={id}
                type="button"
                data-filter={id}
                aria-pressed={filter === id}
                onClick={() => selectFilter(id)}
                className={`inline-flex min-h-[44px] flex-none items-center gap-2 rounded-xl px-3.5 text-[15px] font-semibold transition-colors duration-150 ${focusRing} ${
                  filter === id
                    ? 'bg-[#1B1A3A] text-[#FFFFFF] dark:bg-[#A9A2FF] dark:text-[#100F24]'
                    : `hover:bg-[#F3F8FE] dark:hover:bg-white/[.06] ${textPrimary}`
                }`}
              >
                {Icon && <Icon className="h-[17px] w-[17px]" aria-hidden="true" />}
                {label}
                <span className={`text-sm font-medium ${filter === id ? 'opacity-80' : textSecondary}`}>{count}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-[#F3F8FE] dark:bg-[#100F24]">
        <div className={`${container} pb-24`}>
          <p className={trimmed ? `pt-5 text-sm font-semibold ${textSecondary}` : 'sr-only'} aria-live="polite">
            {shown.length} {shown.length === 1 ? 'tool' : 'tools'}
            {trimmed ? ` for “${trimmed}”` : ''}
            {activeCategory ? ` in ${activeCategory.label}` : ''}
          </p>

          {shown.length === 0 ? (
            <DirectoryEmptyState
              query={trimmed}
              category={activeCategory}
              otherMatches={matches}
              onSearchAll={() => selectFilter('all')}
              onClear={clearSearch}
            />
          ) : trimmed ? (
            <section aria-labelledby="dir-results" className="pt-6">
              <h2 id="dir-results" className={`mb-4 font-display text-2xl font-bold ${textPrimary}`}>
                Best matches
              </h2>
              <ul className={`${grid} min-[1100px]:grid-cols-4`}>
                {shown.map((tool) => (
                  <li key={tool.id}>
                    <DirectoryToolCard tool={tool} showCategory />
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            categories.map((cat) => <CategorySection key={cat.id} cat={cat} />)
          )}
        </div>
      </div>
    </>
  );
}

function CategorySection({ cat }: { cat: NavCategory }) {
  const Icon = cat.icon;
  const groups = getToolsByGroup(cat.id);
  const title = sectionTitle(cat);
  const groupId = (group: string) => `${cat.id}-${groupAnchor(group)}`;

  return (
    <section
      aria-labelledby={`dir-${cat.id}`}
      className="border-b border-[#DAE6F4] py-8 last:border-b-0 dark:border-[#33306A] min-[1100px]:grid min-[1100px]:grid-cols-[232px_minmax(0,1fr)] min-[1100px]:gap-11 min-[1100px]:py-10"
    >
      <div className="mb-5 grid grid-cols-[44px_minmax(0,1fr)] gap-x-3.5 min-[1100px]:sticky min-[1100px]:top-[156px] min-[1100px]:mb-0 min-[1100px]:block min-[1100px]:self-start">
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${cat.badgeClass}`} aria-hidden="true">
          <Icon className="h-[22px] w-[22px]" strokeWidth={1.9} />
        </span>
        <h2
          id={`dir-${cat.id}`}
          className={`self-center font-display text-[26px] font-bold leading-[1.12] min-[1100px]:mt-3.5 ${textPrimary}`}
        >
          {title}
        </h2>
        <p className={`col-start-2 mt-1 hidden text-[15px] sm:block min-[1100px]:mt-2 ${textSecondary}`}>{cat.blurb}</p>
        {groups.length > 2 && (
          <nav aria-label={`${title} groups`} className="mt-3.5 hidden min-[1100px]:block">
            <ul>
              {groups.map(({ group }) => (
                <li key={group}>
                  <a
                    href={`#${groupId(group)}`}
                    className={`inline-block rounded-md py-1 text-sm font-semibold hover:text-[#4B3FE4] dark:hover:text-[#A9A2FF] ${textSecondary} ${focusRing}`}
                  >
                    {group}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {cat.hubHref && (
          <Link
            href={cat.hubHref}
            className={`col-start-2 mt-1 inline-block justify-self-start rounded-md py-1.5 text-sm font-bold hover:underline min-[1100px]:mt-2 ${brandLink} ${focusRing}`}
          >
            {title} page
          </Link>
        )}
      </div>

      <div className="space-y-6 sm:space-y-8">
        {groups.map(({ group, tools }) => (
          <div key={group}>
            {groups.length > 1 && (
              <h3
                id={groupId(group)}
                className={`mb-3 scroll-mt-[132px] font-display text-[17px] font-bold lg:scroll-mt-[148px] ${textPrimary}`}
              >
                {group}
              </h3>
            )}
            <ul className={grid}>
              {tools.map((tool) => (
                <li key={tool.id}>
                  <DirectoryToolCard tool={tool} popular={isDirectoryPopular(tool)} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
