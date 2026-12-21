import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { JsonToolkitClient } from '@/components/tools/m1a/JsonToolkitClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata('json-toolkit');

export default function JsonToolkitPage() {
  return (
    <MultiCategoryToolShell slug="json-toolkit">
      <JsonToolkitClient />
    </MultiCategoryToolShell>
  );
}
