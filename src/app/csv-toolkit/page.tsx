import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { CsvToolkitClient } from '@/components/tools/m1a/CsvToolkitClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata(
  'csv-toolkit',
  'CSV Viewer, Filter & JSON Converter',
  'Inspect, filter, and convert CSV files to JSON in your browser with formula-injection protection.'
);

export default function CsvToolkitPage() {
  return (
    <MultiCategoryToolShell
      slug="csv-toolkit"
      title="CSV Viewer, Filter & JSON Converter"
      description="Inspect, filter, and convert CSV files to JSON directly in your browser."
      category="data"
    >
      <CsvToolkitClient />
    </MultiCategoryToolShell>
  );
}
