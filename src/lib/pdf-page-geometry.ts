import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFNumber,
  PDFObject,
  PDFPage,
  PDFRef,
  PDFStream,
  PDFString,
  StandardFonts,
  concatTransformationMatrix,
  drawObject,
  popGraphicsState,
  pushGraphicsState,
} from 'pdf-lib';

export interface PageBox {
  left: number;
  bottom: number;
  right: number;
  top: number;
}

/** Maps a point in the old page to the new one: x' = x * sx + tx, y' = y * sy + ty. */
interface PageTransform {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
}

const FLAG_HIDDEN = 1 << 1;
const FLAG_NO_VIEW = 1 << 5;

function toBox(x1: number, y1: number, x2: number, y2: number): PageBox {
  return {
    left: Math.min(x1, x2),
    bottom: Math.min(y1, y2),
    right: Math.max(x1, x2),
    top: Math.max(y1, y2),
  };
}

function intersect(a: PageBox, b: PageBox): PageBox | null {
  const box = {
    left: Math.max(a.left, b.left),
    bottom: Math.max(a.bottom, b.bottom),
    right: Math.min(a.right, b.right),
    top: Math.min(a.top, b.top),
  };
  return box.right > box.left && box.top > box.bottom ? box : null;
}

/** The part of the page people see: the crop box, limited to the media box (before rotation). */
export function getVisibleBox(page: PDFPage): PageBox {
  const m = page.getMediaBox();
  const c = page.getCropBox();
  const media = toBox(m.x, m.y, m.x + m.width, m.y + m.height);
  return intersect(media, toBox(c.x, c.y, c.x + c.width, c.y + c.height)) ?? media;
}

export function getPageRotation(page: PDFPage): number {
  return ((page.getRotation().angle % 360) + 360) % 360;
}

/* ------------------------------------------------------------------ */
/* Annotations and form fields                                        */
/* ------------------------------------------------------------------ */

function readNumbers(array: PDFArray | undefined): number[] | null {
  if (!array) return null;
  const out: number[] = [];
  for (let i = 0; i < array.size(); i++) {
    const n = array.lookup(i);
    if (!(n instanceof PDFNumber)) return null;
    out.push(n.asNumber());
  }
  return out;
}

function getArray(dict: PDFDict, key: string): PDFArray | undefined {
  const value = dict.lookup(PDFName.of(key));
  return value instanceof PDFArray ? value : undefined;
}

function getRect(annot: PDFDict): PageBox | null {
  const n = readNumbers(getArray(annot, 'Rect'));
  return n && n.length === 4 ? toBox(n[0], n[1], n[2], n[3]) : null;
}

function getFlags(annot: PDFDict): number {
  const f = annot.lookup(PDFName.of('F'));
  return f instanceof PDFNumber ? f.asNumber() : 0;
}

function isWidget(annot: PDFDict): boolean {
  return annot.lookup(PDFName.of('Subtype')) === PDFName.of('Widget');
}

function getAnnotations(page: PDFPage): PDFDict[] {
  const annots = page.node.Annots();
  if (!annots) return [];
  const out: PDFDict[] = [];
  for (let i = 0; i < annots.size(); i++) {
    const annot = annots.lookup(i);
    if (annot instanceof PDFDict) out.push(annot);
  }
  return out;
}

function getInherited(dict: PDFDict, key: string): PDFObject | undefined {
  let node: PDFObject | undefined = dict;
  for (let depth = 0; node instanceof PDFDict && depth < 32; depth++) {
    const value = node.lookup(PDFName.of(key));
    if (value) return value;
    node = node.lookup(PDFName.of('Parent'));
  }
  return undefined;
}

function getAcroForm(doc: PDFDocument): PDFDict | undefined {
  const form = doc.catalog.lookup(PDFName.of('AcroForm'));
  return form instanceof PDFDict ? form : undefined;
}

/** Number of visible form fields; the buttons of one radio group count once. */
export function countFormFields(doc: PDFDocument): number {
  const fields = new Set<PDFDict>();
  for (const page of doc.getPages()) {
    for (const annot of getAnnotations(page)) {
      if (!isWidget(annot) || getFlags(annot) & (FLAG_HIDDEN | FLAG_NO_VIEW)) continue;
      const parent = annot.lookup(PDFName.of('Parent'));
      fields.add(!annot.has(PDFName.of('T')) && parent instanceof PDFDict ? parent : annot);
    }
  }
  return fields.size;
}

