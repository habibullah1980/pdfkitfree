import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { CronExplainerClient } from '@/components/tools/m1a/CronExplainerClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata('cron-explainer');

export default function CronExplainerPage() {
  return (
    <MultiCategoryToolShell slug="cron-explainer">
      <CronExplainerClient />
    </MultiCategoryToolShell>
  );
}
