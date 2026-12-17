import { assertByteLimit, M1A_LIMITS } from './limits';

export function analyzeTextStats(text: string): {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  lines: number;
} {
  assertByteLimit(text, M1A_LIMITS.TEXT_BYTES, 'Text input');
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lines = text ? text.split(/\r?\n/).length : 0;
  return {
    characters: text.length,
    charactersNoSpaces: text.replace(/\s/g, '').length,
    words,
    lines,
  };
}
