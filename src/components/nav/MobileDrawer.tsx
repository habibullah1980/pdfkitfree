'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, LogOut, Search } from 'lucide-react';
import { NAV_MENUS, type NavMenuId } from '@/lib/nav-menus';
import { getTotalToolCount } from '@/lib/platform-tools';
import { getAccountLinks, type AccountUser } from './AccountMenu';
import { SHARE_PATH } from './nav-active';
import { brandLink, focusRing, navItemIdle, textPrimary, textSecondary } from './styles';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
  pathname: string;
  user: AccountUser | null;
  onLogout: () => void;
  /** Element that gets focus back when the drawer closes (the menu button). */
  returnFocusRef: React.RefObject<HTMLButtonElement>;
}

const line = 'border-[#E6E5F2] dark:border-white/10';
const rowClass = `flex min-h-[56px] w-full items-center justify-between gap-3 border-b text-left text-[17px] font-semibold ${line} ${focusRing}`;
const headClass = `flex items-center gap-2 pb-1 pt-4 text-[15px] font-bold ${focusRing}`;

export function MobileDrawer({ open, onClose, onOpenSearch, pathname, user, onLogout, returnFocusRef }: MobileDrawerProps) {
  const [section, setSection] = useState<NavMenuId | null>(null);
  const scrollRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  // Body scroll lock, initial focus, focus return.
  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      setSection(null);
      const previous = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>('button, a[href]')?.focus());
      return () => {
        document.body.style.overflow = previous;
      };
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      returnFocusRef.current?.focus();
    }
  }, [open, returnFocusRef]);

  // Bring the heading of the section that just opened to the top.
  useEffect(() => {
    if (!section) return;
    const row = document.getElementById(`drawer-row-${section}`);
    if (row && scrollRef.current) scrollRef.current.scrollTop = row.offsetTop - 8;
  }, [section]);

  const total = getTotalToolCount();

  if (!open) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== 'Tab' || !panelRef.current) return;
    const focusables = Array.from(panelRef.current.querySelectorAll<HTMLElement>('button, a[href], input')).filter(
      (el) => el.offsetParent !== null
    );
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

  const linkProps = (href: string) => ({
    href,
    prefetch: false as const,
    onClick: onClose,
    'aria-current': pathname === href.split('?')[0] && !href.includes('?') ? ('page' as const) : undefined,
  });

  return (
    <div className="fixed inset-x-0 bottom-0 top-[60px] z-[60] lg:hidden">
      <div
        ref={panelRef}
        id="mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        onKeyDown={onKeyDown}
        className="absolute inset-0 flex flex-col bg-[#FFFFFF] dark:bg-[#0F0E24]"
      >
        <nav ref={scrollRef} aria-label="Mobile" className="pk-nav-panel relative flex-1 overflow-y-auto overflow-x-hidden px-5 pb-8 pt-3 sm:px-6">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSearch();
            }}
            className={`flex h-12 w-full items-center justify-between rounded-full bg-[#F3F2FB] px-4 text-[16px] dark:bg-white/[.08] ${textSecondary} ${focusRing}`}
          >
            Search {total} tools
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>

          {!user && (
            <div className="my-3 grid grid-cols-2 gap-2.5">
              <Link
                {...linkProps('/login')}
                className={`flex min-h-[44px] items-center justify-center rounded-[8px] border-[1.5px] border-[#4B3FE4] text-[16px] font-semibold text-[#4B3FE4] dark:border-[#A9A2FF] dark:text-[#A9A2FF] ${focusRing}`}
              >
                Log in
              </Link>
              <Link
                {...linkProps('/signup')}
                className={`flex min-h-[44px] items-center justify-center rounded-[8px] bg-[#4B3FE4] text-[16px] font-semibold text-[#FFFFFF] hover:bg-[#3326C4] dark:bg-[#A9A2FF] dark:text-[#0F0E24] dark:hover:bg-[#CFCBFF] ${focusRing}`}
              >
                Sign up free
              </Link>
            </div>
          )}

          {NAV_MENUS.map((menu) => {
            const expanded = section === menu.id;
            return (
              <div key={menu.id}>
                <button
                  type="button"
                  id={`drawer-row-${menu.id}`}
                  aria-expanded={expanded}
                  aria-controls={`drawer-section-${menu.id}`}
                  onClick={() => setSection(expanded ? null : menu.id)}
                  className={`${rowClass} ${expanded ? brandLink : textPrimary}`}
                >
                  {menu.label}
                  <ChevronDown className={`h-5 w-5 transition-transform duration-[120ms] ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                <div id={`drawer-section-${menu.id}`} hidden={!expanded} className={`border-b pb-4 ${line}`}>
                  {menu.columns.map(({ title, icon: Icon, hubHref, lists }) => {
                    const heading = (
                      <>
                        <Icon className="h-5 w-5 flex-none" strokeWidth={1.9} aria-hidden="true" />
                        {title}
                      </>
                    );
                    return (
                      <div key={title}>
                        {hubHref ? (
                          <Link {...linkProps(hubHref)} className={`${headClass} min-h-[44px] ${navItemIdle}`}>
                            {heading}
                          </Link>
                        ) : (
                          <p className={`${headClass} min-h-[44px] ${textPrimary}`}>{heading}</p>
                        )}
                        <ul className="columns-2 gap-3 md:columns-3">
                          {lists.flat().map((l) => (
                            <li key={l.href} className="break-inside-avoid">
                              <Link
                                {...linkProps(l.href)}
                                className={`flex min-h-[44px] items-center text-[15px] leading-tight aria-[current=page]:text-[#4B3FE4] dark:aria-[current=page]:text-[#A9A2FF] ${navItemIdle} ${focusRing}`}
                              >
                                {l.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {[
            { label: 'File sharing', href: SHARE_PATH },
            { label: 'Pricing', href: '/pricing' },
            { label: 'Blog', href: '/blog' },
          ].map((l) => (
            <Link key={l.href} {...linkProps(l.href)} className={`${rowClass} ${navItemIdle}`}>
              {l.label}
            </Link>
          ))}
          <Link {...linkProps('/all-tools')} className={`flex min-h-[56px] items-center gap-1.5 text-[16px] font-semibold ${brandLink} ${focusRing}`}>
            All {total} tools <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          {user && (
            <>
              <p className={`pt-3 text-[14px] font-semibold ${textSecondary}`}>Account</p>
              {getAccountLinks(user).map(({ label, href }) => (
                <Link key={href} {...linkProps(href)} className={`${rowClass} ${navItemIdle}`}>
                  {label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className={`flex min-h-[56px] w-full items-center gap-3 text-left text-[17px] font-semibold text-[#B93439] dark:text-[#FF9EA2] ${focusRing}`}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Log out
              </button>
            </>
          )}
        </nav>
      </div>
    </div>
  );
}
