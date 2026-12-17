import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import { assertByteLimit, M1A_LIMITS } from './limits';

export function convertHtmlToMarkdown(html: string): string {
  assertByteLimit(html, M1A_LIMITS.HTML_TO_MD_BYTES, 'HTML input');
  const td = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' });
  td.use(gfm);
  return td.turndown(html);
}
