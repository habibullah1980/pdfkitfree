import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { CsvToolkitClient } from '@/components/tools/m1a/CsvToolkitClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata('csv-toolkit');

export default function CsvToolkitPage() {
  return (
    <MultiCategoryToolShell slug="csv-toolkit">
      <CsvToolkitClient />
    </MultiCategoryToolShell>
  );
}
