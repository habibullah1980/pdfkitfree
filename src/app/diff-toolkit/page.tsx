import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { DiffToolkitClient } from '@/components/tools/m1a/DiffToolkitClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata('diff-toolkit');

export default function DiffToolkitPage() {
  return (
    <MultiCategoryToolShell slug="diff-toolkit">
      <DiffToolkitClient />
    </MultiCategoryToolShell>
  );
}
