import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { assertByteLimit, M1A_LIMITS } from './limits';

export interface SanitizerLike {
  sanitize: (dirty: string) => string;
}

export function renderSanitizedMarkdownHtml(md: string, sanitizer?: SanitizerLike): string {
  assertByteLimit(md, M1A_LIMITS.MARKDOWN_BYTES, 'Markdown input');
  const rawHtml = marked.parse(md, { async: false }) as string;
  if (sanitizer) {
    return sanitizer.sanitize(rawHtml);
  }
  if (typeof window !== 'undefined' && typeof DOMPurify.sanitize === 'function') {
    return DOMPurify.sanitize(rawHtml);
  }
  // Never run an ad-hoc regex sanitizer during SSR prerender; client hydration renders DOMPurify output.
  return '';
}
