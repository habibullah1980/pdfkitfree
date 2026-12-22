import React from 'react';
import Link from 'next/link';
import { focusRing, textPrimary, textSecondary } from '@/components/nav/styles';
import { getNavCategory } from '@/lib/nav-categories';
import type { PlatformToolDefinition } from '@/lib/platform-tools';
import { getToolIconConfig } from '@/lib/tool-icons';

interface DirectoryToolCardProps {
  tool: PlatformToolDefinition;
  popular?: boolean;
  /** Name the category on the card, for lists that mix categories. */
  showCategory?: boolean;
}

/** One tool on the All Tools page. A row on phones, a card from 640 px. The whole card is the link. */
export function DirectoryToolCard({ tool, popular = false, showCategory = false }: DirectoryToolCardProps) {
  const category = getNavCategory(tool.category);
  const Icon = getToolIconConfig(tool.id).icon;

  return (
    <Link
      href={tool.href}
      className={`group relative flex h-full min-h-[92px] items-center gap-3.5 rounded-2xl border border-[#DAE6F4] bg-[#FFFFFF] px-3.5 py-2.5 transition-[border-color,box-shadow] duration-150 hover:border-[#4B3FE4] hover:shadow-[0_10px_24px_-14px_rgba(27,58,110,.35)] dark:border-[#33306A] dark:bg-[#1C1A3D] dark:hover:border-[#A9A2FF] dark:hover:shadow-none sm:min-h-[176px] sm:flex-col sm:items-start sm:p-[18px] ${focusRing}`}
    >
      <span
        className={`flex h-10 w-10 flex-none items-center justify-center rounded-xl sm:h-11 sm:w-11 ${category.badgeClass}`}
        aria-hidden="true"
      >
        <Icon className="h-[22px] w-[22px]" strokeWidth={1.9} />
      </span>
      <span className="min-w-0">
        <span
          className={`block text-base font-bold leading-[1.3] transition-colors duration-150 group-hover:text-[#4B3FE4] dark:group-hover:text-[#A9A2FF] ${popular ? 'pr-20 sm:pr-0' : ''} ${textPrimary}`}
        >
          {tool.navLabel}
        </span>
        <span className={`mt-0.5 line-clamp-2 text-sm leading-[1.4] sm:mt-1 sm:line-clamp-3 sm:leading-[1.45] ${textSecondary}`}>
          {tool.shortDescription}
        </span>
        {showCategory && <span className={`mt-1 block text-[13px] sm:mt-2 ${textSecondary}`}>{category.label}</span>}
      </span>
      {popular && (
        <span className="absolute right-3 top-2.5 rounded-lg bg-[#FFF4D6] px-2 text-[13px] font-bold leading-5 text-[#7A4E0C] dark:bg-[#3A3226] dark:text-[#FFD66B] sm:right-[18px] sm:top-[18px] sm:py-0.5">
          Popular
        </span>
      )}
    </Link>
  );
}
