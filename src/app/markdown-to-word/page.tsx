import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { MarkdownToWordClient } from '@/components/tools/m1a/MarkdownToWordClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata(
  'markdown-to-word',
  'Markdown to Word (.docx) Converter',
  'Convert Markdown headings, paragraphs, lists, blockquotes, and code blocks into a .docx file in your browser.'
);

export default function MarkdownToWordPage() {
  return (
    <MultiCategoryToolShell
      slug="markdown-to-word"
      title="Markdown to Word (.docx) Converter"
      description="Convert standard Markdown into a downloadable Word (.docx) document directly in your browser."
      category="text"
    >
      <MarkdownToWordClient />
    </MultiCategoryToolShell>
  );
}
