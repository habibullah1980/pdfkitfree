import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { InvoiceGeneratorClient } from '@/components/tools/m1a/InvoiceGeneratorClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata(
  'invoice-generator',
  'Branded PDF Invoice Generator',
  'Create and download clean PDF invoices with line items, taxes, and optional logo directly in your browser.'
);

export default function InvoiceGeneratorPage() {
  return (
    <MultiCategoryToolShell
      slug="invoice-generator"
      title="Branded PDF Invoice Generator"
      description="Create and download clean PDF invoices with line items and taxes 100% client-side."
      category="text"
    >
      <InvoiceGeneratorClient />
    </MultiCategoryToolShell>
  );
}
