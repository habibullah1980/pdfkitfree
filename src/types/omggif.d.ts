declare module 'omggif' {
  export interface FrameInfo {
    x: number;
    y: number;
    width: number;
    height: number;
    /** Hundredths of a second. */
    delay: number;
    disposal: number;
    transparent_index: number | null;
  }
  export class GifReader {
    constructor(buf: Uint8Array);
    width: number;
    height: number;
    numFrames(): number;
    /** null when the file does not ask to repeat, 0 for forever. */
    loopCount(): number | null;
    frameInfo(frame: number): FrameInfo;
    /** Leaves transparent pixels as they are. */
    decodeAndBlitFrameRGBA(frame: number, pixels: Uint8Array | Uint8ClampedArray): void;
  }
}
