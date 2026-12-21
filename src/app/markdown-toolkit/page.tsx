import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { MarkdownToolkitClient } from '@/components/tools/m1a/MarkdownToolkitClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata('markdown-toolkit');

export default function MarkdownToolkitPage() {
  return (
    <MultiCategoryToolShell slug="markdown-toolkit">
      <MarkdownToolkitClient />
    </MultiCategoryToolShell>
  );
}
