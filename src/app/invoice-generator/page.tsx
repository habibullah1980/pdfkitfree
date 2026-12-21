import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { InvoiceGeneratorClient } from '@/components/tools/m1a/InvoiceGeneratorClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata('invoice-generator');

export default function InvoiceGeneratorPage() {
  return (
    <MultiCategoryToolShell slug="invoice-generator">
      <InvoiceGeneratorClient />
    </MultiCategoryToolShell>
  );
}
