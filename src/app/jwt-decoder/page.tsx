import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { JwtDecoderClient } from '@/components/tools/m1a/JwtDecoderClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata(
  'jwt-decoder',
  'JWT Decoder & Local WebCrypto HMAC Verifier',
  'Decode JWT headers and claims and verify HS256/HS384/HS512 signatures locally in your browser via WebCrypto.'
);

export default function JwtDecoderPage() {
  return (
    <MultiCategoryToolShell
      slug="jwt-decoder"
      title="JWT Decoder & Local WebCrypto HMAC Verifier"
      description="Decode JWT headers and claims and verify HMAC signatures locally via WebCrypto."
      category="developer"
      applicationCategory="DeveloperApplication"
    >
      <JwtDecoderClient />
    </MultiCategoryToolShell>
  );
}
