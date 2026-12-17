import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { UuidGeneratorClient } from '@/components/tools/m1a/UuidGeneratorClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata(
  'uuid-generator',
  'UUID v4/v7, Nano ID & Crypto Token Generator',
  'Generate cryptographically random UUID v4, UUID v7, Nano IDs, and 256-bit hex tokens in your browser.'
);

export default function UuidGeneratorPage() {
  return (
    <MultiCategoryToolShell
      slug="uuid-generator"
      title="UUID v4/v7, Nano ID & Crypto Token Generator"
      description="Generate cryptographically random UUIDs, Nano IDs, and hex tokens using WebCrypto."
      category="developer"
      applicationCategory="DeveloperApplication"
    >
      <UuidGeneratorClient />
    </MultiCategoryToolShell>
  );
}
