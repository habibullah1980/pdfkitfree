'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { AllToolsMegaMenu } from '@/components/AllToolsMegaMenu';
import { NAV_ITEMS, isMenu, type NavMenu } from '@/lib/nav-menus';
import { CATEGORY_HUBS } from '@/lib/category-hubs';
import { getAllPlatformTools, searchPlatformTools } from '@/lib/platform-tools';
import { 
  Menu, 
  X, 
  ShieldAlert,
  LogOut, 
  FileSignature, 
  CheckCircle2, 
  ChevronDown,
  CreditCard,
  Sparkles,
  Settings
} from 'lucide-react';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileSearch, setMobileSearch] = useState('');
  const navRef = useRef<HTMLElement | null>(null);
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpenMenu(null);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  const isPathActive = (prefixes: string[]) => prefixes.some((p) => pathname === p || pathname.startsWith(p + '/'));

  const renderMenu = (menu: NavMenu) => {
    const open = openMenu === menu.id;
    const active = isPathActive(menu.activePrefixes);
    const panelId = `nav-menu-${menu.id}`;
    const multi = menu.groups.length > 1;
    return (
      <div key={menu.id} className="relative">
        <button
          type="button"
          onClick={() => setOpenMenu(open ? null : menu.id)}
          aria-expanded={open}
          aria-controls={panelId}
          className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-2 text-[15px] font-semibold transition-colors ${
            active || open ? 'bg-brand-50 text-brand-600' : 'text-[#3D3B63] hover:text-brand-600'
          }`}
        >
          {menu.label}
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        {open && (
          <div
            id={panelId}
            style={{ width: menu.width }}
            className={`absolute top-full z-50 mt-2 rounded-3xl border border-[#ECEBF8] bg-white p-3 shadow-xl ${
              menu.align === 'start' ? 'left-0' : 'left-1/2 -translate-x-1/2'
            }`}
          >
            <div className={multi ? 'grid grid-cols-4 gap-2' : ''}>
              {menu.groups.map((g) => (
                <div key={g.title || 'items'}>
                  {g.title && <p className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-wider text-ink-muted">{g.title}</p>}
                  <ul className={!multi && menu.groups[0].items.length > 5 ? 'grid grid-cols-2 gap-1' : 'space-y-0.5'}>
                    {g.items.map(({ href, label, description, icon: Icon }) => (
                      <li key={href}>
                        <Link
                          href={href}
                          onClick={() => setOpenMenu(null)}
                          className={`flex gap-3 rounded-2xl transition hover:bg-brand-50 ${description ? 'items-start p-3' : 'items-center px-3 py-2'}`}
                        >
                          <span className={`flex flex-none items-center justify-center rounded-xl bg-brand-50 text-brand-600 ${description ? 'h-9 w-9' : 'h-7 w-7'}`}>
                            <Icon className={description ? 'h-[18px] w-[18px]' : 'h-4 w-4'} aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-bold text-ink">{label}</span>
                            {description && <span className="mt-0.5 block text-xs leading-snug text-ink-muted">{description}</span>}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {menu.footer && (
              <Link
                href={menu.footer.href}
                onClick={() => setOpenMenu(null)}
                className="mt-2 flex items-center justify-center rounded-2xl bg-brand-50 px-4 py-2.5 text-sm font-bold text-brand-600 transition hover:bg-brand-100"
              >
                {menu.footer.label} &rarr;
              </Link>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#F0EFF8] bg-white/90 backdrop-blur-md pk-header">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center rounded-lg" aria-label="PDFKitFree home">
          <Logo size={38} />
        </Link>

        {/* Desktop Navigation */}
        <nav ref={navRef} className="hidden items-center gap-1 xl:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item) =>
            isMenu(item) ? (
              renderMenu(item)
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className={`relative whitespace-nowrap rounded-full px-3.5 py-2 text-[15px] font-semibold transition-colors ${
                  isPathActive([item.href]) ? 'bg-brand-50 text-brand-600' : 'text-[#3D3B63] hover:text-brand-600'
                }`}
              >
                {item.label}
              </Link>
            )
          )}
          <AllToolsMegaMenu />
        </nav>

        {/* Desktop Auth & CTA */}
        <div className="hidden items-center gap-3 xl:flex">
          <ThemeToggle />

          {isAuthenticated && user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#4B3FE4] text-white text-xs font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="max-w-[120px] truncate">{user.name.split(' ')[0]}</span>
                <span className="rounded-full bg-[#CFCBFF]/40 text-[#221A7A] px-1.5 py-0.2 text-[9px] font-black uppercase">
                  {user.subscription?.planId || 'Free'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    <div className="mt-1 flex items-center justify-between text-[10px]">
                      <span className="font-bold uppercase text-[#4B3FE4] bg-[#4B3FE4]/10 px-2 py-0.5 rounded-full">
                        {user.subscription?.planId || 'Free'} Plan
                      </span>
                      {user.emailVerified ? (
                        <span className="text-teal-700 font-semibold flex items-center gap-0.5">
                          <CheckCircle2 className="h-3 w-3" /> Verified
                        </span>
                      ) : (
                        <Link
                          href="/verify-email"
                          onClick={() => setUserDropdownOpen(false)}
                          className="text-amber-600 hover:underline font-semibold"
                        >
                          Verify Email &rarr;
                        </Link>
                      )}
                    </div>
                  </div>

                  {user.role === 'superadmin' && (
                    <Link
                      href="/admin"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#4B3FE4] bg-[#4B3FE4]/10 hover:bg-[#4B3FE4]/20 transition mb-1"
                    >
                      <ShieldAlert className="h-3.5 w-3.5 text-[#4B3FE4]" />
                      <span>Super Admin Portal</span>
                    </Link>
                  )}

                  <Link
                    href="/ai"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#4B3FE4] hover:bg-[#4B3FE4]/10 transition"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#4B3FE4]" />
                    <span>AI Document Assistant</span>
                  </Link>

                  <Link
                    href="/settings"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
                  >
                    <Settings className="h-3.5 w-3.5 text-slate-500" />
                    <span>Account & Security</span>
                  </Link>

                  <Link
                    href="/pricing"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
                  >
                    <CreditCard className="h-3.5 w-3.5 text-[#6C61EE]" />
                    <span>Manage Subscription</span>
                  </Link>

                  <Link
                    href="/nda-esign?tab=history"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
                  >
                    <FileSignature className="h-3.5 w-3.5 text-[#4B3FE4]" />
                    <span>My NDA Agreements</span>
                  </Link>

                  <button
                    type="button"
                    onClick={async () => {
                      setUserDropdownOpen(false);
                      await logout();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#f3797e] hover:bg-[#f3797e]/10 transition"
                  >
                    <LogOut className="h-3.5 w-3.5 text-[#f3797e]" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center rounded-full border-[1.5px] border-[#D9D7F2] px-5 text-[15px] font-bold text-ink transition hover:border-brand-600 hover:text-brand-600"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-brand-600 px-5 text-[15px] font-bold text-white shadow-glow transition hover:bg-brand-700"
              >
                Sign up free
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 xl:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex items-center justify-center rounded-md p-2 text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus:outline-none"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="border-b border-slate-200 bg-white px-4 pt-2 pb-6 xl:hidden">
          <div className="mb-3">
            <input
              type="search"
              value={mobileSearch}
              onChange={(e) => setMobileSearch(e.target.value)}
              placeholder={`Search all ${getAllPlatformTools().length} tools...`}
              aria-label="Search all tools"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-ink outline-none focus:border-brand-600"
            />
            {mobileSearch.trim() && (
              <div className="mt-2 max-h-56 space-y-1 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50 p-2">
                {searchPlatformTools(mobileSearch).slice(0, 10).map((tool) => (
                  <Link
                    key={tool.id}
                    href={tool.href}
                    onClick={() => {
                      setMobileSearch('');
                      setMobileMenuOpen(false);
                    }}
                    className="block rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-800 hover:bg-white"
                  >
                    {tool.title}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {CATEGORY_HUBS.filter((h) => h.indexable).map((hub) => (
              <Link
                key={hub.id}
                href={`/${hub.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-600"
              >
                {hub.shortName}
              </Link>
            ))}
          </div>
          <div className="space-y-1">
            {NAV_ITEMS.map((item) =>
              isMenu(item) ? (
                <details key={item.id} className="group rounded-md" open={isPathActive(item.activePrefixes)}>
                  <summary className="flex cursor-pointer list-none items-center justify-between rounded-md px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-100">
                    {item.label}
                    <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="mb-2 mt-1 grid grid-cols-2 gap-1 pl-2">
                    {item.groups.flatMap((g) => g.items).map(({ href, label, icon: Icon }) => (
                      <Link
                        key={href}
                        href={href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${
                          pathname === href ? 'bg-brand-50 font-bold text-brand-700' : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="h-4 w-4 flex-none text-brand-600" aria-hidden="true" />
                        {label}
                      </Link>
                    ))}
                    {item.footer && (
                      <Link
                        href={item.footer.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="col-span-2 rounded-md px-3 py-2 text-sm font-bold text-brand-600 hover:bg-brand-50"
                      >
                        {item.footer.label} &rarr;
                      </Link>
                    )}
                  </div>
                </details>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block rounded-md px-3 py-2 text-base font-medium ${
                    pathname === item.href ? 'bg-brand-50 text-brand-700 font-bold' : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </Link>
              )
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
            {isAuthenticated && user ? (
              <div className="space-y-2">
                <div className="px-3 py-1 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{user.name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                  <span className="rounded-full bg-[#CFCBFF]/40 text-[#221A7A] px-2 py-0.5 text-[10px] font-black uppercase">
                    {user.subscription?.planId || 'Free'} Plan
                  </span>
                </div>
                {user.role === 'superadmin' && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl bg-[#4B3FE4]/10 border border-[#4B3FE4]/30 px-4 py-2.5 text-sm font-bold text-[#4B3FE4]"
                  >
                    <ShieldAlert className="h-4 w-4 text-[#4B3FE4]" />
                    <span>Super Admin Portal</span>
                  </Link>
                )}
                <Link
                  href="/ai"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl bg-[#4B3FE4]/10 px-4 py-2.5 text-sm font-bold text-[#4B3FE4]"
                >
                  <Sparkles className="h-4 w-4 text-[#4B3FE4]" />
                  <span>AI Document Assistant</span>
                </Link>
                <Link
                  href="/settings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-800"
                >
                  <Settings className="h-4 w-4 text-slate-600" />
                  <span>Account & Security</span>
                </Link>
                <Link
                  href="/pricing"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-800"
                >
                  <CreditCard className="h-4 w-4 text-[#6C61EE]" />
                  <span>Manage Subscription</span>
                </Link>
                <Link
                  href="/nda-esign?tab=history"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-800"
                >
                  <FileSignature className="h-4 w-4 text-[#4B3FE4]" />
                  <span>My NDA Agreements</span>
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    setMobileMenuOpen(false);
                    await logout();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-[#f3797e] hover:bg-[#f3797e]/10"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log Out</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center rounded-xl bg-[#4B3FE4] px-4 py-2 text-center text-sm font-semibold text-white shadow-sm hover:bg-[#3326C4]"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
