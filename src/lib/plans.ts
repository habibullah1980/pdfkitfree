/**
 * The plan catalogue: prices, what each plan includes, and the limits the tools apply.
 * Everything shown on /pricing comes from here, and every benefit listed here is
 * enforced by a tool (see `usePlanLimits`). Do not list a feature that does not exist.
 *
 * Prices must match the prices in Paddle; checkout refuses to open when they differ.
 */
export type PlanTier = 'free' | 'pro' | 'business';

export interface PlanLimits {
  /** Compress Image, HEIC to JPG and HEIC to PNG */
  imagesPerBatch: number;
  /** Image to Text */
  ocrImagesPerBatch: number;
  /** Audio Converter */
  audioFilesPerBatch: number;
  /** Trim, Mute and Rotate Video */
  videoClipSeconds: number;
  videoFileMb: number;
  /** AI assistant, only used when it is switched on (see ai-enabled.ts). */
  aiCreditsPerMonth: number;
}

export interface PlanConfig {
  id: PlanTier;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  description: string;
  features: string[];
  limits: PlanLimits;
}

const FREE_LIMITS: PlanLimits = {
  imagesPerBatch: 50,
  ocrImagesPerBatch: 20,
  audioFilesPerBatch: 20,
  videoClipSeconds: 120,
  videoFileMb: 500,
  aiCreditsPerMonth: 0,
};

const PRO_LIMITS: PlanLimits = {
  imagesPerBatch: 200,
  ocrImagesPerBatch: 100,
  audioFilesPerBatch: 100,
  videoClipSeconds: 600,
  videoFileMb: 2000,
  aiCreditsPerMonth: 50,
};

export const PLANS: PlanConfig[] = [
  {
    id: 'free',
    name: 'Free',
    monthlyPrice: 0,
    yearlyPrice: 0,
    description: 'Every tool on the site. No account needed for most of them.',
    features: [
      'All PDF, image, video, audio, text and developer tools',
      'No watermark on your files',
      `Compress or convert up to ${FREE_LIMITS.imagesPerBatch} photos at once`,
      `Trim, mute or rotate videos up to ${FREE_LIMITS.videoClipSeconds / 60} minutes long`,
      'NDA signing with a free account',
    ],
    limits: FREE_LIMITS,
  },
  {
    id: 'pro',
    name: 'Pro',
    monthlyPrice: 4.99,
    yearlyPrice: 39.99,
    description: 'Bigger batches and longer videos, for people who work with many files.',
    features: [
      'Everything in Free',
      `Compress or convert up to ${PRO_LIMITS.imagesPerBatch} photos at once`,
      `Read text from up to ${PRO_LIMITS.ocrImagesPerBatch} pictures at once`,
      `Convert up to ${PRO_LIMITS.audioFilesPerBatch} audio files at once`,
      `Trim, mute or rotate videos up to ${PRO_LIMITS.videoClipSeconds / 60} minutes long and 2 GB`,
    ],
    limits: PRO_LIMITS,
  },
  {
    // Not for sale. Kept for the site owner's account and accounts that already have it.
    id: 'business',
    name: 'Business',
    monthlyPrice: 0,
    yearlyPrice: 0,
    description: 'Internal plan with the same limits as Pro. Not for sale.',
    features: ['Same limits as Pro'],
    limits: { ...PRO_LIMITS, aiCreditsPerMonth: 200 },
  },
];

export const PUBLIC_PLANS = PLANS.filter((p) => p.id !== 'business');

export function getPlan(id: PlanTier): PlanConfig {
  return PLANS.find((p) => p.id === id) ?? PLANS[0];
}

/** "2 minutes", "90 seconds" */
export function formatClipLimit(seconds: number): string {
  return seconds % 60 === 0 ? `${seconds / 60} minutes` : `${seconds} seconds`;
}

export function formatSizeLimit(mb: number): string {
  return mb >= 1000 ? `${mb / 1000} GB` : `${mb} MB`;
}
