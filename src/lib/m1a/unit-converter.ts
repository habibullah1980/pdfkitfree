export type UnitCategory = 'length' | 'weight' | 'temperature' | 'data';

const LENGTH_TO_METER: Record<string, number> = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  km: 1000,
  in: 0.0254,
  ft: 0.3048,
  yd: 0.9144,
  mi: 1609.344,
};

const WEIGHT_TO_KG: Record<string, number> = {
  mg: 1e-6,
  g: 0.001,
  kg: 1,
  oz: 0.028349523125,
  lb: 0.45359237,
  t: 1000,
};

const DATA_TO_BYTES: Record<string, number> = {
  B: 1,
  KB: 1e3,
  MB: 1e6,
  GB: 1e9,
  TB: 1e12,
  KiB: 1024,
  MiB: 1024 ** 2,
  GiB: 1024 ** 3,
  TiB: 1024 ** 4,
};

export const UNIT_OPTIONS: Record<UnitCategory, string[]> = {
  length: Object.keys(LENGTH_TO_METER),
  weight: Object.keys(WEIGHT_TO_KG),
  temperature: ['C', 'F', 'K'],
  data: Object.keys(DATA_TO_BYTES),
};

export function convertUnit(value: number, category: UnitCategory, from: string, to: string): number {
  if (!Number.isFinite(value)) throw new Error('Please enter a valid finite number.');
  if (category === 'length') {
    const f = LENGTH_TO_METER[from];
    const t = LENGTH_TO_METER[to];
    if (!f || !t) throw new Error('Unsupported length unit.');
    return (value * f) / t;
  }
  if (category === 'weight') {
    const f = WEIGHT_TO_KG[from];
    const t = WEIGHT_TO_KG[to];
    if (!f || !t) throw new Error('Unsupported weight unit.');
    return (value * f) / t;
  }
  if (category === 'data') {
    const f = DATA_TO_BYTES[from];
    const t = DATA_TO_BYTES[to];
    if (!f || !t) throw new Error('Unsupported data-size unit.');
    return (value * f) / t;
  }
  // Temperature
  let celsius: number;
  if (from === 'C') celsius = value;
  else if (from === 'F') celsius = ((value - 32) * 5) / 9;
  else if (from === 'K') celsius = value - 273.15;
  else throw new Error('Unsupported temperature unit.');

  if (celsius < -273.15 - 1e-9) {
    throw new Error('Temperature cannot be below absolute zero (-273.15 °C / 0 K).');
  }
  if (to === 'C') return celsius;
  if (to === 'F') return (celsius * 9) / 5 + 32;
  if (to === 'K') return celsius + 273.15;
  throw new Error('Unsupported temperature unit.');
}

/**
 * H3: Base-specific prefix handling (0b for base 2, 0o for base 8, 0x for base 16)
 * with proper handling of negative prefixed values (e.g. -0xFF, -0b1010).
 */
export function convertNumberBase(raw: string, fromBase: 2 | 8 | 10 | 16, toBase: 2 | 8 | 10 | 16): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const neg = trimmed.startsWith('-');
  let digits = neg || trimmed.startsWith('+') ? trimmed.slice(1) : trimmed;

  if (fromBase === 2 && /^0b/i.test(digits)) digits = digits.slice(2);
  else if (fromBase === 8 && /^0o/i.test(digits)) digits = digits.slice(2);
  else if (fromBase === 16 && /^0x/i.test(digits)) digits = digits.slice(2);

  if (!digits) throw new Error(`Invalid base-${fromBase} integer.`);

  const validators: Record<number, RegExp> = {
    2: /^[01]+$/,
    8: /^[0-7]+$/,
    10: /^[0-9]+$/,
    16: /^[0-9a-fA-F]+$/,
  };
  if (!validators[fromBase].test(digits)) {
    throw new Error(`Invalid base-${fromBase} integer.`);
  }
  let val = BigInt(0);
  const b = BigInt(fromBase);
  for (const ch of digits) {
    val = val * b + BigInt(parseInt(ch, fromBase));
  }
  const out = val.toString(toBase).toUpperCase();
  return neg && val !== BigInt(0) ? `-${out}` : out;
}
