export function neutralizeCsvCell(value: string): string {
  // Do not prefix legitimate numeric values (e.g. -5, -42.5, +12) with an apostrophe
  if (/^-?\d+(\.\d+)?$/.test(value.trim())) {
    return value;
  }
  if (/^[=+\-@\t\r]/.test(value)) {
    return `'${value}`;
  }
  return value;
}

export function rowsToSafeCsv(rows: string[][], neutralizeFormulas: boolean): string {
  const esc = (c: string) => {
    const val = neutralizeFormulas ? neutralizeCsvCell(c) : c;
    return /[",\n\r]/.test(val) ? `"${val.replace(/"/g, '""')}"` : val;
  };
  return '\uFEFF' + rows.map((r) => r.map(esc).join(',')).join('\r\n') + '\r\n';
}
