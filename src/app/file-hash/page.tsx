import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { FileHashClient } from '@/components/tools/m1a/FileHashClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata('file-hash');

export default function FileHashPage() {
  return (
    <MultiCategoryToolShell slug="file-hash">
      <FileHashClient />
    </MultiCategoryToolShell>
  );
}
