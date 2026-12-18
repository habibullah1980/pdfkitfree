'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, LayoutGrid, Search, X } from 'lucide-react';
import { CATEGORY_HUBS } from '@/lib/category-hubs';
import { getAllPlatformTools, getToolsForCategory, searchPlatformTools } from '@/lib/platform-tools';

interface AllToolsMegaMenuProps {
  onNavigate?: () => void;
}

export function AllToolsMegaMenu({ onNavigate }: AllToolsMegaMenuProps) {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const modalInputRef = useRef<HTMLInputElement | null>(null);
  const searchTriggerRef = useRef<HTMLButtonElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const totalTools = getAllPlatformTools().length;

  const filteredTools = useMemo(() => searchPlatformTools(query).slice(0, 18), [query]);

  const closeModal = () => {
    setSearchOpen(false);
    setTimeout(() => searchTriggerRef.current?.focus(), 0);
  };

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        const target = e.target as HTMLElement | null;
        const isTyping =
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable);
        if (isTyping && !searchOpen) return;
        e.preventDefault();
        setOpen(false);
        if (searchOpen) {
          closeModal();
        } else {
          setSearchOpen(true);
        }
      }
      if (e.key === 'Escape') {
        setOpen(false);
        if (searchOpen) {
          closeModal();
        }
      }
      if (e.key === 'Tab' && searchOpen && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled])'
        );
        if (focusable.length > 0) {
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [searchOpen]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 0);
  }, [open]);

  useEffect(() => {
    if (searchOpen) setTimeout(() => modalInputRef.current?.focus(), 0);
  }, [searchOpen]);

  const closeAll = () => {
    setOpen(false);
    setSearchOpen(false);
    setQuery('');
    onNavigate?.();
  };

  return (
    <>
      <div
        ref={containerRef}
        onBlur={(e) => {
          if (open && !containerRef.current?.contains(e.relatedTarget as Node | null)) {
            setOpen(false);
          }
        }}
        className="relative flex items-center gap-1"
      >
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="all-tools-mega-menu"
          className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-2 text-[15px] font-semibold transition-colors ${
            open ? 'bg-brand-50 text-brand-600' : 'text-[#3D3B63] hover:text-brand-600'
          }`}
        >
          <LayoutGrid className="h-4 w-4" aria-hidden="true" />
          All Tools
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>

        <button
          ref={searchTriggerRef}
          type="button"
          onClick={() => {
            setOpen(false);
            setSearchOpen(true);
          }}
          aria-label="Search all tools (Ctrl+K)"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#ECEBF8] bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#3D3B63] transition hover:border-brand-600 hover:text-brand-600"
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden 2xl:inline">Search</span>
          <kbd className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-500 shadow-sm">
            Ctrl K
          </kbd>
        </button>

        {open && (
          <div
            id="all-tools-mega-menu"
            className="absolute left-1/2 top-full z-50 mt-2 w-[920px] max-w-[92vw] -translate-x-1/2 rounded-3xl border border-[#ECEBF8] bg-white p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2">
              <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Filter ${totalTools} browser-side tools (JSON, hash, markdown, OCR, video...)`}
                aria-label="Filter tools"
                className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-slate-400"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear filter"
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {query.trim() ? (
              <div className="grid max-h-[380px] grid-cols-3 gap-2 overflow-y-auto pr-1">
                {filteredTools.length > 0 ? (
                  filteredTools.map((tool) => (
                    <Link
                      key={tool.id}
                      href={tool.href}
                      onClick={closeAll}
                      className="rounded-2xl border border-transparent p-3 transition hover:border-brand-100 hover:bg-brand-50"
                    >
                      <div className="text-sm font-bold text-ink">{tool.title}</div>
                      <div className="mt-0.5 line-clamp-1 text-xs text-ink-muted">{tool.shortDescription}</div>
                    </Link>
                  ))
                ) : (
                  <p className="col-span-3 py-6 text-center text-sm text-ink-muted">
                    No matching tools found for &ldquo;{query}&rdquo;.
                  </p>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-4">
                {CATEGORY_HUBS.filter((hub) => getToolsForCategory(hub.id).length > 0).map((hub) => {
                  const topTools = getToolsForCategory(hub.id).slice(0, 4);
                  return (
                    <div key={hub.id} className="min-w-0">
                      <Link
                        href={`/${hub.slug}`}
                        onClick={closeAll}
                        className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-brand-600 hover:underline"
                      >
                        {hub.shortName}
                      </Link>
                      <ul className="space-y-1">
                        {topTools.map((tool) => (
                          <li key={tool.id}>
                            <Link
                              href={tool.href}
                              onClick={closeAll}
                              className="block truncate rounded-lg px-1.5 py-1 text-xs font-medium text-[#3D3B63] transition hover:bg-brand-50 hover:text-brand-600"
                            >
                              {tool.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search all tools"
          className="fixed inset-0 z-[100] flex items-start justify-center bg-slate-900/50 p-4 pt-20 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            ref={modalRef}
            className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Search className="h-5 w-5 text-brand-600" aria-hidden="true" />
              <input
                ref={modalInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search all ${totalTools} tools...`}
                aria-label={`Search all ${totalTools} tools`}
                className="w-full bg-transparent text-base text-ink outline-none placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close search"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-3 max-h-[380px] space-y-1 overflow-y-auto">
              {filteredTools.map((tool) => (
                <Link
                  key={tool.id}
                  href={tool.href}
                  onClick={closeAll}
                  className="flex items-center justify-between rounded-2xl px-3 py-2.5 transition hover:bg-brand-50"
                >
                  <div>
                    <div className="text-sm font-bold text-ink">{tool.title}</div>
                    <div className="text-xs text-ink-muted">{tool.shortDescription}</div>
                  </div>
                  <span className="ml-3 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-slate-600">
                    {tool.category}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
