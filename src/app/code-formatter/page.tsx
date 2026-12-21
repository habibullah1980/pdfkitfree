import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { CodeFormatterClient } from '@/components/tools/m1a/CodeFormatterClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata('code-formatter');

export default function CodeFormatterPage() {
  return (
    <MultiCategoryToolShell slug="code-formatter">
      <CodeFormatterClient />
    </MultiCategoryToolShell>
  );
}
