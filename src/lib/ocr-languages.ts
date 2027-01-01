/** Languages the image to text tool can read. The models are copied by scripts/copy-ocr-assets.mjs. */
export const OCR_LANGUAGES = [
  { code: 'eng', label: 'English' },
  { code: 'spa', label: 'Spanish' },
  { code: 'fra', label: 'French' },
  { code: 'deu', label: 'German' },
  { code: 'por', label: 'Portuguese' },
  { code: 'ita', label: 'Italian' },
  { code: 'tur', label: 'Turkish' },
  { code: 'ind', label: 'Indonesian' },
  { code: 'rus', label: 'Russian' },
  { code: 'ara', label: 'Arabic' },
  { code: 'urd', label: 'Urdu' },
  { code: 'hin', label: 'Hindi' },
  { code: 'chi_sim', label: 'Chinese (Simplified)' },
  { code: 'jpn', label: 'Japanese' },
] as const;

export type OcrLanguage = (typeof OCR_LANGUAGES)[number]['code'];

/** Written from right to left, so the result box follows. */
export const RTL_LANGUAGES: readonly OcrLanguage[] = ['ara', 'urd'];
