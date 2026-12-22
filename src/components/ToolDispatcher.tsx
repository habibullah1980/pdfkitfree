'use client';

import React from 'react';
import { ToolDefinition } from '@/lib/tools';
import { MergePdfTool } from '@/components/MergePdfTool';
import { SplitPdfTool } from '@/components/tools/SplitPdfTool';
import { RotatePdfTool } from '@/components/tools/RotatePdfTool';
import { OrganizePdfTool } from '@/components/tools/OrganizePdfTool';
import { AddPageNumbersTool } from '@/components/tools/AddPageNumbersTool';
import { OptimizePdfTool } from '@/components/tools/OptimizePdfTool';
import { ConvertToPdfTool } from '@/components/tools/ConvertToPdfTool';
import { ConvertFromPdfTool } from '@/components/tools/ConvertFromPdfTool';
import { EditPdfTool } from '@/components/tools/EditPdfTool';
import { SecurityPdfTool } from '@/components/tools/SecurityPdfTool';
import { OcrPdfTool } from './tools/OcrPdfTool';
import { RedactPdfTool } from '@/components/tools/RedactPdfTool';
import { OtherPdfTool } from '@/components/tools/OtherPdfTool';
import { NdaUploadWorkspace } from '@/components/NdaUploadWorkspace';
import { MetadataEditorTool } from '@/components/tools/MetadataEditorTool';
import { InspectPdfTool } from '@/components/tools/InspectPdfTool';
import { GrayscalePdfTool } from '@/components/tools/GrayscalePdfTool';
import { ResizePdfPagesTool } from '@/components/tools/ResizePdfPagesTool';
import { RemoveBlankPagesTool } from '@/components/tools/RemoveBlankPagesTool';
import { BatesNumberingTool } from '@/components/tools/BatesNumberingTool';
import { BookletMakerTool } from '@/components/tools/BookletMakerTool';
import { ExtractAttachmentsTool } from '@/components/tools/ExtractAttachmentsTool';
import { WebpConverterTool } from '@/components/tools/WebpConverterTool';
import { ImageConverterTool } from '@/components/tools/ImageConverterTool';
import { ImageToPdfScannerTool } from '@/components/tools/ImageToPdfScannerTool';
import { VideoTrimmerTool } from '@/components/tools/VideoTrimmerTool';
import { VideoMuterTool } from '@/components/tools/VideoMuterTool';
import { VideoRotatorTool } from '@/components/tools/VideoRotatorTool';
import { VideoFrameExtractorTool } from '@/components/tools/VideoFrameExtractorTool';

interface ToolDispatcherProps {
  tool: ToolDefinition;
}

export function ToolDispatcher({ tool }: ToolDispatcherProps) {
  switch (tool.slug) {
    // Organize
    case 'merge-pdf':
      return <MergePdfTool />;
    case 'split-pdf':
      return <SplitPdfTool />;
    case 'rotate-pdf':
      return <RotatePdfTool />;
    case 'remove-pages':
      return <OrganizePdfTool mode="remove" />;
    case 'extract-pages':
      return <OrganizePdfTool mode="extract" />;
    case 'organize-pdf':
      return <OrganizePdfTool mode="organize" />;
    case 'add-page-numbers':
      return <AddPageNumbersTool />;

    // Optimize
    case 'compress-pdf':
      return <OptimizePdfTool toolType="compress" />;
    case 'repair-pdf':
      return <OptimizePdfTool toolType="repair" />;
    case 'optimize-web-pdf':
      return <OptimizePdfTool toolType="web" />;

    // Convert to PDF
    case 'jpg-to-pdf':
      return <ImageToPdfScannerTool mode="jpg" />;
    case 'png-to-pdf':
      return <ImageToPdfScannerTool mode="png" />;
    case 'word-to-pdf':
      return <ConvertToPdfTool sourceType="word" />;
    case 'excel-to-pdf':
      return <ConvertToPdfTool sourceType="excel" />;
    case 'powerpoint-to-pdf':
      return <ConvertToPdfTool sourceType="powerpoint" />;
    case 'html-to-pdf':
      return <ConvertToPdfTool sourceType="html" />;

    // Convert from PDF
    case 'pdf-to-jpg':
      return <ConvertFromPdfTool targetFormat="image" imageFormat="jpg" />;
    case 'pdf-to-png':
      return <ConvertFromPdfTool targetFormat="image" imageFormat="png" />;
    case 'pdf-to-word':
      return <ConvertFromPdfTool targetFormat="word" />;
    case 'pdf-to-excel':
      return <ConvertFromPdfTool targetFormat="excel" />;
    case 'pdf-to-powerpoint':
      return <ConvertFromPdfTool targetFormat="powerpoint" />;
    case 'pdf-to-pdfa':
      return <ConvertFromPdfTool targetFormat="pdfa" />;

    // Edit PDF
    case 'add-text-pdf':
      return <EditPdfTool toolType="add-text" />;
    case 'add-image-pdf':
      return <EditPdfTool toolType="add-image" />;
    case 'annotate-pdf':
      return <EditPdfTool toolType="annotate" />;
    case 'add-watermark':
      return <EditPdfTool toolType="watermark" />;
    case 'crop-pdf':
      return <EditPdfTool toolType="crop" />;
    case 'flatten-pdf':
      return <EditPdfTool toolType="flatten" />;

    // Security
    case 'protect-pdf':
      return <SecurityPdfTool toolType="protect" />;
    case 'unlock-pdf':
      return <SecurityPdfTool toolType="unlock" />;
    case 'redact-pdf':
      return <RedactPdfTool />;
    case 'validate-signature':
      return <SecurityPdfTool toolType="validate" />;

    // Other
    case 'extract-text':
      return <OtherPdfTool toolType="extract-text" />;
    case 'extract-images':
      return <OtherPdfTool toolType="extract-images" />;
    case 'compare-pdf':
      return <OtherPdfTool toolType="compare" />;
    case 'fill-pdf-form':
      return <OtherPdfTool toolType="fill-form" />;
    case 'ocr-pdf':
      return <OcrPdfTool />;

    // Signing
    case 'sign-pdf':
      return (
        <NdaUploadWorkspace
          title="Upload PDF Document to Sign"
          description="Upload any PDF contract, agreement, or document to preview, place custom signatures, dates, or initials."
        />
      );

    // Phase 1 PDF Tools
    case 'edit-pdf-metadata':
      return <MetadataEditorTool />;
    case 'inspect-pdf':
      return <InspectPdfTool />;
    case 'grayscale-pdf':
      return <GrayscalePdfTool />;
    case 'resize-pdf-pages':
      return <ResizePdfPagesTool />;
    case 'remove-blank-pages':
      return <RemoveBlankPagesTool />;
    case 'bates-numbering-pdf':
      return <BatesNumberingTool />;
    case 'pdf-booklet':
      return <BookletMakerTool />;
    case 'extract-pdf-attachments':
      return <ExtractAttachmentsTool />;

    // Phase 2 Image & Video Tools
    case 'jpg-to-webp':
      return <WebpConverterTool sourceFormat="jpg" />;
    case 'png-to-webp':
      return <WebpConverterTool sourceFormat="png" />;
    case 'image-converter':
      return <ImageConverterTool />;
    case 'image-to-pdf':
      return <ImageToPdfScannerTool />;
    case 'video-trimmer':
      return <VideoTrimmerTool />;
    case 'video-muter':
      return <VideoMuterTool />;
    case 'video-rotator':
      return <VideoRotatorTool />;
    case 'video-frame-extractor':
      return <VideoFrameExtractorTool />;

    default:
      return <MergePdfTool />;
  }
}
