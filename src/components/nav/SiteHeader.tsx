'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Search, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { getTotalToolCount } from '@/lib/platform-tools';
import { ToolsMenu } from './ToolsMenu';
import { EsignMenu } from './EsignMenu';
import { AccountMenu } from './AccountMenu';
import { SearchDialog } from './SearchDialog';
import { MobileDrawer } from './MobileDrawer';
import { SHARE_PATH, categoryForPath, isEsignActive, isShareActive, isToolsActive } from './nav-active';
import { activeFill, focusRing, hoverFill, navItem, textPrimary, textSecondary } from './styles';

type OpenMenu = 'tools' | 'esign' | 'account' | null;

const iconButton = `inline-flex h-10 w-10 flex-none items-center justify-center rounded-xl border border-[#ECEBF8] dark:border-white/10 ${textPrimary} ${hoverFill} ${focusRing}`;

export function Header({ aiEnabled = false }: { aiEnabled?: boolean }) {
  const pathname = usePathname() || '/';
  const { user, isAuthenticated, logout } = useAuth();
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentHref, setCurrentHref] = useState(pathname);
  const [shortcut, setShortcut] = useState('Ctrl K');
  const desktopRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const total = getTotalToolCount();

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setShortcut('âŒ˜ K');
  }, []);

  // A route change closes every menu.
  useEffect(() => {
    setOpenMenu(null);
    setDrawerOpen(false);
    setCurrentHref(window.location.pathname + window.location.search);
  }, [pathname]);

  // Outside click and Escape close the open desktop menu.
  useEffect(() => {
    if (!openMenu) return;
    const onPointer = (e: MouseEvent) => {
      if (desktopRef.current && !desktopRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [openMenu]);

  const setMenu = (menu: Exclude<OpenMenu, null>) => (open: boolean) => setOpenMenu(open ? menu : null);

  const openSearch = useCallback((open: boolean) => {
    setSearchOpen(open);
    if (open) setOpenMenu(null);
  }, []);

  const toolsActive = isToolsActive(pathname);
  const esignActive = isEsignActive(pathname);
  const shareActive = isShareActive(pathname);
  const pricingActive = pathname === '/pricing';

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[80] rounded-xl bg-[#4B3FE4] px-4 py-2.5 font-bold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-50 w-full border-b border-[#ECEBF8] bg-[#FFFFFF]/90 backdrop-blur-md dark:border-white/10 dark:bg-[#0F0E24]/90">
        <div className="mx-auto flex h-[60px] max-w-7xl items-center px-4 sm:px-6 lg:h-[68px] lg:px-8" data-header-row>
          <Link href="/" className={`flex flex-none items-center rounded-lg ${focusRing}`} aria-label="PDFKitFree home">
            <Logo size={36} />
          </Link>

          {/* Desktop (>= 1024 px) */}
          <div ref={desktopRef} className="hidden min-w-0 flex-1 items-center lg:flex">
            <nav aria-label="Main" className="ml-4 flex items-center gap-0.5">
              <ToolsMenu
                open={openMenu === 'tools'}
                active={toolsActive}
                pathname={pathname}
                defaultCategory={categoryForPath(pathname) ?? 'pdf'}
                onOpenChange={setMenu('tools')}
              />
              <EsignMenu
                open={openMenu === 'esign'}
                active={esignActive}
                currentHref={currentHref}
                onOpenChange={setMenu('esign')}
              />
              <Link
                href={SHARE_PATH}
                aria-current={shareActive ? 'page' : undefined}
                className={`${navItem} ${focusRing} ${shareActive ? activeFill : `${textPrimary} ${hoverFill}`}`}
              >
                File sharing
              </Link>
              <Link
                href="/pricing"
                aria-current={pricingActive ? 'page' : undefined}
                className={`${navItem} ${focusRing} ${pricingActive ? activeFill : `${textPrimary} ${hoverFill}`}`}
              >
                Pricing
              </Link>
            </nav>

            <div className="ml-auto flex flex-none items-center gap-2">
              <button
                type="button"
                onClick={() => openSearch(true)}
                aria-keyshortcuts="Control+K Meta+K"
                className={`hidden h-10 min-w-[220px] items-center gap-2 rounded-xl border border-[#ECEBF8] bg-[#F5F4FF]/60 px-3 text-[14px] font-medium dark:border-white/10 dark:bg-white/[.05] xl:inline-flex ${textSecondary} ${focusRing}`}
              >
                <Search className="h-4 w-4 flex-none" aria-hidden="true" />
                <span className="flex-1 whitespace-nowrap text-left">Search {total} tools</span>
                <kbd className="rounded-md border border-[#ECEBF8] bg-[#FFFFFF] px-1.5 py-0.5 font-sans text-[13px] font-semibold dark:border-white/10 dark:bg-white/[.06]">
                  {shortcut}
                </kbd>
              </button>
              <button type="button" onClick={() => openSearch(true)} aria-label="Search tools" className={`${iconButton} xl:hidden`}>
                <Search className="h-5 w-5" aria-hidden="true" />
              </button>

              <ThemeToggle className="!h-10 !w-10 !rounded-xl !border !border-[#ECEBF8] dark:!border-white/10" />

              {isAuthenticated && user ? (
                <AccountMenu user={user} open={openMenu === 'account'} onOpenChange={setMenu('account')} onLogout={() => void logout()} />
              ) : (
                <>
                  <Link
                    href="/login"
                    className={`inline-flex min-h-[40px] items-center whitespace-nowrap rounded-xl px-3 text-[14px] font-bold ${textPrimary} ${hoverFill} ${focusRing}`}
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    className={`inline-flex min-h-[40px] items-center whitespace-nowrap rounded-xl bg-[#4B3FE4] px-4 py-2.5 text-[14px] font-bold text-[#FFFFFF] transition-colors hover:bg-[#3326C4] ${focusRing}`}
                  >
                    Sign up free
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Phone and tablet (< 1024 px) */}
          <div className="ml-auto flex items-center gap-1.5 lg:hidden">
            <button type="button" onClick={() => openSearch(true)} aria-label="Search tools" className={iconButton}>
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>
            <ThemeToggle className="!h-10 !w-10 !rounded-xl !border !border-[#ECEBF8] dark:!border-white/10" />
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setDrawerOpen((o) => !o)}
              aria-expanded={drawerOpen}
              aria-controls="mobile-drawer"
              aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
              className={iconButton}
            >
              {drawerOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onOpenSearch={() => openSearch(true)}
        pathname={pathname}
        user={isAuthenticated && user ? user : null}
        onLogout={() => void logout()}
        returnFocusRef={menuButtonRef}
      />
      <SearchDialog open={searchOpen} onOpenChange={openSearch} aiEnabled={aiEnabled} />
    </>
  );
}
