'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { ESIGN_MENU } from '@/lib/nav-categories';
import { activeFill, focusRing, hoverFill, navItem, panelMotion, panelSurface, textPrimary, textSecondary } from './styles';

interface EsignMenuProps {
  open: boolean;
  active: boolean;
  currentHref: string;
  onOpenChange: (open: boolean) => void;
}

const PANEL_ID = 'esign-panel';

export function EsignMenu({ open, active, currentHref, onOpenChange }: EsignMenuProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onOpenChange(false);
      buttonRef.current?.focus();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const links = Array.from(panelRef.current?.querySelectorAll<HTMLAnchorElement>('a') ?? []);
      if (links.length === 0) return;
      e.preventDefault();
      const index = links.indexOf(document.activeElement as HTMLAnchorElement);
      const next = (index + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
      links[next]?.focus();
    }
  };

  const onBlur = (e: React.FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (next && !panelRef.current?.contains(next) && next !== buttonRef.current) onOpenChange(false);
  };

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={PANEL_ID}
        onClick={() => onOpenChange(!open)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            onOpenChange(true);
            requestAnimationFrame(() => panelRef.current?.querySelector<HTMLAnchorElement>('a')?.focus());
          }
        }}
        className={`${navItem} ${focusRing} ${active || open ? activeFill : `${textPrimary} ${hoverFill}`}`}
      >
        eSign
        <ChevronDown className={`h-4 w-4 transition-transform duration-[120ms] ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {open && (
        <div
          ref={panelRef}
          id={PANEL_ID}
          onKeyDown={onKeyDown}
          onBlur={onBlur}
          className={`absolute left-0 top-full z-50 mt-2 w-[340px] rounded-[18px] p-2 ${panelSurface} ${panelMotion}`}
        >
          <ul className="flex flex-col gap-0.5">
            {ESIGN_MENU.map((item) => {
              const current = currentHref === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => onOpenChange(false)}
                    aria-current={current ? 'page' : undefined}
                    className={`block rounded-xl px-3 py-2.5 transition-colors duration-[120ms] ${focusRing} ${current ? activeFill : hoverFill}`}
                  >
                    <span className={`block text-[15px] font-bold ${current ? '' : textPrimary}`}>{item.label}</span>
                    <span className={`mt-0.5 block text-[13px] font-medium ${textSecondary}`}>{item.description}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
