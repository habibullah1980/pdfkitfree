export const M1A_LIMITS = {
  JSON_BYTES: 25 * 1024 * 1024,
  FORMAT_CONVERTER_BYTES: 10 * 1024 * 1024,
  CSV_BYTES: 250 * 1024 * 1024,
  CODE_FORMATTER_BYTES: 2 * 1024 * 1024,
  DIFF_PANE_BYTES: 5 * 1024 * 1024,
  JWT_BYTES: 1 * 1024 * 1024,
  UUID_BATCH_MAX: 10_000,
  CRON_BYTES: 1024,
  TEXT_BYTES: 20 * 1024 * 1024,
  MARKDOWN_BYTES: 5 * 1024 * 1024,
  HTML_TO_MD_BYTES: 5 * 1024 * 1024,
  MD_TO_DOCX_BYTES: 5 * 1024 * 1024,
  INVOICE_LOGO_BYTES: 5 * 1024 * 1024,
} as const;

export function getUtf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).byteLength;
}

export function assertByteLimit(text: string, maxBytes: number, label: string): void {
  const bytes = getUtf8ByteLength(text);
  if (bytes > maxBytes) {
    const mb = (maxBytes / (1024 * 1024)).toFixed(maxBytes >= 1024 * 1024 ? 0 : 3);
    throw new Error(`${label} exceeds the ${maxBytes >= 1024 ? `${mb} MB` : `${maxBytes} B`} browser limit.`);
  }
}

export function assertFileLimit(size: number, maxBytes: number, label: string): void {
  if (size > maxBytes) {
    const mb = Math.round(maxBytes / (1024 * 1024));
    throw new Error(`${label} exceeds the ${mb} MB browser limit.`);
  }
}

export function assertBatchLimit(count: number, maxCount: number, label: string): void {
  if (!Number.isInteger(count) || count < 1 || count > maxCount) {
    throw new Error(`${label} must be between 1 and ${maxCount.toLocaleString()}.`);
  }
}
