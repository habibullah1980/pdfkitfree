import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { HtmlToMarkdownClient } from '@/components/tools/m1a/HtmlToMarkdownClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata('html-to-markdown');

export default function HtmlToMarkdownPage() {
  return (
    <MultiCategoryToolShell slug="html-to-markdown">
      <HtmlToMarkdownClient />
    </MultiCategoryToolShell>
  );
}
