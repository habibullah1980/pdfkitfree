import { MultiCategoryToolShell } from '@/components/MultiCategoryToolShell';
import { CronExplainerClient } from '@/components/tools/m1a/CronExplainerClient';
import { buildM1AToolMetadata } from '@/lib/m1a-metadata';

export const metadata = buildM1AToolMetadata(
  'cron-explainer',
  'Cron Expression Explainer & Next-Run Simulator',
  'Translate cron expressions into plain English and preview upcoming execution timestamps in your browser.'
);

export default function CronExplainerPage() {
  return (
    <MultiCategoryToolShell
      slug="cron-explainer"
      title="Cron Expression Explainer & Next-Run Simulator"
      description="Translate cron schedules into plain English and preview upcoming UTC execution times."
      category="developer"
      applicationCategory="DeveloperApplication"
    >
      <CronExplainerClient />
    </MultiCategoryToolShell>
  );
}
