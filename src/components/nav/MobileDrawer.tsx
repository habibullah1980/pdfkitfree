'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, LogOut, Search } from 'lucide-react';
import { ESIGN_MENU, TOOL_CATEGORIES_NAV } from '@/lib/nav-categories';
import { getCategoryCount, getPopularTools, getToolsByGroup, type NavCategoryId } from '@/lib/platform-tools';
import { getAccountLinks, type AccountUser } from './AccountMenu';
import { SHARE_PATH } from './nav-active';
import { brandLink, focusRing, hoverFill, textPrimary, textSecondary } from './styles';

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

const rowClass = `flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-semibold transition-colors ${hoverFill} ${focusRing}`;
const labelClass = `px-3 pb-1 pt-4 text-[13px] font-semibold ${textSecondary}`;

export function MobileDrawer({ open, onClose, onOpenSearch, pathname, user, onLogout, returnFocusRef }: MobileDrawerProps) {
  const [level2, setLevel2] = useState<NavCategoryId | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  // Body scroll lock, initial focus, focus return.
  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      setLevel2(null);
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

  // Move focus to the first control of the level that just opened.
  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>('[data-level-start]')?.focus());
  }, [level2, open]);

  if (!open) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      if (level2) setLevel2(null);
      else onClose();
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
    onClick: onClose,
    'aria-current': pathname === href.split('?')[0] && !href.includes('?') ? ('page' as const) : undefined,
  });

  const category = level2 ? TOOL_CATEGORIES_NAV.find((c) => c.id === level2) : null;

  return (
    <div className="fixed inset-x-0 bottom-0 top-[60px] z-[60] lg:hidden">
      <button
        type="button"
        aria-label="Close menu"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-[#0F0E24]/55"
      />
      <div
        ref={panelRef}
        id="mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        onKeyDown={onKeyDown}
        className="absolute inset-y-0 right-0 flex w-full flex-col bg-[#FFFFFF] dark:bg-[#17163A] md:w-[min(420px,100%)] md:border-l md:border-[#ECEBF8] md:dark:border-white/10"
      >
        <nav aria-label="Mobile" className="relative flex-1 overflow-y-auto overflow-x-hidden">
          {!category ? (
            <div className="px-3 pb-6 pt-3">
              <button
                type="button"
                data-level-start
                onClick={() => {
                  onClose();
                  onOpenSearch();
                }}
                className={`flex h-12 w-full items-center gap-3 rounded-xl border border-[#ECEBF8] bg-[#F5F4FF]/60 px-3 text-[15px] font-medium dark:border-white/10 dark:bg-white/[.05] ${textSecondary} ${focusRing}`}
              >
                <Search className="h-5 w-5" aria-hidden="true" />
                Search tools
              </button>

              <p className={labelClass}>Tools</p>
              <ul>
                {TOOL_CATEGORIES_NAV.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <li key={cat.id}>
                      <button type="button" onClick={() => setLevel2(cat.id)} className={`${rowClass} ${textPrimary}`}>
                        <span className={`flex h-[26px] w-[26px] flex-none items-center justify-center rounded-lg ${cat.chipClass}`} aria-hidden="true">
                          <Icon className="h-[15px] w-[15px]" strokeWidth={2.2} />
                        </span>
                        <span className="flex-1">{cat.label}</span>
                        <span className={`text-[13px] font-medium ${textSecondary}`}>{getCategoryCount(cat.id)}</span>
                        <ChevronRight className={`h-5 w-5 ${textSecondary}`} aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
                <li>
                  <Link {...linkProps('/all-tools')} className={`${rowClass} ${brandLink}`}>
                    <span className="flex-1">All tools</span>
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </Link>
                </li>
              </ul>

              <p className={labelClass}>eSign</p>
              <ul>
                {ESIGN_MENU.map((item) => (
                  <li key={item.href}>
                    <Link {...linkProps(item.href)} className={`${rowClass} ${textPrimary}`}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="my-3 h-px bg-[#ECEBF8] dark:bg-white/10" aria-hidden="true" />
              <ul>
                <li>
                  <Link {...linkProps(SHARE_PATH)} className={`${rowClass} ${textPrimary}`}>
                    File sharing
                  </Link>
                </li>
                <li>
                  <Link {...linkProps('/pricing')} className={`${rowClass} ${textPrimary}`}>
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link {...linkProps('/blog')} className={`${rowClass} ${textPrimary}`}>
                    Blog
                  </Link>
                </li>
              </ul>

              {user && (
                <>
                  <p className={labelClass}>Account</p>
                  <ul>
                    {getAccountLinks(user).map(({ label, href }) => (
                      <li key={href}>
                        <Link {...linkProps(href)} className={`${rowClass} ${textPrimary}`}>
                          {label}
                        </Link>
                      </li>
                    ))}
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onLogout();
                        }}
                        className={`${rowClass} text-[#B93439] dark:text-[#FF9EA2]`}
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        Log out
                      </button>
                    </li>
                  </ul>
                </>
              )}
            </div>
          ) : (
            <div className="pk-drawer-level px-3 pb-6 pt-2">
              <button
                type="button"
                data-level-start
                onClick={() => setLevel2(null)}
                className={`flex min-h-[44px] items-center gap-1 rounded-xl px-2 text-[15px] font-semibold ${brandLink} ${focusRing}`}
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                Back
              </button>
              <p className={`px-3 pt-2 text-[18px] font-bold ${textPrimary}`}>{category.label}</p>
              <p className={`px-3 pt-1 text-[14px] ${textSecondary}`}>{category.blurb}</p>

              {category.id === 'pdf' ? (
                <>
                  <p className={labelClass}>Popular</p>
                  <ul>
                    {getPopularTools('pdf', 8).map((tool) => (
                      <li key={tool.id}>
                        <Link {...linkProps(tool.href)} className={`${rowClass} ${textPrimary}`}>
                          {tool.navLabel}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link {...linkProps('/tools')} className={`${rowClass} mt-1 ${brandLink}`}>
                    <span className="flex-1">All {getCategoryCount('pdf')} PDF tools</span>
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </Link>
                </>
              ) : (
                <>
                  {getToolsByGroup(category.id).map(({ group, tools }) => (
                    <div key={group}>
                      {getToolsByGroup(category.id).length > 1 && <p className={labelClass}>{group}</p>}
                      <ul className={getToolsByGroup(category.id).length > 1 ? '' : 'pt-3'}>
                        {tools.map((tool) => (
                          <li key={tool.id}>
                            <Link {...linkProps(tool.href)} className={`${rowClass} ${textPrimary}`}>
                              {tool.navLabel}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  {category.hubHref && (
                    <Link {...linkProps(category.hubHref)} className={`${rowClass} mt-1 ${brandLink}`}>
                      <span className="flex-1">Open {category.label.toLowerCase()} page</span>
                      <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </Link>
                  )}
                </>
              )}
            </div>
          )}
        </nav>

        {!user && (
          <div className="grid grid-cols-2 gap-2 border-t border-[#ECEBF8] p-3 dark:border-white/10">
            <Link
              href="/login"
              onClick={onClose}
              className={`flex min-h-[48px] items-center justify-center rounded-xl border-[1.5px] border-[#D9D7F2] text-[15px] font-bold dark:border-white/20 ${textPrimary} ${focusRing}`}
            >
              Log in
            </Link>
            <Link
              href="/signup"
              onClick={onClose}
              className={`flex min-h-[48px] items-center justify-center rounded-xl bg-[#4B3FE4] text-[15px] font-bold text-[#FFFFFF] hover:bg-[#3326C4] ${focusRing}`}
            >
              Sign up free
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
