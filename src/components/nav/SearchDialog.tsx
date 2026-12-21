'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search, X } from 'lucide-react';
import { getNavCategory } from '@/lib/nav-categories';
import { getSearchDefaults, searchTools, type PlatformToolDefinition } from '@/lib/platform-tools';
import { brandLink, focusRing, textPrimary, textSecondary } from './styles';

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  aiEnabled: boolean;
}

const MAX_ROWS = 12;

/** True when the key event comes from a field where the visitor is typing. */
function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  if (el.isContentEditable) return true;
  const tag = el.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const type = (el as HTMLInputElement).type;
    return !['checkbox', 'radio', 'button', 'submit', 'range', 'color', 'file'].includes(type);
  }
  return false;
}

export function SearchDialog({ open, onOpenChange, aiEnabled }: SearchDialogProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  // The one Ctrl/Cmd+K listener on the site.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.key === 'k' || e.key === 'K') || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
      const fromSearchBox = e.target === inputRef.current;
      if (!fromSearchBox && isTypingTarget(e.target)) return;
      e.preventDefault();
      onOpenChange(!open);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);

  // Focus handling and page scroll lock.
  useEffect(() => {
    if (!open) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    setQuery('');
    setHighlight(0);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.body.style.overflow = previousOverflow;
      const target = returnFocusRef.current;
      if (target && document.contains(target)) target.focus();
    };
  }, [open]);

  const allResults = useMemo<PlatformToolDefinition[]>(
    () => (query.trim() ? searchTools(query, { aiEnabled }) : getSearchDefaults({ aiEnabled })),
    [query, aiEnabled]
  );
  const rows = allResults.slice(0, MAX_ROWS);
  const hasQuery = query.trim().length > 0;

  useEffect(() => setHighlight(0), [query]);

  if (!open) return null;

  const go = (tool: PlatformToolDefinition) => {
    onOpenChange(false);
    router.push(tool.href);
  };

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (rows.length) setHighlight((h) => (h + 1) % rows.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (rows.length) setHighlight((h) => (h - 1 + rows.length) % rows.length);
    } else if (e.key === 'Enter') {
      const tool = rows[highlight];
      if (tool) {
        e.preventDefault();
        go(tool);
      }
    }
  };

  // Escape closes; Tab stays inside the dialog.
  const onDialogKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onOpenChange(false);
      return;
    }
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const focusables = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>('input, button, a[href]')
    ).filter((el) => !el.hasAttribute('disabled') && el.tabIndex !== -1);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const optionId = (i: number) => `search-option-${i}`;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-[#0F0E24]/55 backdrop-blur-sm sm:px-4 sm:pt-20"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search tools"
        onKeyDown={onDialogKeyDown}
        className="pk-nav-panel flex h-full w-full flex-col overflow-hidden bg-[#FFFFFF] shadow-[0_24px_50px_-24px_rgba(27,26,58,.45)] dark:bg-[#17163A] sm:h-auto sm:max-h-[calc(100vh-7rem)] sm:w-[min(600px,100%)] sm:rounded-[18px] sm:border sm:border-[#ECEBF8] sm:dark:border-white/10"
      >
        <div className="flex items-center gap-3 border-b border-[#ECEBF8] px-4 dark:border-white/10">
          <Search className={`h-5 w-5 flex-none ${textSecondary}`} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="Search tools: compress, merge, JSON, HEIC…"
            aria-label="Search tools"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-autocomplete="list"
            aria-activedescendant={rows[highlight] ? optionId(highlight) : undefined}
            className={`pk-search-input h-14 min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-[#5A5880] dark:bg-transparent dark:placeholder:text-[#B6B4DC] ${textPrimary}`}
          />
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close search"
            className={`flex h-10 w-10 flex-none items-center justify-center rounded-xl ${textSecondary} hover:bg-[#F5F4FF] dark:hover:bg-white/[.06] ${focusRing}`}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto p-2">
          <p className={`px-3 pb-1 pt-2 text-[13px] font-semibold ${textSecondary}`}>
            {hasQuery ? `${allResults.length} ${allResults.length === 1 ? 'result' : 'results'}` : 'Popular'}
          </p>
          {rows.length > 0 ? (
            <ul id="search-results" role="listbox" aria-label="Search results" className="flex flex-col gap-0.5">
              {rows.map((tool, i) => {
                const cat = getNavCategory(tool.category);
                const Icon = cat.icon;
                const isActive = i === highlight;
                return (
                  <li key={tool.id} id={optionId(i)} role="option" aria-selected={isActive}>
                    <Link
                      href={tool.href}
                      tabIndex={-1}
                      onClick={() => onOpenChange(false)}
                      onMouseMove={() => setHighlight(i)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${
                        isActive ? 'bg-[#F5F4FF] dark:bg-white/[.06]' : ''
                      }`}
                    >
                      <span className={`flex h-[26px] w-[26px] flex-none items-center justify-center rounded-lg ${cat.chipClass}`} aria-hidden="true">
                        <Icon className="h-[15px] w-[15px]" strokeWidth={2.2} />
                      </span>
                      <span className={`flex-1 text-[15px] font-semibold ${isActive ? 'text-[#4B3FE4] dark:text-[#A9A2FF]' : textPrimary}`}>
                        {tool.navLabel}
                      </span>
                      <span className={`text-[13px] ${textSecondary}`}>{cat.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className={`px-3 py-6 text-[15px] ${textPrimary}`}>
              <p>
                No tool matches “{query.trim()}”. Try “compress” or “convert”.
              </p>
              <Link href="/all-tools" onClick={() => onOpenChange(false)} className={`mt-2 inline-flex items-center gap-1 font-bold ${brandLink} ${focusRing}`}>
                Browse all tools <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
          {hasQuery && allResults.length > MAX_ROWS && (
            <Link
              href={`/all-tools?q=${encodeURIComponent(query.trim())}`}
              onClick={() => onOpenChange(false)}
              className={`mt-1 flex items-center gap-1 rounded-xl px-3 py-2.5 text-[14px] font-bold ${brandLink} hover:bg-[#F5F4FF] dark:hover:bg-white/[.06] ${focusRing}`}
            >
              See all {allResults.length} results in All tools <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
