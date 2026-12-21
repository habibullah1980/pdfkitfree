import * as yaml from 'js-yaml';
import { XMLBuilder, XMLParser } from 'fast-xml-parser';
import { assertByteLimit, M1A_LIMITS } from './limits';

export type DataFormat = 'json' | 'yaml' | 'xml';

const MAX_YAML_ALIASES = 50;

/**
 * Mitigates YAML billion-laughs alias expansion bombs by capping anchor/alias tokens
 * before passing untrusted input to js-yaml.
 */
function assertSafeYamlAliases(input: string): void {
  const aliases = input.match(/(?:^|\s)\*[A-Za-z0-9_-]+/gm);
  if (aliases && aliases.length > MAX_YAML_ALIASES) {
    throw new Error(`YAML contains ${aliases.length} aliases, exceeding the safety limit of ${MAX_YAML_ALIASES}.`);
  }
}

export function convertDataFormat(input: string, from: DataFormat, to: DataFormat): string {
  assertByteLimit(input, M1A_LIMITS.FORMAT_CONVERTER_BYTES, 'Input');
  let obj: unknown;
  if (from === 'json') {
    obj = JSON.parse(input);
  } else if (from === 'yaml') {
    assertSafeYamlAliases(input);
    obj = yaml.load(input);
  } else {
    const parser = new XMLParser({
      ignoreAttributes: false,
      processEntities: false,
    });
    obj = parser.parse(input);
  }

  if (to === 'json') return JSON.stringify(obj, null, 2);
  if (to === 'yaml') return yaml.dump(obj, { noRefs: true, lineWidth: 100 });
  const builder = new XMLBuilder({ ignoreAttributes: false, format: true });
  return builder.build(typeof obj === 'object' && obj !== null ? obj : { root: obj });
}
