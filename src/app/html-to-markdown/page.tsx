import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { HtmlToMarkdownClient } from '@/components/tools/m1a/HtmlToMarkdownClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata(
  'html-to-markdown',
  'HTML to Clean Markdown Converter',
  'Convert HTML markup into clean GitHub-Flavored Markdown directly in your browser with zero uploads.'
);

export default function HtmlToMarkdownPage() {
  return (
    <MultiCategoryToolShell
      slug="html-to-markdown"
      title="HTML to Clean Markdown Converter"
      description="Convert HTML markup into clean GitHub-Flavored Markdown directly in your browser."
      category="text"
    >
      <HtmlToMarkdownClient />
    </MultiCategoryToolShell>
  );
}
