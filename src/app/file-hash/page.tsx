import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { FileHashClient } from '@/components/tools/m1a/FileHashClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata(
  'file-hash',
  'Streaming File Hash & Checksum Checker',
  'Compute MD5, SHA-256, SHA-512, and CRC32 checksums locally in your browser using a Web Worker with zero uploads.'
);

export default function FileHashPage() {
  return (
    <MultiCategoryToolShell
      slug="file-hash"
      title="Streaming File Hash & Checksum Checker"
      description="Compute MD5, SHA-256, SHA-512, and CRC32 checksums locally in a 4 MB chunked Web Worker."
      category="developer"
      applicationCategory="DeveloperApplication"
    >
      <FileHashClient />
    </MultiCategoryToolShell>
  );
}
