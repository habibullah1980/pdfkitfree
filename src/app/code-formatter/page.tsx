import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { CodeFormatterClient } from '@/components/tools/m1a/CodeFormatterClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata(
  'code-formatter',
  'Code Formatter (Prettier Standalone)',
  'Format JavaScript, TypeScript, HTML, CSS, JSON, and Markdown offline in your browser using Prettier.'
);

export default function CodeFormatterPage() {
  return (
    <MultiCategoryToolShell
      slug="code-formatter"
      title="Code Formatter (Prettier Standalone)"
      description="Format JavaScript, TypeScript, HTML, CSS, JSON, and Markdown offline in your browser."
      category="developer"
      applicationCategory="DeveloperApplication"
    >
      <CodeFormatterClient />
    </MultiCategoryToolShell>
  );
}
