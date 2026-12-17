import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { FormatConverterClient } from '@/components/tools/m1a/FormatConverterClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata(
  'format-converter',
  'JSON, YAML & XML Format Converter',
  'Convert cleanly between JSON, YAML, and XML in your browser with XXE protection and zero server uploads.'
);

export default function FormatConverterPage() {
  return (
    <MultiCategoryToolShell
      slug="format-converter"
      title="JSON, YAML & XML Format Converter"
      description="Convert cleanly between JSON, YAML, and XML directly in your browser."
      category="data"
      applicationCategory="DeveloperApplication"
    >
      <FormatConverterClient />
    </MultiCategoryToolShell>
  );
}
