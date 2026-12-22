import React from 'react';
import { focusRing, textPrimary, textSecondary } from '@/components/nav/styles';
import type { NavCategory } from '@/lib/nav-categories';
import type { PlatformToolDefinition } from '@/lib/platform-tools';
import { getDirectoryQuickLinks, suggestForQuery } from '@/lib/tool-directory';
import { DirectoryToolCard } from './DirectoryToolCard';

interface DirectoryEmptyStateProps {
  query: string;
  /** The selected category, or null when all categories are searched. */
  category: NavCategory | null;
  /** Matches in the categories that are filtered out. */
  otherMatches: PlatformToolDefinition[];
  onSearchAll: () => void;
  onClear: () => void;
}

const MAX_SUGGESTIONS = 4;
const button = `inline-flex min-h-[44px] items-center rounded-xl border px-[18px] text-[15px] font-bold ${focusRing}`;

export function DirectoryEmptyState({ query, category, otherMatches, onSearchAll, onClear }: DirectoryEmptyStateProps) {
  const elsewhere = category !== null && otherMatches.length > 0;
  const suggestion = elsewhere ? null : suggestForQuery(query);
  const tools = (elsewhere ? otherMatches : suggestion?.tools ?? getDirectoryQuickLinks()).slice(0, MAX_SUGGESTIONS);

  let message = 'Try a file type such as JPG or Word, or a task such as compress.';
  if (elsewhere) {
    message =
      otherMatches.length === 1
        ? `1 tool in another category matches “${query}”.`
        : `${otherMatches.length} tools in other categories match “${query}”.`;
  } else if (suggestion) {
    message = `Showing tools for “${suggestion.query}” instead.`;
  }

  return (
    <div className="mt-6 rounded-[20px] border border-[#DAE6F4] bg-[#FFFFFF] p-5 dark:border-[#33306A] dark:bg-[#17163A] sm:p-9">
      <h2 className={`break-words font-display text-2xl font-bold sm:text-[26px] ${textPrimary}`}>
        {elsewhere ? `No match in ${category.label}` : `No tool matches “${query}”`}
      </h2>
      <p className={`mt-2 text-base ${textSecondary}`}>{message}</p>
      <h3 className={`mt-6 text-[17px] font-bold ${textPrimary}`}>{elsewhere || suggestion ? 'Closest tools' : 'Popular tools'}</h3>
      <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3.5 min-[1100px]:grid-cols-4">
        {tools.map((tool) => (
          <li key={tool.id}>
            <DirectoryToolCard tool={tool} showCategory />
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-2.5">
        {elsewhere && (
          <button
            type="button"
            onClick={onSearchAll}
            className={`${button} border-[#4B3FE4] bg-[#4B3FE4] text-[#FFFFFF] hover:bg-[#3326C4] dark:border-[#A9A2FF] dark:bg-[#A9A2FF] dark:text-[#100F24] dark:hover:bg-[#CFCBFF]`}
          >
            Search all categories
          </button>
        )}
        <button
          type="button"
          onClick={onClear}
          className={`${button} border-[#C3D4E9] hover:border-[#4B3FE4] dark:border-[#4A4690] dark:hover:border-[#A9A2FF] ${textPrimary}`}
        >
          Clear search
        </button>
      </div>
    </div>
  );
}
