'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { CheckCircle2, ChevronDown, CreditCard, FileSignature, LogOut, Settings, ShieldAlert } from 'lucide-react';
import { focusRing, hoverFill, panelMotion, panelSurface, textPrimary, textSecondary } from './styles';

export interface AccountUser {
  name: string;
  email: string;
  emailVerified?: boolean;
  role?: string;
  subscription?: { planId?: string } | null;
}

export interface AccountLink {
  label: string;
  href: string;
  icon: typeof Settings;
}

/** Account menu rows (spec 5.4), shared with the phone drawer. */
export function getAccountLinks(user: AccountUser): AccountLink[] {
  return [
    { label: 'My agreements', href: '/nda-esign?tab=history', icon: FileSignature },
    { label: 'Account & security', href: '/settings', icon: Settings },
    { label: 'Billing', href: '/settings?tab=billing', icon: CreditCard },
    ...(user.role === 'superadmin' ? [{ label: 'Admin portal', href: '/admin', icon: ShieldAlert }] : []),
  ];
}

interface AccountMenuProps {
  user: AccountUser;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLogout: () => void;
}

const PANEL_ID = 'account-panel';

export function AccountMenu({ user, open, onOpenChange, onLogout }: AccountMenuProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const plan = user.subscription?.planId || 'Free';
  const rowBase = `flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[14px] font-semibold transition-colors duration-[120ms] ${focusRing}`;
  const rowClass = `${rowBase} ${textPrimary} ${hoverFill}`;

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={PANEL_ID}
        aria-label={`Account menu for ${user.name}`}
        onClick={() => onOpenChange(!open)}
        className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#ECEBF8] px-2.5 py-1.5 text-[14px] font-semibold dark:border-white/10 ${textPrimary} ${hoverFill} ${focusRing}`}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#4B3FE4] text-[13px] font-bold text-white" aria-hidden="true">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <span className="max-w-[120px] truncate">{user.name.split(' ')[0]}</span>
        <span className="rounded-full bg-[#EEEDFF] px-2 py-0.5 text-[13px] font-bold text-[#3326C4] dark:bg-white/10 dark:text-[#CFCBFF]">{plan}</span>
        <ChevronDown className={`h-4 w-4 transition-transform duration-[120ms] ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {open && (
        <div
          ref={panelRef}
          id={PANEL_ID}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              onOpenChange(false);
              buttonRef.current?.focus();
            }
          }}
          onBlur={(e) => {
            const next = e.relatedTarget as Node | null;
            if (next && !panelRef.current?.contains(next) && next !== buttonRef.current) onOpenChange(false);
          }}
          className={`absolute right-0 top-full z-50 mt-2 w-[260px] rounded-[18px] p-2 ${panelSurface} ${panelMotion}`}
        >
          <div className="mb-1 border-b border-[#ECEBF8] px-3 pb-2.5 pt-1.5 dark:border-white/10">
            <p className={`truncate text-[14px] font-bold ${textPrimary}`}>{user.name}</p>
            <p className={`truncate text-[13px] ${textSecondary}`}>{user.email}</p>
            <div className="mt-1.5 flex items-center justify-between text-[13px]">
              <span className="font-bold text-[#3326C4] dark:text-[#CFCBFF]">{plan} plan</span>
              {user.emailVerified ? (
                <span className="flex items-center gap-1 font-semibold text-[#0F7D5D] dark:text-[#5EE0B8]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Verified
                </span>
              ) : (
                <Link href="/verify-email" onClick={() => onOpenChange(false)} className={`font-semibold text-[#8A5A12] underline dark:text-[#FFD66B] ${focusRing}`}>
                  Verify email
                </Link>
              )}
            </div>
          </div>
          <ul className="flex flex-col gap-0.5">
            {getAccountLinks(user).map(({ label, href, icon: Icon }) => (
              <li key={href}>
                <Link href={href} onClick={() => onOpenChange(false)} className={rowClass}>
                  <Icon className={`h-4 w-4 ${textSecondary}`} aria-hidden="true" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="my-1 h-px bg-[#ECEBF8] dark:bg-white/10" aria-hidden="true" />
          <button
            type="button"
            onClick={() => {
              onOpenChange(false);
              onLogout();
            }}
            className={`${rowBase} text-[#B93439] hover:bg-[#FEF2F2] dark:text-[#FF9EA2] dark:hover:bg-white/[.06]`}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
