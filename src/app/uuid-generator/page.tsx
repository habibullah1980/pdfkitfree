import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { UuidGeneratorClient } from '@/components/tools/m1a/UuidGeneratorClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata('uuid-generator');

export default function UuidGeneratorPage() {
  return (
    <MultiCategoryToolShell slug="uuid-generator">
      <UuidGeneratorClient />
    </MultiCategoryToolShell>
  );
}
