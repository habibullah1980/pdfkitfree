/** Turns decoded sound into MP3, WAV or OGG in the browser. */

export type AudioFormat = 'mp3' | 'wav' | 'ogg';
export const AUDIO_MIME: Record<AudioFormat, string> = { mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg' };

type Progress = (percent: number) => void;
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

export function toInt16(f: Float32Array): Int16Array {
  const out = new Int16Array(f.length);
  for (let i = 0; i < f.length; i++) {
    const s = Math.max(-1, Math.min(1, f[i]));
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return out;
}

/** Reads any sound the browser knows, at the sample rate asked for. */
export async function decodeAudio(buf: ArrayBuffer, sampleRate: number, unreadable: string): Promise<AudioBuffer> {
  const Ctx = window.OfflineAudioContext || (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  if (!Ctx) throw new Error('Your browser cannot process audio. Please try Chrome, Edge, Safari or Firefox.');
  try {
    return await new Ctx(2, 1, sampleRate).decodeAudioData(buf);
  } catch {
    throw new Error(unreadable);
  }
}

export async function encodeMp3(channels: Float32Array[], sampleRate: number, kbps: number, onProgress: Progress = () => {}): Promise<Blob> {
  const { Mp3Encoder } = await import('@breezystack/lamejs');
  const enc = new Mp3Encoder(channels.length, sampleRate, kbps);
  const left = toInt16(channels[0]);
  const right = channels.length > 1 ? toInt16(channels[1]) : undefined;
  const parts: BlobPart[] = [];
  const block = 1152;
  for (let i = 0; i < left.length; i += block) {
    const l = left.subarray(i, i + block);
    const chunk = right ? enc.encodeBuffer(l, right.subarray(i, i + block)) : enc.encodeBuffer(l);
    if (chunk.length) parts.push(new Uint8Array(chunk));
    if (i % (block * 200) === 0) {
      onProgress(Math.round((i / left.length) * 100));
      await tick();
    }
  }
  const end = enc.flush();
  if (end.length) parts.push(new Uint8Array(end));
  return new Blob(parts, { type: AUDIO_MIME.mp3 });
}

/** 16-bit PCM, the kind of WAV every program opens. */
export function encodeWav(channels: Float32Array[], sampleRate: number): Blob {
  const count = channels.length;
  const frames = channels[0].length;
  const size = frames * count * 2;
  const view = new DataView(new ArrayBuffer(44 + size));
  const text = (at: number, s: string) => Array.from(s).forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + size, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, count, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * count * 2, true);
  view.setUint16(32, count * 2, true);
  view.setUint16(34, 16, true);
  text(36, 'data');
  view.setUint32(40, size, true);
  const pcm = channels.map(toInt16);
  for (let i = 0, at = 44; i < frames; i++) for (let c = 0; c < count; c++, at += 2) view.setInt16(at, pcm[c][i], true);
  return new Blob([view.buffer as ArrayBuffer], { type: AUDIO_MIME.wav });
}

/** Opus sound in an OGG file. `audio` has to be at 48,000 Hz. */
async function encodeOgg(audio: AudioBuffer, channelCount: number, kbps: number, onProgress: Progress): Promise<Blob> {
  const mb = await import('mediabunny');
  const config = { codec: 'opus', bitrate: kbps * 1000 } as const;
  if (!(await mb.canEncodeAudio('opus', { numberOfChannels: channelCount, sampleRate: audio.sampleRate, bitrate: config.bitrate }))) {
    throw new Error('This browser cannot make OGG files. Choose MP3 or WAV, or use a current version of Chrome, Edge or Firefox.');
  }
  const target = new mb.BufferTarget();
  const output = new mb.Output({ format: new mb.OggOutputFormat(), target });
  const source = new mb.AudioBufferSource(config);
  output.addAudioTrack(source);
  await output.start();
  const step = audio.sampleRate * 10;
  for (let at = 0; at < audio.length; at += step) {
    const length = Math.min(step, audio.length - at);
    const part = new AudioBuffer({ length, numberOfChannels: channelCount, sampleRate: audio.sampleRate });
    for (let c = 0; c < channelCount; c++) part.copyToChannel(audio.getChannelData(c).subarray(at, at + length), c);
    await source.add(part);
    onProgress(Math.round(((at + length) / audio.length) * 100));
    await tick();
  }
  await output.finalize();
  return new Blob([target.buffer!], { type: AUDIO_MIME.ogg });
}

export async function convertAudio(file: File, format: AudioFormat, kbps: number, onProgress: Progress): Promise<{ blob: Blob; seconds: number }> {
  const audio = await decodeAudio(
    await file.arrayBuffer(),
    format === 'ogg' ? 48000 : 44100,
    'Your browser cannot read the sound in this file. It may be protected, damaged or in a format the browser does not know.'
  );
  const channelCount = Math.min(2, audio.numberOfChannels);
  const channels = Array.from({ length: channelCount }, (_, c) => audio.getChannelData(c));
  const blob =
    format === 'mp3'
      ? await encodeMp3(channels, audio.sampleRate, kbps, onProgress)
      : format === 'wav'
        ? encodeWav(channels, audio.sampleRate)
        : await encodeOgg(audio, channelCount, kbps, onProgress);
  return { blob, seconds: audio.duration };
}

/** "song.wav" -> "song.mp3". A name that would stay the same, or is taken, gets a number. */
export function outputName(name: string, format: AudioFormat, taken: string[]): string {
  const base = name.replace(/\.[^.]+$/, '') || 'audio';
  let out = `${base}.${format}`;
  for (let n = 1; out.toLowerCase() === name.toLowerCase() || taken.includes(out); n++) out = `${base} (${n}).${format}`;
  return out;
}
