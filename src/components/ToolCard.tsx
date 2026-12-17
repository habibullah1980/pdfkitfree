import React from 'react';
import Link from 'next/link';
import { ToolDefinition } from '@/lib/tools';
import type { PlatformCategoryId } from '@/lib/platform-tools';
import { ArrowRight } from 'lucide-react';
import { getToolIconConfig } from '@/lib/tool-icons';

/** One soft colour per tool group, so the grid reads by category at a glance. */
const CATEGORY_TINT: Record<ToolDefinition['category'] | PlatformCategoryId, string> = {
  organize: 'bg-[#EEEDFF] hover:bg-[#E4E2FF] dark:bg-[#211E4A] dark:hover:bg-[#28245A]',
  optimize: 'bg-[#DDF6EC] hover:bg-[#CFF2E3] dark:bg-[#132E2E] dark:hover:bg-[#173838]',
  'convert-to': 'bg-[#FFF1CC] hover:bg-[#FFE9B3] dark:bg-[#2C2720] dark:hover:bg-[#363026]',
  'convert-from': 'bg-[#FFE6DD] hover:bg-[#FFDACD] dark:bg-[#2D1E2A] dark:hover:bg-[#372432]',
  edit: 'bg-[#F1E9FF] hover:bg-[#E8DCFF] dark:bg-[#261D47] dark:hover:bg-[#2E2356]',
  security: 'bg-[#E2E8FF] hover:bg-[#D6DFFF] dark:bg-[#1B2347] dark:hover:bg-[#212B56]',
  other: 'bg-[#E0F2FE] hover:bg-[#D0EBFD] dark:bg-[#14283A] dark:hover:bg-[#183046]',
  pdf: 'bg-[#EEEDFF] hover:bg-[#E4E2FF] dark:bg-[#211E4A] dark:hover:bg-[#28245A]',
  video: 'bg-[#FFE6DD] hover:bg-[#FFDACD] dark:bg-[#2D1E2A] dark:hover:bg-[#372432]',
  image: 'bg-[#DDF6EC] hover:bg-[#CFF2E3] dark:bg-[#132E2E] dark:hover:bg-[#173838]',
  audio: 'bg-[#ECFCCB] hover:bg-[#E0F7B4] dark:bg-[#1D2B14] dark:hover:bg-[#253719]',
  developer: 'bg-[#E2E8FF] hover:bg-[#D6DFFF] dark:bg-[#1B2347] dark:hover:bg-[#212B56]',
  data: 'bg-[#FFF1CC] hover:bg-[#FFE9B3] dark:bg-[#2C2720] dark:hover:bg-[#363026]',
  text: 'bg-[#F1E9FF] hover:bg-[#E8DCFF] dark:bg-[#261D47] dark:hover:bg-[#2E2356]',
  document: 'bg-[#E0F2FE] hover:bg-[#D0EBFD] dark:bg-[#14283A] dark:hover:bg-[#183046]',
  design: 'bg-[#FCE7F3] hover:bg-[#FAD2E8] dark:bg-[#301627] dark:hover:bg-[#3B1B30]',
  email: 'bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-[#1E293B] dark:hover:bg-[#283548]',
};

export type ToolCardItem = Pick<
  ToolDefinition,
  'id' | 'slug' | 'title' | 'shortDescription' | 'isImplemented' | 'badge'
> & {
  category: ToolDefinition['category'] | PlatformCategoryId;
  href?: string;
};

interface ToolCardProps {
  tool: ToolCardItem;
  href?: string;
}

export function ToolCard({ tool, href }: ToolCardProps) {
  const iconConfig = getToolIconConfig(tool.id || tool.slug);
  const IconComponent = iconConfig.icon;
  const targetHref = href ?? tool.href ?? `/tools/${tool.slug}`;

  return (
    <Link
      href={targetHref}
      className={`group relative flex flex-col gap-3 rounded-[22px] border-[1.5px] border-transparent p-6 transition duration-200 hover:-translate-y-1 hover:border-brand-600 hover:shadow-lift dark:hover:border-sun focus-visible:-translate-y-1 ${CATEGORY_TINT[tool.category] ?? 'bg-white'}`}
    >
      <div className="flex items-start justify-between">
        <span className="flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-white shadow-sm dark:bg-white/10">
          <IconComponent
            className={`h-6 w-6 transition-transform duration-200 group-hover:scale-110 ${iconConfig.colorClass}`}
            strokeWidth={2}
            aria-hidden="true"
          />
        </span>
        {tool.badge && (
          <span className="rounded-full bg-sun-100 px-2.5 py-1 text-xs font-bold text-sun-700">{tool.badge}</span>
        )}
      </div>
      <h3 className="mt-1 text-[19px] font-bold text-ink">{tool.title}</h3>
      <p className="line-clamp-2 text-[15px] leading-relaxed text-ink-muted">{tool.shortDescription}</p>
      <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-bold text-brand-600">
        {tool.isImplemented ? 'Open tool' : 'Coming soon'}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </Link>
  );
}