/** The matrix a viewer uses to place an appearance stream inside the annotation rectangle. */
function getAppearanceTransform(stream: PDFStream, rect: PageBox): PageTransform | null {
  const b = readNumbers(getArray(stream.dict, 'BBox'));
  if (!b || b.length !== 4) return null;
  const m = readNumbers(getArray(stream.dict, 'Matrix')) ?? [1, 0, 0, 1, 0, 0];
  if (m.length !== 6) return null;
  const xs: number[] = [];
  const ys: number[] = [];
  for (const x of [b[0], b[2]]) {
    for (const y of [b[1], b[3]]) {
      xs.push(m[0] * x + m[2] * y + m[4]);
      ys.push(m[1] * x + m[3] * y + m[5]);
    }
  }
  const left = Math.min(...xs);
  const bottom = Math.min(...ys);
  const width = Math.max(...xs) - left;
  const height = Math.max(...ys) - bottom;
  if (!(width > 0) || !(height > 0)) return null;
  const sx = (rect.right - rect.left) / width;
  const sy = (rect.top - rect.bottom) / height;
  return { sx, sy, tx: rect.left - left * sx, ty: rect.bottom - bottom * sy };
}

/** Wraps an appearance so that only the part inside `clip` is painted. */
function clipAppearance(doc: PDFDocument, ref: PDFRef, rect: PageBox, clip: PageBox): PDFRef | null {
  const stream = doc.context.lookup(ref);
  if (!(stream instanceof PDFStream)) return null;
  const t = getAppearanceTransform(stream, rect);
  if (!t) return null;
  const wrapper = doc.context.formXObject(
    [
      pushGraphicsState(),
      concatTransformationMatrix(t.sx, 0, 0, t.sy, t.tx, t.ty),
      drawObject('Clipped'),
      popGraphicsState(),
    ],
    {
      BBox: [clip.left, clip.bottom, clip.right, clip.top],
      Resources: { XObject: { Clipped: ref } },
    }
  );
  return doc.context.register(wrapper);
}

function clipAnnotation(doc: PDFDocument, annot: PDFDict, rect: PageBox, clip: PageBox) {
  const appearances = annot.lookup(PDFName.of('AP'));
  if (appearances instanceof PDFDict) {
    const clipped = doc.context.obj({});
    for (const [key, value] of appearances.entries()) {
      const target = appearances.lookup(key);
      if (value instanceof PDFRef && target instanceof PDFStream) {
        clipped.set(key, clipAppearance(doc, value, rect, clip) ?? value);
      } else if (target instanceof PDFDict) {
        const states = doc.context.obj({});
        for (const [state, ref] of target.entries()) {
          states.set(state, (ref instanceof PDFRef && clipAppearance(doc, ref, rect, clip)) || ref);
        }
        clipped.set(key, states);
      }
    }
    annot.set(PDFName.of('AP'), clipped);
  }
  annot.set(PDFName.of('Rect'), doc.context.obj([clip.left, clip.bottom, clip.right, clip.top]));
}

function transformPoints(doc: PDFDocument, array: PDFArray, t: PageTransform): PDFArray {
  const n = readNumbers(array);
  if (!n) return array;
  return doc.context.obj(n.map((v, i) => (i % 2 === 0 ? v * t.sx + t.tx : v * t.sy + t.ty)));
}

/** Text typed later uses the size in /DA, so it has to shrink or grow with the page. */
function scaleFieldFont(doc: PDFDocument, annot: PDFDict, scale: number) {
  const da = getInherited(annot, 'DA') ?? getAcroForm(doc)?.lookup(PDFName.of('DA'));
  if (!(da instanceof PDFString || da instanceof PDFHexString)) return;
  const scaled = da
    .decodeText()
    .replace(/([\d.]+)(\s+Tf)/g, (_, size: string, op: string) => `${Number((Number(size) * scale).toFixed(3))}${op}`);
  annot.set(PDFName.of('DA'), PDFHexString.fromText(scaled));
}

