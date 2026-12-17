import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { UnitConverterClient } from '@/components/tools/m1a/UnitConverterClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata(
  'unit-converter',
  'Unit & Arbitrary-Precision Base Converter',
  'Convert binary, octal, decimal, and hexadecimal numbers with arbitrary-precision BigInt support in your browser.'
);

export default function UnitConverterPage() {
  return (
    <MultiCategoryToolShell
      slug="unit-converter"
      title="Unit & Arbitrary-Precision Base Converter"
      description="Convert binary, octal, decimal, and hexadecimal numbers with arbitrary precision."
      category="data"
    >
      <UnitConverterClient />
    </MultiCategoryToolShell>
  );
}
