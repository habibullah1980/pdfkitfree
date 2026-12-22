import { getRotatedVideoDimensions, pickSupportedVideoMimeType } from '@/lib/phase2-tools';

export interface VideoRecordOptions {
  srcUrl: string;
  startSec: number;
  endSec: number;
  rotationDeg?: 0 | 90 | 180 | 270;
  includeAudio: boolean;
  onProgress?: (pct: number) => void;
  signal?: AbortSignal;
}

export interface VideoRecordResult {
  blob: Blob;
  ext: 'webm' | 'mp4';
  mimeType: string;
  audioTrackCount: number;
  width: number;
  height: number;
}

export function seekVideo(video: HTMLVideoElement, timeSec: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const onSeeked = () => {
      clearTimeout(timer);
      video.removeEventListener('seeked', onSeeked);
      resolve();
    };
    const timer = setTimeout(() => {
      video.removeEventListener('seeked', onSeeked);
      reject(new Error('The video stopped responding while seeking.'));
    }, 10000);
    video.addEventListener('seeked', onSeeked);
    video.currentTime = Math.max(0, timeSec);
  });
}

export function loadVideoMetadata(srcUrl: string): Promise<{ duration: number; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.muted = true;
    v.playsInline = true;
    const cleanup = () => {
      v.onloadedmetadata = null;
      v.onerror = null;
      v.removeAttribute('src');
      v.load();
    };
    v.onloadedmetadata = () => {
      const res = {
        duration: Number.isFinite(v.duration) ? v.duration : 0,
        width: v.videoWidth || 0,
        height: v.videoHeight || 0,
      };
      cleanup();
      if (res.width <= 0 || res.height <= 0 || res.duration <= 0) {
        reject(new Error('This video format or codec is not supported by your browser.'));
      } else {
        resolve(res);
      }
    };
    v.onerror = () => {
      cleanup();
      reject(new Error('Could not decode this video file. Ensure it is a valid MP4, WebM, or MOV video.'));
    };
    v.src = srcUrl;
  });
}

/**
 * Renders and records a video segment locally in the browser using Canvas + MediaRecorder.
 * When `includeAudio` is false, zero audio tracks are attached to the output stream.
 */
export async function recordVideoClip(opts: VideoRecordOptions): Promise<VideoRecordResult> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('MediaRecorder is not supported in this browser.');
  }
  const rotation = opts.rotationDeg ?? 0;
  const video = document.createElement('video');
  video.preload = 'auto';
  video.playsInline = true;
  video.crossOrigin = 'anonymous';
  video.muted = !opts.includeAudio;
  video.src = opts.srcUrl;

  await new Promise<void>((resolve, reject) => {
    video.onloadedmetadata = () => resolve();
    video.onerror = () => reject(new Error('Failed to load video for processing.'));
  });

  const srcW = video.videoWidth;
  const srcH = video.videoHeight;
  if (!srcW || !srcH) {
    throw new Error('Video dimensions could not be determined.');
  }

  const outDims =
    rotation === 0
      ? { width: srcW, height: srcH }
      : getRotatedVideoDimensions(srcW, srcH, rotation);

  const canvas = document.createElement('canvas');
  canvas.width = outDims.width;
  canvas.height = outDims.height;
  if (typeof canvas.captureStream !== 'function') {
    throw new Error('Canvas stream capture is not supported in this browser.');
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  const canvasStream = canvas.captureStream(30);
  const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];
  let audioCtx: AudioContext | null = null;
  let audioTrackCount = 0;

  if (opts.includeAudio) {
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        audioCtx = new AC();
        const source = audioCtx.createMediaElementSource(video);
        const dest = audioCtx.createMediaStreamDestination();
        source.connect(dest);
        const aTracks = dest.stream.getAudioTracks();
        if (aTracks.length > 0) {
          combinedTracks.push(...aTracks);
          audioTrackCount = aTracks.length;
        }
      }
    } catch {
      // Video may have no audio track or browser restricted WebAudio capture; continue with video-only.
      audioTrackCount = 0;
    }
  }

  const combinedStream = new MediaStream(combinedTracks);
  const { mimeType, ext } = pickSupportedVideoMimeType();
  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: 2_500_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  await seekVideo(video, opts.startSec);

  const drawFrame = () => {
    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (rotation !== 0) {
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.drawImage(video, -srcW / 2, -srcH / 2, srcW, srcH);
    } else {
      ctx.drawImage(video, 0, 0, srcW, srcH);
    }
    ctx.restore();
  };

  drawFrame();

  const clipSpan = Math.max(0.1, opts.endSec - opts.startSec);

  return new Promise<VideoRecordResult>((resolve, reject) => {
    let rafId = 0;
    let finished = false;

    const cleanup = () => {
      cancelAnimationFrame(rafId);
      video.pause();
      combinedTracks.forEach((t) => t.stop());
      if (audioCtx) {
        void audioCtx.close().catch(() => {});
      }
      video.removeAttribute('src');
      video.load();
    };

    const stopRecording = () => {
      if (finished) return;
      finished = true;
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
    };

    if (opts.signal) {
      opts.signal.addEventListener(
        'abort',
        () => {
          finished = true;
          if (recorder.state !== 'inactive') recorder.stop();
          cleanup();
          reject(new Error('Processing cancelled.'));
        },
        { once: true }
      );
    }

    recorder.onstop = () => {
      cleanup();
      if (opts.signal?.aborted) return;
      const blob = new Blob(chunks, { type: mimeType });
      opts.onProgress?.(100);
      resolve({
        blob,
        ext,
        mimeType,
        audioTrackCount,
        width: outDims.width,
        height: outDims.height,
      });
    };

    recorder.onerror = () => {
      cleanup();
      reject(new Error('Browser video recording failed.'));
    };

    const tick = () => {
      if (finished || opts.signal?.aborted) return;
      drawFrame();
      const elapsed = Math.max(0, video.currentTime - opts.startSec);
      opts.onProgress?.(Math.min(99, Math.round((elapsed / clipSpan) * 100)));
      if (video.currentTime >= opts.endSec || video.ended) {
        stopRecording();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    video.onended = () => stopRecording();
    recorder.start(200);
    video
      .play()
      .then(() => {
        rafId = requestAnimationFrame(tick);
      })
      .catch((err) => {
        cleanup();
        reject(new Error(err instanceof Error ? err.message : 'Unable to play video for export.'));
      });
  });
}
