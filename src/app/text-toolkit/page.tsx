import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { TextToolkitClient } from '@/components/tools/m1a/TextToolkitClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata('text-toolkit');

export default function TextToolkitPage() {
  return (
    <MultiCategoryToolShell slug="text-toolkit">
      <TextToolkitClient />
    </MultiCategoryToolShell>
  );
}
