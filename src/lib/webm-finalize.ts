/**
 * MediaRecorder writes WebM as a live stream: the header has no length and there is no seek index.
 * Browsers then report the length as Infinity, and other tools refuse the file. This rewrites the
 * container (the recorded audio and video are copied untouched) with a length and an index.
 */

const ID = {
  EBML: 0x1a45dfa3,
  SEGMENT: 0x18538067,
  INFO: 0x1549a966,
  TIMECODE_SCALE: 0x2ad7b1,
  DURATION: 0x4489,
  TRACKS: 0x1654ae6b,
  TRACK_ENTRY: 0xae,
  TRACK_NUMBER: 0xd7,
  TRACK_TYPE: 0x83,
  CLUSTER: 0x1f43b675,
  CLUSTER_TIME: 0xe7,
  SIMPLE_BLOCK: 0xa3,
  BLOCK_GROUP: 0xa0,
  BLOCK: 0xa1,
  BLOCK_DURATION: 0x9b,
  REFERENCE_BLOCK: 0xfb,
  CUES: 0x1c53bb6b,
  SEEK_HEAD: 0x114d9b74,
  TAGS: 0x1254c367,
  CHAPTERS: 0x1043a770,
  ATTACHMENTS: 0x1941a469,
} as const;

const TOP_LEVEL = new Set<number>([
  ID.INFO, ID.TRACKS, ID.CLUSTER, ID.CUES, ID.SEEK_HEAD, ID.TAGS, ID.CHAPTERS, ID.ATTACHMENTS, ID.SEGMENT, ID.EBML,
]);

interface Element {
  id: number;
  start: number;
  dataStart: number;
  /** End of the data; for an element of unknown size, the end of its parent. */
  end: number;
  unknownSize: boolean;
}

function vintLength(firstByte: number): number {
  for (let n = 1; n <= 8; n++) if (firstByte & (0x80 >> (n - 1))) return n;
  return 0;
}

/** Returns null when the element is malformed or runs past `limit`. */
function readElement(buf: Uint8Array, start: number, limit: number): Element | null {
  if (start >= limit) return null;
  const idLen = vintLength(buf[start]);
  if (idLen === 0 || idLen > 4 || start + idLen >= limit) return null;
  let id = 0;
  for (let i = 0; i < idLen; i++) id = id * 256 + buf[start + i];

  const sizeAt = start + idLen;
  const sizeLen = vintLength(buf[sizeAt]);
  if (sizeLen === 0 || sizeAt + sizeLen > limit) return null;
  let size = buf[sizeAt] & (0xff >> sizeLen);
  let unknownSize = size === 0xff >> sizeLen;
  for (let i = 1; i < sizeLen; i++) {
    size = size * 256 + buf[sizeAt + i];
    if (buf[sizeAt + i] !== 0xff) unknownSize = false;
  }
  const dataStart = sizeAt + sizeLen;
  if (unknownSize) return { id, start, dataStart, end: limit, unknownSize };
  if (dataStart + size > limit) return null;
  return { id, start, dataStart, end: dataStart + size, unknownSize };
}

function readChildren(buf: Uint8Array, start: number, end: number): Element[] {
  const out: Element[] = [];
  let pos = start;
  while (pos < end) {
    const el = readElement(buf, pos, end);
    if (!el) break;
    out.push(el);
    pos = el.end;
  }
  return out;
}

function readUint(buf: Uint8Array, el: Element): number {
  let v = 0;
  for (let i = el.dataStart; i < el.end; i++) v = v * 256 + buf[i];
  return v;
}

function idBytes(id: number): number[] {
  const out: number[] = [];
  for (let v = id; v > 0; v = Math.floor(v / 256)) out.unshift(v % 256);
  return out;
}

function uint8Bytes(value: number): number[] {
  const out = new Array<number>(8).fill(0);
  for (let i = 7, v = value; i >= 0 && v > 0; i--, v = Math.floor(v / 256)) out[i] = v % 256;
  return out;
}

