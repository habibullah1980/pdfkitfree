import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { DiffToolkitClient } from '@/components/tools/m1a/DiffToolkitClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata(
  'diff-toolkit',
  'Text & JSON Diff Checker',
  'Compare two text or JSON snippets side-by-side and highlight additions and deletions in your browser.'
);

export default function DiffToolkitPage() {
  return (
    <MultiCategoryToolShell
      slug="diff-toolkit"
      title="Text & JSON Diff Checker"
      description="Compare two text or JSON snippets side-by-side with instant line-level highlights."
      category="developer"
      applicationCategory="DeveloperApplication"
    >
      <DiffToolkitClient />
    </MultiCategoryToolShell>
  );
}
