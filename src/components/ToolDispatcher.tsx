'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { ToolDefinition } from '@/lib/tools';

// Each tool is its own download, so a page only loads the code for its tool.
const MergePdfTool = dynamic(() => import('@/components/MergePdfTool').then((m) => m.MergePdfTool));
const SplitPdfTool = dynamic(() => import('@/components/tools/SplitPdfTool').then((m) => m.SplitPdfTool));
const RotatePdfTool = dynamic(() => import('@/components/tools/RotatePdfTool').then((m) => m.RotatePdfTool));
const OrganizePdfTool = dynamic(() => import('@/components/tools/OrganizePdfTool').then((m) => m.OrganizePdfTool));
const PageCounterTool = dynamic(() => import('@/components/tools/PageCounterTool').then((m) => m.PageCounterTool));
const AddPageNumbersTool = dynamic(() => import('@/components/tools/AddPageNumbersTool').then((m) => m.AddPageNumbersTool));
const OptimizePdfTool = dynamic(() => import('@/components/tools/OptimizePdfTool').then((m) => m.OptimizePdfTool));
const ConvertToPdfTool = dynamic(() => import('@/components/tools/ConvertToPdfTool').then((m) => m.ConvertToPdfTool));
const ConvertFromPdfTool = dynamic(() => import('@/components/tools/ConvertFromPdfTool').then((m) => m.ConvertFromPdfTool));
const PdfToExcelTool = dynamic(() => import('@/components/tools/PdfToExcelTool').then((m) => m.PdfToExcelTool));
const EditPdfTool = dynamic(() => import('@/components/tools/EditPdfTool').then((m) => m.EditPdfTool));
const SecurityPdfTool = dynamic(() => import('@/components/tools/SecurityPdfTool').then((m) => m.SecurityPdfTool));
const OcrPdfTool = dynamic(() => import('@/components/tools/OcrPdfTool').then((m) => m.OcrPdfTool));
const RedactPdfTool = dynamic(() => import('@/components/tools/RedactPdfTool').then((m) => m.RedactPdfTool));
const OtherPdfTool = dynamic(() => import('@/components/tools/OtherPdfTool').then((m) => m.OtherPdfTool));
const NdaUploadWorkspace = dynamic(() => import('@/components/NdaUploadWorkspace').then((m) => m.NdaUploadWorkspace));
const MetadataEditorTool = dynamic(() => import('@/components/tools/MetadataEditorTool').then((m) => m.MetadataEditorTool));
const InspectPdfTool = dynamic(() => import('@/components/tools/InspectPdfTool').then((m) => m.InspectPdfTool));
const GrayscalePdfTool = dynamic(() => import('@/components/tools/GrayscalePdfTool').then((m) => m.GrayscalePdfTool));
const ResizePdfPagesTool = dynamic(() => import('@/components/tools/ResizePdfPagesTool').then((m) => m.ResizePdfPagesTool));
const RemoveBlankPagesTool = dynamic(() => import('@/components/tools/RemoveBlankPagesTool').then((m) => m.RemoveBlankPagesTool));
const BatesNumberingTool = dynamic(() => import('@/components/tools/BatesNumberingTool').then((m) => m.BatesNumberingTool));
const BookletMakerTool = dynamic(() => import('@/components/tools/BookletMakerTool').then((m) => m.BookletMakerTool));
const ExtractAttachmentsTool = dynamic(() => import('@/components/tools/ExtractAttachmentsTool').then((m) => m.ExtractAttachmentsTool));
const WebpConverterTool = dynamic(() => import('@/components/tools/WebpConverterTool').then((m) => m.WebpConverterTool));
const ImageConverterTool = dynamic(() => import('@/components/tools/ImageConverterTool').then((m) => m.ImageConverterTool));
const ImageToPdfScannerTool = dynamic(() => import('@/components/tools/ImageToPdfScannerTool').then((m) => m.ImageToPdfScannerTool));
const VideoTrimmerTool = dynamic(() => import('@/components/tools/VideoTrimmerTool').then((m) => m.VideoTrimmerTool));
const VideoMuterTool = dynamic(() => import('@/components/tools/VideoMuterTool').then((m) => m.VideoMuterTool));
const VideoRotatorTool = dynamic(() => import('@/components/tools/VideoRotatorTool').then((m) => m.VideoRotatorTool));
const VideoFrameExtractorTool = dynamic(() => import('@/components/tools/VideoFrameExtractorTool').then((m) => m.VideoFrameExtractorTool));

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
      return <PdfToExcelTool />;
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
    case 'pdf-page-counter':
      return <PageCounterTool />;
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
