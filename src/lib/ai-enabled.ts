/**
 * True when the server has an AI key. Read on the server only; pages pass the
 * boolean on, never the key itself.
 */
export function isAiEnabled(): boolean {
  return Boolean(process.env.AI_API_KEY || process.env.OPENAI_API_KEY);
}
