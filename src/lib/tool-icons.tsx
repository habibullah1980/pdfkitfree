import {
  // Organize
  Combine,
  Scissors,
  FileX,
  FileOutput,
  LayoutGrid,
  RotateCw,
  Hash,
  // Optimize
  FileArchive,
  Wrench,
  Globe,
  // Convert to
  Image,
  Images,
  FileText,
  FileSpreadsheet,
  Presentation,
  Code2,
  // Convert from
  FileImage,
  FileCheck,
  // Edit
  Type,
  PlusCircle,
  Highlighter,
  Stamp,
  Crop,
  Layers,
  PenTool,
  // Security
  Lock,
  Unlock,
  EyeOff,
  ShieldCheck,
  // Other / Advanced
  FileSearch,
  FileStack,
  GitCompare,
  CheckSquare,
  ScanText,
  // Workflow / New Tools
  Video,
  FileSignature,
  Bot,
  MessageSquare,
  // Video, image, developer and text tools
  Music,
  Film,
  ImagePlus,
  Maximize2,
  Minimize2,
  QrCode,
  Braces,
  ArrowLeftRight,
  Table,
  Ruler,
  KeyRound,
  Fingerprint,
  Clock,
  FileCode,
  Code,
  Receipt,
  BookOpen,
  Contrast,
  FileMinus,
  Paperclip,
  Tags,
  Camera,
  VolumeX,
  FilePlus2,
  Eraser,
  ListOrdered,
  UserRound,
  ScrollText,
  AudioLines,
  Clapperboard,
  // Fallback
  File,
  LucideIcon,
  MonitorSmartphone,
} from 'lucide-react';

export interface ToolIconConfig {
  icon: LucideIcon;
  colorClass: string;
  bgClass: string;
  label: string;
}

/**
 * Brand Color Mapping:
 * - Brand Purple (#4B3FE4 / brand-600): Core PDF Manipulation & Structure
 * - Supporting Blue (#8F86F5 / text-blue-600): Document Conversions (Word, Excel, PPT, etc.)
 * - Lavender (#6C61EE / text-indigo-600): PDF Editing, Annotations & Content Enhancement
 * - Coral (#f3797e / text-rose-500): Compression, Security, Protection & Page Removal
 * - Teal / Emerald: Verification, Validation, Web Optimization & Signatures
 */

