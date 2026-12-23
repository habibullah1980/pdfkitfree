/** Size of the font used when the text fits: a tenth of the page's shorter side. */
const BASE_RATIO = 1 / 10;
/** The text may cover at most this share of the page along the diagonal. */
const MAX_SPAN = 0.85;
/** Rough height of capital letters compared with the font size. */
const CAP_HEIGHT = 0.7;

/**
 * Centres a 45 degree watermark on the page. Long text gets a smaller font so
 * it is not cut off at the edges. `widthAtSize` measures the text.
 */
export function watermarkPlacement(pageW: number, pageH: number, widthAtSize: (size: number) => number) {
  const shortSide = Math.min(pageW, pageH);
  const base = shortSide * BASE_RATIO;
  const maxLength = shortSide * MAX_SPAN * Math.SQRT2;
  // Width and cap height both take room across the page once the text is turned.
  const size = base * Math.min(1, maxLength / (widthAtSize(base) + base * CAP_HEIGHT));
  const halfW = widthAtSize(size) / 2;
  const halfH = (size * CAP_HEIGHT) / 2;
  const c = Math.SQRT1_2;
  return { size, x: pageW / 2 - c * halfW + c * halfH, y: pageH / 2 - c * halfW - c * halfH };
}
