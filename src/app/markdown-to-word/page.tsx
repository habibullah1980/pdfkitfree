import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { MarkdownToWordClient } from '@/components/tools/m1a/MarkdownToWordClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata('markdown-to-word');

export default function MarkdownToWordPage() {
  return (
    <MultiCategoryToolShell slug="markdown-to-word">
      <MarkdownToWordClient />
    </MultiCategoryToolShell>
  );
}
