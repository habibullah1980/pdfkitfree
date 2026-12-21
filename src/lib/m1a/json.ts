import { assertByteLimit, M1A_LIMITS } from './limits';

export function sortJsonKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortJsonKeys);
  if (value !== null && typeof value === 'object') {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = sortJsonKeys((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

export function formatJsonText(
  input: string,
  opts: { indent?: number; minify?: boolean; sortKeys?: boolean } = {}
): string {
  assertByteLimit(input, M1A_LIMITS.JSON_BYTES, 'JSON input');
  const parsed = JSON.parse(input);
  const data = opts.sortKeys ? sortJsonKeys(parsed) : parsed;
  if (opts.minify) return JSON.stringify(data);
  return JSON.stringify(data, null, opts.indent ?? 2);
}
