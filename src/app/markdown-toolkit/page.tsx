import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { MarkdownToolkitClient } from '@/components/tools/m1a/MarkdownToolkitClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata(
  'markdown-toolkit',
  'Live Markdown Editor & Sanitized HTML Export',
  'Write Markdown with live DOMPurify-sanitized preview, clean HTML export, and browser print support.'
);

export default function MarkdownToolkitPage() {
  return (
    <MultiCategoryToolShell
      slug="markdown-toolkit"
      title="Live Markdown Editor & Sanitized HTML Export"
      description="Write Markdown with live DOMPurify-sanitized preview, clean HTML export, and browser print."
      category="text"
    >
      <MarkdownToolkitClient />
    </MultiCategoryToolShell>
  );
}
