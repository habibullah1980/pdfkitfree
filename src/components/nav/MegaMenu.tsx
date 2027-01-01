'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type { NavMenu } from '@/lib/nav-menus';
import { brandLink, focusRing, navItem, navItemActive, navItemIdle, textPrimary } from './styles';

interface MegaMenuProps {
  menu: NavMenu;
  open: boolean;
  /** The current page belongs to this menu. */
  active: boolean;
  /** Path plus query string of the current page. */
  currentHref: string;
  toolCount: number;
  onToggle: () => void;
  onOpen: () => void;
  onClose: () => void;
  onHover: (e: React.PointerEvent) => void;
}

/**
 * One header menu: a button and a panel as wide as the page. The panel is always
 * in the HTML (hidden until opened), so every page links to every tool.
 */
export function MegaMenu({ menu, open, active, currentHref, toolCount, onToggle, onOpen, onClose, onHover }: MegaMenuProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = `nav-panel-${menu.id}`;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      e.stopPropagation();
      onClose();
      buttonRef.current?.focus();
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const onButton = e.target === buttonRef.current;
    if (onButton && e.key === 'ArrowUp') return;
    e.preventDefault();
    if (!open) onOpen();
    // The panel is shown on the next frame when it was closed.
    const from = e.target as HTMLElement;
    const step = e.key === 'ArrowDown' ? 1 : -1;
    requestAnimationFrame(() => {
      const links = Array.from(wrapRef.current?.querySelectorAll<HTMLAnchorElement>(`#${panelId} a`) ?? []);
      const next = onButton ? 0 : (links.indexOf(from as HTMLAnchorElement) + step + links.length) % links.length;
      links[next]?.focus();
    });
  };

  const onBlur = (e: React.FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (open && next && !wrapRef.current?.contains(next)) onClose();
  };

  const linkProps = (href: string) => ({
    href,
    prefetch: false as const,
    onClick: onClose,
    'aria-current': currentHref === href ? ('page' as const) : undefined,
  });

  return (
    <div ref={wrapRef} onKeyDown={onKeyDown} onBlur={onBlur}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        onPointerEnter={onHover}
        className={`${navItem} ${focusRing} ${active || open ? navItemActive : navItemIdle}`}
      >
        {menu.label}
        <ChevronDown className={`h-4 w-4 transition-transform duration-[120ms] ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="pk-mega pk-nav-panel absolute inset-x-0 top-full border-b border-[#E6E5F2] bg-[#FFFFFF] shadow-[0_24px_40px_-20px_rgba(15,14,36,.35)] dark:border-white/10 dark:bg-[#0F0E24]"
      >
        <div className="mx-auto max-h-[calc(100dvh-69px)] max-w-[1440px] overflow-y-auto px-5 xl:px-8">
          <div className="pk-mega-cols" style={{ gridTemplateColumns: menu.tracks }}>
            {menu.columns.map(({ title, icon: Icon, hubHref, lists }) => {
              const heading = (
                <>
                  <Icon className="h-5 w-5 flex-none" strokeWidth={1.9} aria-hidden="true" />
                  {title}
                </>
              );
              return (
                <div key={title} className={`pk-mega-col ${textPrimary}`}>
                  {hubHref ? (
                    <Link {...linkProps(hubHref)} className="pk-mega-head">
                      {heading}
                    </Link>
                  ) : (
                    <p className="pk-mega-head">{heading}</p>
                  )}
                  <div className="pk-mega-body" style={{ gridTemplateColumns: `repeat(${lists.length}, minmax(0, 1fr))` }}>
                    {lists.map((links) => (
                      <ul key={links[0].href}>
                        {links.map((l) => (
                          <li key={l.href}>
                            <Link {...linkProps(l.href)}>{l.label}</Link>
                          </li>
                        ))}
                      </ul>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="border-t border-[#E6E5F2] px-3 py-1.5 dark:border-white/10 xl:px-5">
            <Link
              {...linkProps('/all-tools')}
              className={`inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold ${brandLink} ${focusRing}`}
            >
              All {toolCount} tools <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