export const TOOL_ICON_MAP: Record<string, ToolIconConfig> = {
  // --- 1. ORGANIZE PDF ---
  'merge-pdf': {
    icon: Combine,
    colorClass: 'text-brand-600',
    bgClass: 'bg-brand-50 border-brand-100 group-hover:bg-brand-100/70',
    label: 'Merge PDF icon',
  },
  'split-pdf': {
    icon: Scissors,
    colorClass: 'text-brand-600',
    bgClass: 'bg-brand-50 border-brand-100 group-hover:bg-brand-100/70',
    label: 'Split PDF icon',
  },
  'remove-pages': {
    icon: FileX,
    colorClass: 'text-rose-500',
    bgClass: 'bg-rose-50 border-rose-100 group-hover:bg-rose-100/70',
    label: 'Remove PDF Pages icon',
  },
  'extract-pages': {
    icon: FileOutput,
    colorClass: 'text-brand-600',
    bgClass: 'bg-brand-50 border-brand-100 group-hover:bg-brand-100/70',
    label: 'Extract PDF Pages icon',
  },
  'organize-pdf': {
    icon: LayoutGrid,
    colorClass: 'text-brand-600',
    bgClass: 'bg-brand-50 border-brand-100 group-hover:bg-brand-100/70',
    label: 'Organize PDF Pages icon',
  },
  'rotate-pdf': {
    icon: RotateCw,
    colorClass: 'text-brand-600',
    bgClass: 'bg-brand-50 border-brand-100 group-hover:bg-brand-100/70',
    label: 'Rotate PDF icon',
  },
  'add-page-numbers': {
    icon: Hash,
    colorClass: 'text-indigo-600',
    bgClass: 'bg-indigo-50 border-indigo-100 group-hover:bg-indigo-100/70',
    label: 'Add Page Numbers icon',
  },

  // --- 2. OPTIMIZE PDF ---
  'compress-pdf': {
    icon: FileArchive,
    colorClass: 'text-rose-500',
    bgClass: 'bg-rose-50 border-rose-100 group-hover:bg-rose-100/70',
    label: 'Compress PDF icon',
  },
  'repair-pdf': {
    icon: Wrench,
    colorClass: 'text-amber-600',
    bgClass: 'bg-amber-50 border-amber-100 group-hover:bg-amber-100/70',
    label: 'Repair PDF icon',
  },
  'optimize-web-pdf': {
    icon: Globe,
    colorClass: 'text-teal-600',
    bgClass: 'bg-teal-50 border-teal-100 group-hover:bg-teal-100/70',
    label: 'Optimize PDF for Web icon',
  },

  // --- 3. CONVERT TO PDF ---
  'jpg-to-pdf': {
    icon: Image,
    colorClass: 'text-blue-600',
    bgClass: 'bg-blue-50 border-blue-100 group-hover:bg-blue-100/70',
    label: 'JPG to PDF icon',
  },
  'png-to-pdf': {
    icon: Images,
    colorClass: 'text-blue-600',
    bgClass: 'bg-blue-50 border-blue-100 group-hover:bg-blue-100/70',
    label: 'PNG to PDF icon',
  },
  'word-to-pdf': {
    icon: FileText,
    colorClass: 'text-blue-700',
    bgClass: 'bg-blue-50 border-blue-100 group-hover:bg-blue-100/70',
    label: 'Word to PDF icon',
  },
  'excel-to-pdf': {
    icon: FileSpreadsheet,
    colorClass: 'text-emerald-600',
    bgClass: 'bg-emerald-50 border-emerald-100 group-hover:bg-emerald-100/70',
    label: 'Excel to PDF icon',
  },
  'powerpoint-to-pdf': {
    icon: Presentation,
    colorClass: 'text-orange-600',
    bgClass: 'bg-orange-50 border-orange-100 group-hover:bg-orange-100/70',
    label: 'PowerPoint to PDF icon',
  },
  'html-to-pdf': {
    icon: Code2,
    colorClass: 'text-purple-600',
    bgClass: 'bg-purple-50 border-purple-100 group-hover:bg-purple-100/70',
    label: 'HTML to PDF icon',
  },

  // --- 4. CONVERT FROM PDF ---
  'pdf-to-jpg': {
    icon: FileImage,
    colorClass: 'text-teal-600',
    bgClass: 'bg-teal-50 border-teal-100 group-hover:bg-teal-100/70',
    label: 'PDF to JPG icon',
  },
  'pdf-to-png': {
    icon: Images,
    colorClass: 'text-teal-600',
    bgClass: 'bg-teal-50 border-teal-100 group-hover:bg-teal-100/70',
    label: 'PDF to PNG icon',
  },
  'pdf-to-word': {
    icon: FileText,
    colorClass: 'text-blue-600',
    bgClass: 'bg-blue-50 border-blue-100 group-hover:bg-blue-100/70',
    label: 'PDF to Word icon',
  },
  'pdf-to-excel': {
    icon: FileSpreadsheet,
    colorClass: 'text-emerald-600',
    bgClass: 'bg-emerald-50 border-emerald-100 group-hover:bg-emerald-100/70',
    label: 'PDF to Excel icon',
  },
  'pdf-to-powerpoint': {
    icon: Presentation,
    colorClass: 'text-orange-600',
    bgClass: 'bg-orange-50 border-orange-100 group-hover:bg-orange-100/70',
    label: 'PDF to PowerPoint icon',
  },
  'pdf-to-pdfa': {
    icon: FileCheck,
    colorClass: 'text-brand-600',
    bgClass: 'bg-brand-50 border-brand-100 group-hover:bg-brand-100/70',
    label: 'PDF to PDF/A icon',
  },

  // --- 5. EDIT PDF ---
  'add-text-pdf': {
    icon: Type,
    colorClass: 'text-indigo-600',
    bgClass: 'bg-indigo-50 border-indigo-100 group-hover:bg-indigo-100/70',
    label: 'Add Text to PDF icon',
  },
  'add-image-pdf': {
    icon: PlusCircle,
    colorClass: 'text-indigo-600',
    bgClass: 'bg-indigo-50 border-indigo-100 group-hover:bg-indigo-100/70',
    label: 'Add Image to PDF icon',
  },
  'annotate-pdf': {
    icon: Highlighter,
    colorClass: 'text-amber-600',
    bgClass: 'bg-amber-50 border-amber-100 group-hover:bg-amber-100/70',
    label: 'Annotate PDF icon',
  },
  'add-watermark': {
    icon: Stamp,
    colorClass: 'text-indigo-600',
    bgClass: 'bg-indigo-50 border-indigo-100 group-hover:bg-indigo-100/70',
    label: 'Add Watermark icon',
  },
  'crop-pdf': {
    icon: Crop,
    colorClass: 'text-indigo-600',
    bgClass: 'bg-indigo-50 border-indigo-100 group-hover:bg-indigo-100/70',
    label: 'Crop PDF Pages icon',
  },
  'flatten-pdf': {
    icon: Layers,
    colorClass: 'text-brand-600',
    bgClass: 'bg-brand-50 border-brand-100 group-hover:bg-brand-100/70',
    label: 'Flatten PDF icon',
  },
  'sign-pdf': {
    icon: PenTool,
    colorClass: 'text-teal-600',
    bgClass: 'bg-teal-50 border-teal-100 group-hover:bg-teal-100/70',
    label: 'Sign PDF Document icon',
  },

  // --- 6. PDF SECURITY ---
  'protect-pdf': {
    icon: Lock,
    colorClass: 'text-rose-500',
    bgClass: 'bg-rose-50 border-rose-100 group-hover:bg-rose-100/70',
    label: 'Protect PDF icon',
  },
  'unlock-pdf': {
    icon: Unlock,
    colorClass: 'text-teal-600',
    bgClass: 'bg-teal-50 border-teal-100 group-hover:bg-teal-100/70',
    label: 'Unlock PDF icon',
  },
  'redact-pdf': {
    icon: EyeOff,
    colorClass: 'text-rose-600',
    bgClass: 'bg-rose-50 border-rose-100 group-hover:bg-rose-100/70',
    label: 'Redact PDF Content icon',
  },
  'validate-signature': {
    icon: ShieldCheck,
    colorClass: 'text-teal-600',
    bgClass: 'bg-teal-50 border-teal-100 group-hover:bg-teal-100/70',
    label: 'Validate PDF Signatures icon',
  },

  // --- 7. OTHER PDF TOOLS ---
  'extract-text': {
    icon: FileSearch,
    colorClass: 'text-indigo-600',
    bgClass: 'bg-indigo-50 border-indigo-100 group-hover:bg-indigo-100/70',
    label: 'Extract Text icon',
  },
  'extract-images': {
    icon: FileStack,
    colorClass: 'text-blue-600',
    bgClass: 'bg-blue-50 border-blue-100 group-hover:bg-blue-100/70',
    label: 'Extract Images icon',
  },
  'compare-pdf': {
    icon: GitCompare,
    colorClass: 'text-brand-600',
    bgClass: 'bg-brand-50 border-brand-100 group-hover:bg-brand-100/70',
    label: 'Compare Two PDFs icon',
  },
  'fill-pdf-form': {
    icon: CheckSquare,
    colorClass: 'text-indigo-600',
    bgClass: 'bg-indigo-50 border-indigo-100 group-hover:bg-indigo-100/70',
    label: 'Fill PDF Forms icon',
  },
  'ocr-pdf': {
    icon: ScanText,
    colorClass: 'text-brand-600',
    bgClass: 'bg-brand-50 border-brand-100 group-hover:bg-brand-100/70',
    label: 'OCR Scanned PDF icon',
  },

  // --- STANDALONE WORKFLOWS & EXPANDED TOOLS ---
  'video-compressor': {
    icon: Video,
    colorClass: 'text-slate-700',
    bgClass: 'bg-slate-100 border-slate-200 group-hover:bg-slate-200/70',
    label: 'Video Compressor icon',
  },
  'nda-generator': {
    icon: FileSignature,
    colorClass: 'text-teal-700',
    bgClass: 'bg-teal-50 border-teal-100 group-hover:bg-teal-100/70',
    label: 'NDA Generator icon',
  },
  'nda-esign': {
    icon: FileSignature,
    colorClass: 'text-teal-700',
    bgClass: 'bg-teal-50 border-teal-100 group-hover:bg-teal-100/70',
    label: 'NDA & eSign icon',
  },
  'nda-templates': {
    icon: FileText,
    colorClass: 'text-teal-700',
    bgClass: 'bg-teal-50 border-teal-100 group-hover:bg-teal-100/70',
    label: 'NDA templates icon',
  },
  'ai': {
    icon: Bot,
    colorClass: 'text-indigo-600',
    bgClass: 'bg-indigo-50 border-indigo-100 group-hover:bg-indigo-100/70',
    label: 'AI PDF Chat icon',
  },
  'ai-pdf-chat': {
    icon: MessageSquare,
    colorClass: 'text-indigo-600',
    bgClass: 'bg-indigo-50 border-indigo-100 group-hover:bg-indigo-100/70',
    label: 'AI PDF Chat icon',
  },
  'ai-assistant': {
    icon: Bot,
    colorClass: 'text-indigo-600',
    bgClass: 'bg-indigo-50 border-indigo-100 group-hover:bg-indigo-100/70',
    label: 'AI document assistant icon',
  },

  // --- VIDEO & AUDIO ---
  'video-to-mp3': { icon: Music, colorClass: 'text-orange-600', bgClass: 'bg-orange-50 border-orange-100', label: 'Video to MP3 icon' },
  'video-to-gif': { icon: Film, colorClass: 'text-orange-600', bgClass: 'bg-orange-50 border-orange-100', label: 'Video to GIF icon' },

  'gif-to-mp4': { icon: Clapperboard, colorClass: 'text-orange-600', bgClass: 'bg-orange-50 border-orange-100', label: 'GIF to MP4 icon' },
  'audio-converter': { icon: AudioLines, colorClass: 'text-orange-600', bgClass: 'bg-orange-50 border-orange-100', label: 'Audio converter icon' },

  // --- IMAGE & QR ---
  'gif-maker': { icon: Film, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'GIF maker icon' },
  'compress-gif': { icon: Minimize2, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'Compress GIF icon' },
  'heic-to-jpg': { icon: ImagePlus, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'HEIC to JPG icon' },
  'heic-to-png': { icon: Images, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'HEIC to PNG icon' },
  'resize-image': { icon: Maximize2, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'Resize image icon' },
  'compress-image': { icon: Minimize2, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'Compress image icon' },
  'qr-code-generator': { icon: QrCode, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'QR code generator icon' },

  'remove-background': { icon: Eraser, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'Remove background icon' },
  'image-to-text': { icon: ScanText, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'Image to text icon' },
  'crop-image': { icon: Crop, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'Crop image icon' },
  'rotate-image': { icon: RotateCw, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'Rotate and flip image icon' },

  // --- DEVELOPER & DATA ---
  'json-toolkit': { icon: Braces, colorClass: 'text-indigo-600', bgClass: 'bg-indigo-50 border-indigo-100', label: 'JSON formatter icon' },
  'format-converter': { icon: ArrowLeftRight, colorClass: 'text-indigo-600', bgClass: 'bg-indigo-50 border-indigo-100', label: 'JSON, YAML and XML converter icon' },
  'csv-toolkit': { icon: Table, colorClass: 'text-emerald-600', bgClass: 'bg-emerald-50 border-emerald-100', label: 'CSV viewer icon' },
  'unit-converter': { icon: Ruler, colorClass: 'text-indigo-600', bgClass: 'bg-indigo-50 border-indigo-100', label: 'Unit converter icon' },
  'code-formatter': { icon: Code2, colorClass: 'text-indigo-600', bgClass: 'bg-indigo-50 border-indigo-100', label: 'Code formatter icon' },
  'diff-toolkit': { icon: GitCompare, colorClass: 'text-indigo-600', bgClass: 'bg-indigo-50 border-indigo-100', label: 'Diff checker icon' },
  'jwt-decoder': { icon: KeyRound, colorClass: 'text-amber-600', bgClass: 'bg-amber-50 border-amber-100', label: 'JWT decoder icon' },
  'uuid-generator': { icon: Fingerprint, colorClass: 'text-indigo-600', bgClass: 'bg-indigo-50 border-indigo-100', label: 'UUID generator icon' },
  'file-hash': { icon: Hash, colorClass: 'text-indigo-600', bgClass: 'bg-indigo-50 border-indigo-100', label: 'File hash checker icon' },
  'cron-explainer': { icon: Clock, colorClass: 'text-indigo-600', bgClass: 'bg-indigo-50 border-indigo-100', label: 'Cron explainer icon' },

  // --- TEXT & DOCS ---
  'text-toolkit': { icon: Type, colorClass: 'text-purple-600', bgClass: 'bg-purple-50 border-purple-100', label: 'Word counter icon' },
  'markdown-toolkit': { icon: FileCode, colorClass: 'text-purple-600', bgClass: 'bg-purple-50 border-purple-100', label: 'Markdown editor icon' },
  'html-to-markdown': { icon: Code, colorClass: 'text-purple-600', bgClass: 'bg-purple-50 border-purple-100', label: 'HTML to Markdown icon' },
  'markdown-to-word': { icon: FileText, colorClass: 'text-blue-700', bgClass: 'bg-blue-50 border-blue-100', label: 'Markdown to Word icon' },
  'invoice-generator': { icon: Receipt, colorClass: 'text-emerald-600', bgClass: 'bg-emerald-50 border-emerald-100', label: 'Invoice generator icon' },
  'share-files': { icon: MonitorSmartphone, colorClass: 'text-purple-600', bgClass: 'bg-purple-50 border-purple-100', label: 'Share files between devices icon' },

  'resume-maker': { icon: UserRound, colorClass: 'text-purple-600', bgClass: 'bg-purple-50 border-purple-100', label: 'Resume maker icon' },
  'text-to-pdf': { icon: FileText, colorClass: 'text-purple-600', bgClass: 'bg-purple-50 border-purple-100', label: 'Text to PDF icon' },
  'markdown-to-pdf': { icon: FileCode, colorClass: 'text-purple-600', bgClass: 'bg-purple-50 border-purple-100', label: 'Markdown to PDF icon' },
  'contract-templates': { icon: ScrollText, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'Contract templates icon' },

  // --- PHASE 1 NEW PDF TOOLS ---
  'pdf-page-counter': { icon: ListOrdered, colorClass: 'text-brand-600', bgClass: 'bg-brand-50 border-brand-100', label: 'PDF page counter icon' },
  'edit-pdf-metadata': { icon: Tags, colorClass: 'text-indigo-600', bgClass: 'bg-indigo-50 border-indigo-100', label: 'Edit PDF metadata icon' },
  'inspect-pdf': { icon: FileSearch, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'PDF inspector icon' },
  'grayscale-pdf': { icon: Contrast, colorClass: 'text-slate-700', bgClass: 'bg-slate-100 border-slate-200', label: 'Grayscale PDF icon' },
  'resize-pdf-pages': { icon: Maximize2, colorClass: 'text-indigo-600', bgClass: 'bg-indigo-50 border-indigo-100', label: 'Resize PDF pages icon' },
  'remove-blank-pages': { icon: FileMinus, colorClass: 'text-rose-600', bgClass: 'bg-rose-50 border-rose-100', label: 'Remove blank pages icon' },
  'bates-numbering-pdf': { icon: Hash, colorClass: 'text-indigo-600', bgClass: 'bg-indigo-50 border-indigo-100', label: 'Bates numbering icon' },
  'pdf-booklet': { icon: BookOpen, colorClass: 'text-brand-600', bgClass: 'bg-brand-50 border-brand-100', label: 'PDF booklet maker icon' },
  'extract-pdf-attachments': { icon: Paperclip, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'Extract PDF attachments icon' },

  // --- PHASE 2 IMAGE & VIDEO TOOLS ---
  'jpg-to-webp': { icon: ImagePlus, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'JPG to WebP icon' },
  'png-to-webp': { icon: ImagePlus, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'PNG to WebP icon' },
  'image-converter': { icon: ArrowLeftRight, colorClass: 'text-teal-700', bgClass: 'bg-teal-50 border-teal-100', label: 'Image format converter icon' },
  'image-to-pdf': { icon: FilePlus2, colorClass: 'text-brand-600', bgClass: 'bg-brand-50 border-brand-100', label: 'Image to PDF scanner icon' },
  'video-trimmer': { icon: Scissors, colorClass: 'text-orange-600', bgClass: 'bg-orange-50 border-orange-100', label: 'Video trimmer icon' },
  'video-muter': { icon: VolumeX, colorClass: 'text-orange-600', bgClass: 'bg-orange-50 border-orange-100', label: 'Video muter icon' },
  'video-rotator': { icon: RotateCw, colorClass: 'text-orange-600', bgClass: 'bg-orange-50 border-orange-100', label: 'Video rotator icon' },
  'video-frame-extractor': { icon: Camera, colorClass: 'text-orange-600', bgClass: 'bg-orange-50 border-orange-100', label: 'Video frame extractor icon' },
};

/** True when a tool id has its own icon (used by the registry tests). */
export function hasToolIcon(toolIdOrSlug: string): boolean {
  return Boolean(TOOL_ICON_MAP[toolIdOrSlug?.toLowerCase().trim()]);
}

const DEFAULT_TOOL_ICON: ToolIconConfig = {
  icon: File,
  colorClass: 'text-brand-600',
  bgClass: 'bg-slate-50 border-slate-100 group-hover:bg-brand-50 group-hover:border-brand-100',
  label: 'PDF Tool icon',
};

/**
 * Retrieves the strongly-typed icon configuration for a tool.
 * Logs a development-time warning if an unknown tool ID or slug is supplied.
 */
export function getToolIconConfig(toolIdOrSlug: string): ToolIconConfig {
  const normalizedKey = toolIdOrSlug?.toLowerCase().trim();
  const config = TOOL_ICON_MAP[normalizedKey];

  if (!config) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn(
        `[PDFKitFree] No specific icon mapped for tool ID: "${toolIdOrSlug}". Falling back to default.`
      );
    }
    return DEFAULT_TOOL_ICON;
  }

  return config;
}
