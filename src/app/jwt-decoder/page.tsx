import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { JwtDecoderClient } from '@/components/tools/m1a/JwtDecoderClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata('jwt-decoder');

export default function JwtDecoderPage() {
  return (
    <MultiCategoryToolShell slug="jwt-decoder">
      <JwtDecoderClient />
    </MultiCategoryToolShell>
  );
}
