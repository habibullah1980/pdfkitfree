import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { JsonToolkitClient } from '@/components/tools/m1a/JsonToolkitClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata(
  'json-toolkit',
  'JSON Formatter, Validator & Key Sorter',
  'Format, minify, validate, and sort JSON keys alphabetically directly in your browser with zero uploads.'
);

export default function JsonToolkitPage() {
  return (
    <MultiCategoryToolShell
      slug="json-toolkit"
      title="JSON Formatter, Validator & Key Sorter"
      description="Format, minify, validate, and sort JSON keys alphabetically in your browser."
      category="data"
      applicationCategory="DeveloperApplication"
    >
      <JsonToolkitClient />
    </MultiCategoryToolShell>
  );
}
