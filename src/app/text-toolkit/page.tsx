import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { TextToolkitClient } from '@/components/tools/m1a/TextToolkitClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata(
  'text-toolkit',
  'Word Counter, Case Converter & Line Sorter',
  'Count words and characters, convert text case, sort lines, and remove duplicates in your browser.'
);

export default function TextToolkitPage() {
  return (
    <MultiCategoryToolShell
      slug="text-toolkit"
      title="Word Counter, Case Converter & Line Sorter"
      description="Count words and characters, convert text case, sort lines, and remove duplicates locally."
      category="text"
    >
      <TextToolkitClient />
    </MultiCategoryToolShell>
  );
}
