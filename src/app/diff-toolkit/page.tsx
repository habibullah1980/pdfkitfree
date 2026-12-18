import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { DiffToolkitClient } from '@/components/tools/m1a/DiffToolkitClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata(
  'diff-toolkit',
  'Text Diff Checker',
  'Compare two text snippets side-by-side and highlight line-level additions and deletions in your browser.'
);

export default function DiffToolkitPage() {
  return (
    <MultiCategoryToolShell
      slug="diff-toolkit"
      title="Text Diff Checker"
      description="Compare two text snippets side-by-side with line-level additions and deletions."
      category="developer"
      applicationCategory="DeveloperApplication"
    >
      <DiffToolkitClient />
    </MultiCategoryToolShell>
  );
}
