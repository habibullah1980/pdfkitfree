'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Search, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { getTotalToolCount } from '@/lib/platform-tools';
import { NAV_MENUS, menuForPath, type NavMenuId } from '@/lib/nav-menus';
import { MegaMenu } from './MegaMenu';
import { AccountMenu } from './AccountMenu';
import { SearchDialog } from './SearchDialog';
import { MobileDrawer } from './MobileDrawer';
import { SHARE_PATH, isShareActive } from './nav-active';
import { focusRing, navItem, navItemActive, navItemIdle } from './styles';

type OpenMenu = NavMenuId | 'account' | null;

const iconButton = `inline-flex h-11 w-11 flex-none items-center justify-center rounded-full ${navItemIdle} ${focusRing}`;
const themeButton = '!h-11 !w-11 !rounded-full !border-0 !bg-transparent';

export function Header({ aiEnabled = false }: { aiEnabled?: boolean }) {
  const pathname = usePathname() || '/';
  const { user, isAuthenticated, logout } = useAuth();
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentHref, setCurrentHref] = useState(pathname);
  const desktopRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const total = getTotalToolCount();
  // Opened by click or key: stays open when the mouse leaves. Opened by hover: closes again.
  const pinned = useRef(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelHover = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
  };
  useEffect(() => cancelHover, []);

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

  const showMenu = (menu: OpenMenu, pin: boolean) => {
    cancelHover();
    pinned.current = pin;
    setOpenMenu(menu);
  };
  const onMenuHover = (menu: NavMenuId) => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || openMenu === menu) return;
    cancelHover();
    hoverTimer.current = setTimeout(() => showMenu(menu, pinned.current && openMenu !== null), openMenu ? 60 : 140);
  };
  const onHeaderLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    cancelHover();
    if (openMenu && !pinned.current) hoverTimer.current = setTimeout(() => setOpenMenu(null), 250);
  };
  const onHeaderEnter = () => {
    if (openMenu) cancelHover();
  };

  const openSearch = useCallback((open: boolean) => {
    setSearchOpen(open);
    if (open) setOpenMenu(null);
  }, []);

  const activeMenu = menuForPath(pathname);
  const megaOpen = openMenu !== null && openMenu !== 'account';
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
      {megaOpen && <div aria-hidden="true" className="fixed inset-0 z-40 hidden bg-[#0F0E24]/35 lg:block" />}
      <header
        onPointerEnter={onHeaderEnter}
        onPointerLeave={onHeaderLeave}
        className={`sticky top-0 z-50 w-full border-b border-[#ECEBF8] dark:border-white/10 ${
          megaOpen ? 'bg-[#FFFFFF] dark:bg-[#0F0E24]' : 'bg-[#FFFFFF]/90 backdrop-blur-md dark:bg-[#0F0E24]/90'
        }`}
      >
        <div className="mx-auto flex h-[60px] max-w-[1440px] items-center px-4 sm:px-6 lg:h-[68px] lg:px-5 xl:px-8" data-header-row>
          <Link href="/" className={`flex flex-none items-center rounded-lg ${focusRing}`} aria-label="PDFKitFree home">
            <Logo size={36} />
          </Link>

          {/* Desktop (>= 1024 px) */}
          <div ref={desktopRef} className="hidden min-w-0 flex-1 items-center lg:flex">
            <nav aria-label="Main" className="ml-3 flex items-center xl:ml-6 xl:gap-0.5">
              {NAV_MENUS.map((menu) => (
                <MegaMenu
                  key={menu.id}
                  menu={menu}
                  open={openMenu === menu.id}
                  active={activeMenu === menu.id}
                  currentHref={currentHref}
                  toolCount={total}
                  // The first click after a hover keeps the menu open; the next one closes it.
                  onToggle={() => (openMenu === menu.id && pinned.current ? showMenu(null, false) : showMenu(menu.id, true))}
                  onOpen={() => showMenu(menu.id, true)}
                  onClose={() => showMenu(null, false)}
                  onHover={onMenuHover(menu.id)}
                />
              ))}
              <Link
                href={SHARE_PATH}
                aria-current={shareActive ? 'page' : undefined}
                className={`${navItem} ${focusRing} ${shareActive ? navItemActive : navItemIdle}`}
              >
                File sharing
              </Link>
              <Link
                href="/pricing"
                aria-current={pricingActive ? 'page' : undefined}
                className={`${navItem} ${focusRing} ${pricingActive ? navItemActive : navItemIdle}`}
              >
                Pricing
              </Link>
            </nav>

            <div className="ml-auto flex flex-none items-center gap-1 xl:gap-2">
              <button
                type="button"
                onClick={() => openSearch(true)}
                aria-label={`Search ${total} tools`}
                aria-keyshortcuts="Control+K Meta+K"
                className={`${iconButton} bg-[#F3F2FB] dark:bg-white/[.08]`}
              >
                <Search className="h-5 w-5" aria-hidden="true" />
              </button>
              <ThemeToggle className={themeButton} />

              {isAuthenticated && user ? (
                <AccountMenu user={user} open={openMenu === 'account'} onOpenChange={(open) => showMenu(open ? 'account' : null, open)} onLogout={() => void logout()} />
              ) : (
                <>
                  <Link
                    href="/login"
                    className={`${navItem} ${navItemIdle} ${focusRing}`}
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-[8px] border-[1.5px] border-[#4B3FE4] px-3 text-[15px] font-semibold text-[#4B3FE4] transition-colors hover:bg-[#4B3FE4] hover:text-[#FFFFFF] dark:border-[#A9A2FF] dark:text-[#A9A2FF] dark:hover:bg-[#A9A2FF] dark:hover:text-[#0F0E24] xl:px-4 xl:text-[16px] ${focusRing}`}
                  >
                    Sign up free
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Phone and tablet (< 1024 px) */}
          <div className="ml-auto flex items-center lg:hidden">
            <button type="button" onClick={() => openSearch(true)} aria-label="Search tools" className={iconButton}>
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>
            <ThemeToggle className={themeButton} />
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