function transformAnnotation(doc: PDFDocument, annot: PDFDict, visible: PageBox, t: PageTransform) {
  const subtype = annot.lookup(PDFName.of('Subtype'));
  const rect = getRect(annot);
  if (rect && subtype !== PDFName.of('Popup')) {
    const hasArea = rect.right > rect.left && rect.top > rect.bottom;
    const shown = intersect(rect, visible);
    if (hasArea && !shown) {
      annot.set(PDFName.of('F'), PDFNumber.of(getFlags(annot) | FLAG_HIDDEN));
    } else if (
      shown &&
      (shown.left > rect.left || shown.bottom > rect.bottom || shown.right < rect.right || shown.top < rect.top)
    ) {
      clipAnnotation(doc, annot, rect, shown);
    }
  }

  for (const key of ['Rect', 'QuadPoints', 'Vertices', 'L', 'CL']) {
    const array = getArray(annot, key);
    if (array) annot.set(PDFName.of(key), transformPoints(doc, array, t));
  }
  const ink = getArray(annot, 'InkList');
  if (ink) {
    for (let i = 0; i < ink.size(); i++) {
      const stroke = ink.lookup(i);
      if (stroke instanceof PDFArray) ink.set(i, transformPoints(doc, stroke, t));
    }
  }
  const inset = readNumbers(getArray(annot, 'RD'));
  if (inset) {
    annot.set(PDFName.of('RD'), doc.context.obj(inset.map((v, i) => v * (i % 2 === 0 ? t.sx : t.sy))));
  }
  if (subtype === PDFName.of('Widget') || subtype === PDFName.of('FreeText')) {
    scaleFieldFont(doc, annot, Math.min(t.sx, t.sy));
  }
}

/** Bookmarks and links store positions on the page, for example [page /XYZ left top zoom]. */
function transformDestinations(doc: PDFDocument, transforms: Map<PDFRef, PageTransform>) {
  const axes: Record<string, Array<'x' | 'y'>> = {
    XYZ: ['x', 'y'],
    FitH: ['y'],
    FitBH: ['y'],
    FitV: ['x'],
    FitBV: ['x'],
    FitR: ['x', 'y', 'x', 'y'],
  };
  const visit = (object: PDFObject) => {
    if (object instanceof PDFStream) {
      visit(object.dict);
    } else if (object instanceof PDFDict) {
      object.values().forEach(visit);
    } else if (object instanceof PDFArray) {
      const target = object.size() >= 3 ? object.get(0) : undefined;
      const type = target instanceof PDFRef ? object.get(1) : undefined;
      const t = target instanceof PDFRef ? transforms.get(target) : undefined;
      const order = t && type instanceof PDFName ? axes[type.decodeText()] : undefined;
      if (t && order) {
        order.forEach((axis, i) => {
          const value = object.size() > i + 2 ? object.get(i + 2) : undefined;
          if (!(value instanceof PDFNumber)) return;
          const n = value.asNumber();
          object.set(i + 2, PDFNumber.of(axis === 'x' ? n * t.sx + t.tx : n * t.sy + t.ty));
        });
        return;
      }
      object.asArray().forEach(visit);
    }
  };
  for (const [, object] of doc.context.enumerateIndirectObjects()) visit(object);
}

/* ------------------------------------------------------------------ */
/* Resize in place                                                    */
/* ------------------------------------------------------------------ */

/**
 * Gives every page the target size as seen on screen, keeping form fields, links, comments and
 * bookmarks. The old content is clipped to the visible box, so cropped parts stay hidden even
 * where the new page has empty margins.
 */
