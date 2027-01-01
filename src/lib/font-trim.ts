/**
 * Clears the outlines of all glyphs that a document does not use, in place. The font keeps
 * its length and glyph numbers, and the cleared parts take almost no room once compressed.
 *
 * pdf-lib can also write a smaller font itself ({ subset: true }), but for the Noto fonts
 * that drops letters: they are missing on the page although the text can be copied.
 */
export function trimFont(font: Uint8Array, usedGlyphs: Iterable<number>): void {
  const view = new DataView(font.buffer, font.byteOffset, font.byteLength);
  const tables = new Map<string, { offset: number; length: number }>();
  for (let i = 0; i < view.getUint16(4); i++) {
    const at = 12 + i * 16;
    tables.set(String.fromCharCode(...Array.from(font.subarray(at, at + 4))), { offset: view.getUint32(at + 8), length: view.getUint32(at + 12) });
  }
  const glyf = tables.get('glyf');
  const loca = tables.get('loca');
  const head = tables.get('head');
  const maxp = tables.get('maxp');
  if (!glyf || !loca || !head || !maxp) return;

  const long = view.getInt16(head.offset + 50) === 1;
  const count = view.getUint16(maxp.offset + 4);
  const start = (g: number) => glyf.offset + (long ? view.getUint32(loca.offset + g * 4) : view.getUint16(loca.offset + g * 2) * 2);

  // Accented letters are often built from other glyphs, which have to stay too.
  const keep = new Set<number>([0]);
  const queue = Array.from(usedGlyphs);
  while (queue.length > 0) {
    const g = queue.pop()!;
    if (g >= count || keep.has(g)) continue;
    keep.add(g);
    let at = start(g);
    if (start(g + 1) === at || view.getInt16(at) >= 0) continue;
    at += 10;
    for (;;) {
      const flags = view.getUint16(at);
      queue.push(view.getUint16(at + 2));
      at += 4 + (flags & 1 ? 4 : 2) + (flags & 0x8 ? 2 : flags & 0x40 ? 4 : flags & 0x80 ? 8 : 0);
      if (!(flags & 0x20)) break;
    }
  }
  for (let g = 0; g < count; g++) if (!keep.has(g)) font.fill(0, start(g), start(g + 1));
  // Shaping tables are not read by PDF programs.
  for (const name of ['GSUB', 'GPOS', 'GDEF']) {
    const t = tables.get(name);
    if (t) font.fill(0, t.offset, t.offset + t.length);
  }
}
