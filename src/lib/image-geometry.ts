import type { DecodedImage } from '@/lib/image-decode';

/** Crop boxes and turning, in pixels of the picture. */

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Size {
  w: number;
  h: number;
}
/** Which sides a handle moves: "nw" is the top left corner, "e" the right side. */
export type Handle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function moveRect(r: Rect, dx: number, dy: number, bounds: Size): Rect {
  return { ...r, x: clamp(r.x + dx, 0, bounds.w - r.w), y: clamp(r.y + dy, 0, bounds.h - r.h) };
}

/** The biggest box with this shape (width / height) that has the same centre and stays inside. */
export function fitRatio(r: Rect, ratio: number, bounds: Size): Rect {
  let w = Math.max(r.w, r.h * ratio);
  w = Math.min(w, bounds.w, bounds.h * ratio);
  const h = w / ratio;
  return { w, h, x: clamp(r.x + r.w / 2 - w / 2, 0, bounds.w - w), y: clamp(r.y + r.h / 2 - h / 2, 0, bounds.h - h) };
}

/** Drags a handle by dx, dy. The opposite side or corner stays where it is. */
export function resizeRect(r: Rect, handle: Handle, dx: number, dy: number, bounds: Size, ratio: number | null, min = 8): Rect {
  const west = handle.includes('w');
  const north = handle.includes('n');
  const sideways = west || handle.includes('e');
  const upright = north || handle.includes('s');
  const smallest = Math.min(min, bounds.w, bounds.h);
  const right = r.x + r.w;
  const bottom = r.y + r.h;
  const roomW = west ? right : bounds.w - r.x;
  const roomH = north ? bottom : bounds.h - r.y;
  let w = sideways ? clamp(r.w + (west ? -dx : dx), smallest, roomW) : r.w;
  let h = upright ? clamp(r.h + (north ? -dy : dy), smallest, roomH) : r.h;
  if (!ratio) return { x: west ? right - w : r.x, y: north ? bottom - h : r.y, w, h };

  // With a fixed shape one direction leads, and a side handle grows evenly to both sides.
  const wanted = sideways && upright ? Math.max(w, h * ratio) : sideways ? w : h * ratio;
  const midX = r.x + r.w / 2;
  const midY = r.y + r.h / 2;
  const limitW = sideways ? roomW : 2 * Math.min(midX, bounds.w - midX);
  const limitH = upright ? roomH : 2 * Math.min(midY, bounds.h - midY);
  w = Math.min(Math.max(wanted, smallest, smallest * ratio), limitW, limitH * ratio);
  h = w / ratio;
  return { x: !sideways ? midX - w / 2 : west ? right - w : r.x, y: !upright ? midY - h / 2 : north ? bottom - h : r.y, w, h };
}

/** Whole pixels, inside the picture. */
export function roundRect(r: Rect, bounds: Size): Rect {
  const x = clamp(Math.round(r.x), 0, bounds.w - 1);
  const y = clamp(Math.round(r.y), 0, bounds.h - 1);
  return { x, y, w: clamp(Math.round(r.w), 1, bounds.w - x), h: clamp(Math.round(r.h), 1, bounds.h - y) };
}

export interface Turn {
  /** Quarter turns to the right, 0 to 3. */
  quarters: number;
  flipX: boolean;
  flipY: boolean;
  /** Extra degrees, -45 to 45, to straighten. */
  angle: number;
}

/** The largest upright box, without empty corners, inside a w × h picture turned by `degrees`. */
export function insideTurned({ w, h }: Size, degrees: number): Size {
  const a = (Math.abs(degrees) * Math.PI) / 180;
  if (a === 0) return { w, h };
  const [sin, cos] = [Math.sin(a), Math.cos(a)];
  const long = Math.max(w, h);
  const short = Math.min(w, h);
  // Very long pictures touch only the long sides; others touch all four.
  if (short <= 2 * sin * cos * long || Math.abs(sin - cos) < 1e-9) {
    const half = short / 2;
    return w >= h ? { w: half / sin, h: half / cos } : { w: half / cos, h: half / sin };
  }
  const cos2 = cos * cos - sin * sin;
  return { w: (w * cos - h * sin) / cos2, h: (h * cos - w * sin) / cos2 };
}

export function turnedSize(img: Size, t: Turn): Size {
  const base = t.quarters % 2 ? { w: img.h, h: img.w } : img;
  const inner = insideTurned(base, t.angle);
  return { w: Math.max(1, Math.floor(inner.w)), h: Math.max(1, Math.floor(inner.h)) };
}

/** Draws the turned picture. Flips happen as seen on screen, after the quarter turns. */
export function drawTurned(canvas: HTMLCanvasElement, img: DecodedImage, t: Turn, scale: number, background: string | null) {
  const size = turnedSize({ w: img.width, h: img.height }, t);
  canvas.width = Math.max(1, Math.round(size.w * scale));
  canvas.height = Math.max(1, Math.round(size.h * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser blocked image editing.');
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((t.angle * Math.PI) / 180);
  ctx.scale(t.flipX ? -scale : scale, t.flipY ? -scale : scale);
  ctx.rotate((t.quarters * Math.PI) / 2);
  ctx.drawImage(img.source, -img.width / 2, -img.height / 2);
}
