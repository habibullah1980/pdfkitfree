'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { TOOL_CATEGORIES_NAV } from '@/lib/nav-categories';
import { getCategoryCount, getPopularTools, getTotalToolCount, type NavCategoryId } from '@/lib/platform-tools';
import { activeFill, brandLink, focusRing, hoverFill, navItem, panelMotion, panelSurface, textPrimary, textSecondary } from './styles';

interface ToolsMenuProps {
  open: boolean;
  active: boolean;
  pathname: string;
  defaultCategory: NavCategoryId;
  onOpenChange: (open: boolean) => void;
}

const PANEL_ID = 'tools-panel';
const PANE_ID = 'tools-pane';

export function ToolsMenu({ open, active, pathname, defaultCategory, onOpenChange }: ToolsMenuProps) {
  const [selected, setSelected] = useState<NavCategoryId>(defaultCategory);
  const [shift, setShift] = useState(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const total = getTotalToolCount();

  // Each time the panel opens, start on the current page's category.
  useEffect(() => {
    if (open) setSelected(defaultCategory);
  }, [open, defaultCategory]);

  // Keep the panel 16 px inside the viewport (spec section 8, 1024-1279 px).
  useLayoutEffect(() => {
    if (!open || !panelRef.current) return;
    setShift(0);
    const rect = panelRef.current.getBoundingClientRect();
    const overflow = rect.right - (document.documentElement.clientWidth - 16);
    if (overflow > 0) setShift(-Math.ceil(overflow));
  }, [open]);

  useEffect(() => () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
  }, []);

  const close = (returnFocus: boolean) => {
    onOpenChange(false);
    if (returnFocus) buttonRef.current?.focus();
  };

  const openAndFocus = () => {
    onOpenChange(true);
    requestAnimationFrame(() => tabRefs.current[defaultCategory]?.focus());
  };

  const onButtonKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') && !open) {
      e.preventDefault();
      openAndFocus();
    }
  };

  const onRailKeyDown = (e: React.KeyboardEvent, index: number) => {
    const ids = TOOL_CATEGORIES_NAV.map((c) => c.id);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = (index + (e.key === 'ArrowDown' ? 1 : -1) + ids.length) % ids.length;
      setSelected(ids[next]);
      tabRefs.current[ids[next]]?.focus();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      panelRef.current?.querySelector<HTMLAnchorElement>(`#${PANE_ID} a`)?.focus();
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      const id = e.key === 'Home' ? ids[0] : ids[ids.length - 1];
      setSelected(id);
      tabRefs.current[id]?.focus();
    }
  };

  const onPanelKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close(true);
    } else if (e.key === 'ArrowLeft' && (e.target as HTMLElement).closest(`#${PANE_ID}`)) {
      e.preventDefault();
      tabRefs.current[selected]?.focus();
    }
  };

  // Tabbing past the last link (or anywhere out of the panel) closes it.
  const onPanelBlur = (e: React.FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (next && !panelRef.current?.contains(next) && next !== buttonRef.current) onOpenChange(false);
  };

  const hoverSelect = (id: NavCategoryId) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setSelected(id), 80);
  };

  const category = TOOL_CATEGORIES_NAV.find((c) => c.id === selected) ?? TOOL_CATEGORIES_NAV[0];
  const popular = getPopularTools(category.id, 8);
  const count = getCategoryCount(category.id);

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={PANEL_ID}
        onClick={() => onOpenChange(!open)}
        onKeyDown={onButtonKeyDown}
        className={`${navItem} ${focusRing} ${active || open ? activeFill : `${textPrimary} ${hoverFill}`}`}
      >
        Tools
        <ChevronDown className={`h-4 w-4 transition-transform duration-[120ms] ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {open && (
        <div
          ref={panelRef}
          id={PANEL_ID}
          onKeyDown={onPanelKeyDown}
          onBlur={onPanelBlur}
          style={{ width: 'min(760px, calc(100vw - 2rem))', transform: shift ? `translateX(${shift}px)` : undefined }}
          className={`absolute left-0 top-full z-50 mt-2 grid grid-cols-[236px_minmax(0,1fr)] overflow-hidden rounded-[18px] ${panelSurface} ${panelMotion}`}
        >
          {/* Rail */}
          <div className="flex flex-col border-r border-[#ECEBF8] p-2.5 dark:border-white/10">
            <div role="tablist" aria-orientation="vertical" aria-label="Tool categories" className="flex flex-col gap-0.5">
              {TOOL_CATEGORIES_NAV.map((cat, index) => {
                const isSelected = cat.id === category.id;
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    ref={(el) => {
                      tabRefs.current[cat.id] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`tools-tab-${cat.id}`}
                    aria-selected={isSelected}
                    aria-controls={PANE_ID}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setSelected(cat.id)}
                    onMouseEnter={() => hoverSelect(cat.id)}
                    onMouseLeave={() => hoverTimer.current && clearTimeout(hoverTimer.current)}
                    onFocus={() => setSelected(cat.id)}
                    onKeyDown={(e) => onRailKeyDown(e, index)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-[120ms] ${focusRing} ${
                      isSelected ? activeFill : `${textPrimary} ${hoverFill}`
                    }`}
                  >
                    <span className={`flex h-[26px] w-[26px] flex-none items-center justify-center rounded-lg ${cat.chipClass}`} aria-hidden="true">
                      <Icon className="h-[15px] w-[15px]" strokeWidth={2.2} />
                    </span>
                    <span className="flex-1 text-[15px] font-semibold">{cat.label}</span>
                    <span className={`text-[13px] font-medium ${textSecondary}`}>{getCategoryCount(cat.id)}</span>
                  </button>
                );
              })}
            </div>
            <div className="my-2 h-px bg-[#ECEBF8] dark:bg-white/10" aria-hidden="true" />
            <Link
              href="/all-tools"
              onClick={() => onOpenChange(false)}
              aria-current={pathname === '/all-tools' ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-[14px] font-bold ${brandLink} ${hoverFill} ${focusRing}`}
            >
              All {total} tools <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Pane */}
          <div id={PANE_ID} role="tabpanel" aria-labelledby={`tools-tab-${category.id}`} className="flex flex-col px-[18px] py-4">
            <p className={`text-[16px] font-bold ${textPrimary}`}>{category.label}</p>
            <p className={`mt-1 text-[14px] font-medium ${textSecondary}`}>{category.blurb}</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-2 gap-y-0.5">
              {popular.map((tool) => {
                const current = pathname === tool.href;
                return (
                  <li key={tool.id}>
                    <Link
                      href={tool.href}
                      onClick={() => onOpenChange(false)}
                      aria-current={current ? 'page' : undefined}
                      className={`block rounded-[10px] px-2.5 py-2 text-[14px] font-semibold transition-colors duration-[120ms] ${focusRing} ${
                        current ? activeFill : `${textPrimary} ${hoverFill}`
                      }`}
                    >
                      {tool.navLabel}
                    </Link>
                  </li>
                );
              })}
            </ul>
            {category.hubHref && (
              <Link
                href={category.hubHref}
                onClick={() => onOpenChange(false)}
                aria-current={pathname === category.hubHref ? 'page' : undefined}
                className={`mt-auto inline-flex items-center gap-1.5 self-start rounded-[10px] px-2.5 py-2 pt-3 text-[14px] font-bold ${brandLink} ${hoverFill} ${focusRing}`}
              >
                Browse all {count} {category.id === 'pdf' ? 'PDF' : category.label.toLowerCase()} tools
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
