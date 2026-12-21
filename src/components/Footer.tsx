import React from 'react';
import Link from 'next/link';
import { Lock, Zap } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { VisitorCounter } from '@/components/VisitorCounter';
import { getFooterColumns } from '@/lib/footer-links';

const linkClass =
  'text-sm text-[#C9C7EA] transition-colors hover:text-sun focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun rounded';

export function Footer({ aiEnabled = false }: { aiEnabled?: boolean }) {
  const columns = getFooterColumns(aiEnabled);
  return (
    <footer className="bg-ink text-white" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">Footer</h2>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-4 sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex rounded-lg" aria-label="PDFKitFree home">
              <Logo size={36} tone="light" />
            </Link>
            <p className="text-sm leading-relaxed text-[#C9C7EA]">
              Free PDF, video, image, developer and text tools that run in your browser.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2 text-[13px] text-[#C9C7EA]">
              <span className="flex items-center gap-1">
                <Lock className="h-3.5 w-3.5 text-sun" aria-hidden="true" /> Runs in your browser
              </span>
              <span className="flex items-center gap-1">
                <Zap className="h-3.5 w-3.5 text-sun" aria-hidden="true" /> Instant results
              </span>
            </div>
          </div>

          <nav aria-label="Footer" className="contents">
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="font-display text-base font-bold text-white">{col.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className={linkClass}>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <p className="text-[13px] text-[#C9C7EA]">&copy; {new Date().getFullYear()} PDFKitFree. All rights reserved.</p>
            <div className="flex items-center">
              <VisitorCounter />
            </div>
          </div>
          <div className="flex space-x-6">
            <Link href="/privacy" className="text-[13px] text-[#C9C7EA] hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="text-[13px] text-[#C9C7EA] hover:text-white">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
