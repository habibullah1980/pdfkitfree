import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { UnitConverterClient } from '@/components/tools/m1a/UnitConverterClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata('unit-converter');

export default function UnitConverterPage() {
  return (
    <MultiCategoryToolShell slug="unit-converter">
      <UnitConverterClient />
    </MultiCategoryToolShell>
  );
}