export async function resizePagesInPlace(
  doc: PDFDocument,
  targetWidth: number,
  targetHeight: number,
  fitMode: 'fit' | 'stretch'
) {
  const transforms = new Map<PDFRef, PageTransform>();
  const annotations = new Set<PDFDict>();
  const oldContents = new Set<PDFRef>();

  for (const page of doc.getPages()) {
    if (transforms.has(page.ref)) continue;
    const box = getVisibleBox(page);
    const boxW = box.right - box.left;
    const boxH = box.top - box.bottom;
    // The page keeps its rotation, so a sideways page needs the target the other way round.
    const swapped = getPageRotation(page) % 180 === 90;
    const pageW = swapped ? targetHeight : targetWidth;
    const pageH = swapped ? targetWidth : targetHeight;
    const scale = Math.min(pageW / boxW, pageH / boxH);
    const sx = fitMode === 'fit' ? scale : pageW / boxW;
    const sy = fitMode === 'fit' ? scale : pageH / boxH;
    const drawX = (pageW - boxW * sx) / 2;
    const drawY = (pageH - boxH * sy) / 2;
    const transform = { sx, sy, tx: drawX - box.left * sx, ty: drawY - box.bottom * sy };
    transforms.set(page.ref, transform);

    const contents = page.node.get(PDFName.of('Contents'));
    if (page.node.Contents()) {
      const embedded = await doc.embedPage(page, box);
      await embedded.embed();
      if (contents instanceof PDFRef) oldContents.add(contents);
      const list = page.node.lookup(PDFName.of('Contents'));
      if (list instanceof PDFArray) {
        list.asArray().forEach((item) => item instanceof PDFRef && oldContents.add(item));
      }
      page.node.delete(PDFName.of('Contents'));
      page.node.set(PDFName.of('Resources'), doc.context.obj({ Font: {}, XObject: {}, ExtGState: {} }));
      page.drawPage(embedded, { x: drawX, y: drawY, width: boxW * sx, height: boxH * sy });
    }

    page.setMediaBox(0, 0, pageW, pageH);
    page.setCropBox(0, 0, pageW, pageH);
    for (const key of ['BleedBox', 'TrimBox', 'ArtBox', 'UserUnit', 'Thumb']) {
      page.node.delete(PDFName.of(key));
    }

    for (const annot of getAnnotations(page)) {
      if (annotations.has(annot)) continue;
      annotations.add(annot);
      transformAnnotation(doc, annot, box, transform);
    }
  }

  // Pages can share a content stream, so the originals go only once every page has been copied.
  oldContents.forEach((ref) => doc.context.delete(ref));
  transformDestinations(doc, transforms);
  // XFA is a second copy of the form with its own layout, which would override the new positions.
  getAcroForm(doc)?.delete(PDFName.of('XFA'));
}

/* ------------------------------------------------------------------ */
/* Flatten form fields                                                */
/* ------------------------------------------------------------------ */

function getNormalAppearance(annot: PDFDict): PDFRef | null {
  const appearances = annot.lookup(PDFName.of('AP'));
  if (!(appearances instanceof PDFDict)) return null;
  const key = PDFName.of('N');
  const normal = appearances.lookup(key);
  if (normal instanceof PDFStream) {
    const ref = appearances.get(key);
    return ref instanceof PDFRef ? ref : null;
  }
  const state = annot.lookup(PDFName.of('AS'));
  if (!(normal instanceof PDFDict) || !(state instanceof PDFName)) return null;
  const ref = normal.get(state);
  return ref instanceof PDFRef ? ref : null;
}

/** Fields filled in by some programs hold a value but no picture of it, so one has to be made. */
async function createMissingAppearances(doc: PDFDocument) {
  const missing = doc.getPages().some((page) =>
    getAnnotations(page).some((a) => isWidget(a) && !a.has(PDFName.of('AP')) && getInherited(a, 'V'))
  );
  if (!missing) return;
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (const field of doc.getForm().getFields()) {
    if (!field.needsAppearancesUpdate()) continue;
    try {
      field.defaultUpdateAppearances(font);
    } catch {
      throw new Error(
        `The text in the form field "${field.getName()}" can't be drawn here. Open the PDF, print it to a new PDF, and use that copy.`
      );
    }
  }
}

/** Draws form fields onto their pages as plain content, showing what is filled in. */
export async function flattenFormFields(doc: PDFDocument) {
  if (countFormFields(doc) === 0) return;
  await createMissingAppearances(doc);
  for (const page of doc.getPages()) {
    for (const annot of getAnnotations(page)) {
      if (!isWidget(annot) || getFlags(annot) & (FLAG_HIDDEN | FLAG_NO_VIEW)) continue;
      const rect = getRect(annot);
      const ref = getNormalAppearance(annot);
      const stream = ref && doc.context.lookup(ref);
      if (!rect || !ref || !(stream instanceof PDFStream)) continue;
      const t = getAppearanceTransform(stream, rect);
      if (!t) continue;
      const name = page.node.newXObject('Field', ref);
      page.pushOperators(
        pushGraphicsState(),
        concatTransformationMatrix(t.sx, 0, 0, t.sy, t.tx, t.ty),
        drawObject(name),
        popGraphicsState()
      );
    }
  }
}
