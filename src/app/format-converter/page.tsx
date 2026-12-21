import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { FormatConverterClient } from '@/components/tools/m1a/FormatConverterClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata('format-converter');

export default function FormatConverterPage() {
  return (
    <MultiCategoryToolShell slug="format-converter">
      <FormatConverterClient />
    </MultiCategoryToolShell>
  );
}
