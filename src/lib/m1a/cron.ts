import cronstrue from 'cronstrue';
import { CronExpressionParser } from 'cron-parser';
import { assertByteLimit, M1A_LIMITS } from './limits';

export function explainCronExpression(
  expr: string,
  nextCount = 5,
  tz = 'UTC'
): { description: string; nextRuns: string[]; tz: string } {
  assertByteLimit(expr, M1A_LIMITS.CRON_BYTES, 'Cron expression');
  const trimmed = expr.trim();
  const description = cronstrue.toString(trimmed);
  const interval = CronExpressionParser.parse(trimmed, { tz });
  const nextRuns: string[] = [];
  for (let i = 0; i < nextCount; i++) {
    const dt = interval.next();
    nextRuns.push(
      new Intl.DateTimeFormat('en-CA', {
        timeZone: tz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZoneName: 'short',
      }).format(dt.toDate())
    );
  }
  return { description, nextRuns, tz };
}