/** Element header with the size always stored in 8 bytes, so sizes never change the layout. */
function header(id: number, size: number): number[] {
  const sizeBytes = uint8Bytes(size);
  sizeBytes[0] = 0x01;
  return [...idBytes(id), ...sizeBytes];
}

function element(id: number, data: ArrayLike<number>): number[] {
  return [...header(id, data.length), ...Array.from(data)];
}

function float64Bytes(value: number): number[] {
  const view = new DataView(new ArrayBuffer(8));
  view.setFloat64(0, value);
  return Array.from(new Uint8Array(view.buffer));
}

interface Cluster {
  dataStart: number;
  dataEnd: number;
  /** Time of the first video keyframe, in timecode units. */
  keyframeTime: number | null;
}

interface TrackTiming {
  lastTime: number;
  /** Stored length of the last block, or 0 when the file does not give one. */
  lastDuration: number;
  /** Shortest time between two blocks, used as the length of the last one. */
  frameTime: number;
}

/**
 * Returns the parts of the rewritten file, or null when the input is not a WebM recording
 * this function understands.
 */
export function finalizeWebm(buf: Uint8Array): { parts: Uint8Array[]; durationSec: number } | null {
  const ebml = readElement(buf, 0, buf.length);
  if (!ebml || ebml.id !== ID.EBML || ebml.unknownSize) return null;
  const segment = readElement(buf, ebml.end, buf.length);
  if (!segment || segment.id !== ID.SEGMENT) return null;

  let info: Element | null = null;
  let tracks: Element | null = null;
  const clusters: Cluster[] = [];
  const timings = new Map<number, TrackTiming>();
  let videoTrack = -1;

  let pos = segment.dataStart;
  while (pos < segment.end) {
    const el = readElement(buf, pos, segment.end);
    if (!el) break;
    if (el.id === ID.INFO) info = el;
    if (el.id === ID.TRACKS) {
      tracks = el;
      for (const entry of readChildren(buf, el.dataStart, el.end)) {
        if (entry.id !== ID.TRACK_ENTRY) continue;
        const fields = readChildren(buf, entry.dataStart, entry.end);
        const type = fields.find((f) => f.id === ID.TRACK_TYPE);
        const number = fields.find((f) => f.id === ID.TRACK_NUMBER);
        if (type && number && readUint(buf, type) === 1 && videoTrack < 0) videoTrack = readUint(buf, number);
      }
    }
    if (el.id !== ID.CLUSTER) {
      if (el.unknownSize) return null;
      pos = el.end;
      continue;
    }

    const cluster: Cluster = { dataStart: el.dataStart, dataEnd: el.dataStart, keyframeTime: null };
    let clusterTime = 0;
    let child = el.dataStart;
    while (child < el.end) {
      const c = readElement(buf, child, el.end);
      if (!c || (el.unknownSize && TOP_LEVEL.has(c.id))) break;
      if (c.id === ID.CLUSTER_TIME) clusterTime = readUint(buf, c);

      let block: Element | null = null;
      let isKeyframe = false;
      let duration = 0;
      if (c.id === ID.SIMPLE_BLOCK) {
        block = c;
      } else if (c.id === ID.BLOCK_GROUP) {
        const group = readChildren(buf, c.dataStart, c.end);
        block = group.find((g) => g.id === ID.BLOCK) ?? null;
        isKeyframe = !group.some((g) => g.id === ID.REFERENCE_BLOCK);
        const durationEl = group.find((g) => g.id === ID.BLOCK_DURATION);
        if (durationEl) duration = readUint(buf, durationEl);
      }
      if (block) {
        const trackLen = vintLength(buf[block.dataStart]);
        const at = block.dataStart + trackLen;
        let track = buf[block.dataStart] & (0xff >> trackLen);
        for (let i = 1; i < trackLen; i++) track = track * 256 + buf[block.dataStart + i];
        const relative = ((buf[at] << 8) | buf[at + 1]) << 16 >> 16;
        const time = clusterTime + relative;
        if (c.id === ID.SIMPLE_BLOCK) isKeyframe = (buf[at + 2] & 0x80) !== 0;

        const prev = timings.get(track);
        const gap = prev ? Math.max(0, time - prev.lastTime) : 0;
        timings.set(track, {
          lastTime: Math.max(prev?.lastTime ?? 0, time),
          lastDuration: duration,
          frameTime: gap > 0 ? Math.min(gap, prev?.frameTime ?? Infinity) : prev?.frameTime ?? Infinity,
        });
        if (track === videoTrack && isKeyframe && cluster.keyframeTime === null) cluster.keyframeTime = time;
      }
      cluster.dataEnd = c.end;
      child = c.end;
    }
    if (cluster.dataEnd > cluster.dataStart) clusters.push(cluster);
    // A known-size cluster that could not be read to its end means a cut-off file.
    pos = el.unknownSize ? child : el.end;
    if (el.unknownSize && child < el.end && !readElement(buf, child, el.end)) break;
  }

  if (!info || !tracks || clusters.length === 0) return null;
  const infoFields = readChildren(buf, info.dataStart, info.end);
  const scaleEl = infoFields.find((f) => f.id === ID.TIMECODE_SCALE);
  const scaleNs = scaleEl ? readUint(buf, scaleEl) : 1_000_000;
  if (!(scaleNs > 0)) return null;
  const longestFrame = 100_000_000 / scaleNs; // 0.1 s, for tracks with one block or long pauses
  const durationUnits = Math.max(
    ...Array.from(timings.values(), (t) => t.lastTime + (t.lastDuration || Math.min(t.frameTime, longestFrame)))
  );
  if (!(durationUnits > 0)) return null;

  const infoData: number[] = [];
  for (const f of infoFields) {
    if (f.id !== ID.DURATION) infoData.push(...Array.from(buf.subarray(f.start, f.end)));
  }
  infoData.push(...element(ID.DURATION, float64Bytes(durationUnits)));
  const infoBytes = element(ID.INFO, infoData);
  const tracksBytes = Array.from(buf.subarray(tracks.start, tracks.end));

  const buildCues = (firstClusterAt: number): number[] => {
    const points: number[] = [];
    let at = firstClusterAt;
    for (const c of clusters) {
      if (c.keyframeTime !== null) {
        const position = [
          ...element(0xf7, uint8Bytes(videoTrack)), // CueTrack
          ...element(0xf1, uint8Bytes(at)), // CueClusterPosition, counted from the segment data
        ];
        points.push(
          ...element(0xbb, [...element(0xb3, uint8Bytes(c.keyframeTime)), ...element(0xb7, position)])
        );
      }
      at += header(ID.CLUSTER, 0).length + (c.dataEnd - c.dataStart);
    }
    return points.length > 0 ? element(ID.CUES, points) : [];
  };

  // Every number has a fixed width, so the index has the same size whatever offsets it holds.
  const cuesSize = buildCues(0).length;
  const clustersAt = infoBytes.length + tracksBytes.length + cuesSize;
  const cues = buildCues(clustersAt);

  const clusterParts: Uint8Array[] = [];
  let segmentSize = clustersAt;
  for (const c of clusters) {
    const head = new Uint8Array(header(ID.CLUSTER, c.dataEnd - c.dataStart));
    const body = buf.subarray(c.dataStart, c.dataEnd);
    clusterParts.push(head, body);
    segmentSize += head.length + body.length;
  }

  return {
    parts: [
      buf.subarray(ebml.start, ebml.end),
      new Uint8Array([...header(ID.SEGMENT, segmentSize), ...infoBytes, ...tracksBytes, ...cues]),
      ...clusterParts,
    ],
    durationSec: (durationUnits * scaleNs) / 1e9,
  };
}

/** Adds a length and seek index to a MediaRecorder WebM. Any other file is returned as it is. */
export async function finalizeRecording(blob: Blob): Promise<Blob> {
  if (!blob.type.startsWith('video/webm')) return blob;
  const result = finalizeWebm(new Uint8Array(await blob.arrayBuffer()));
  return result ? new Blob(result.parts as BlobPart[], { type: blob.type }) : blob;
}
