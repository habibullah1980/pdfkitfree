import type { NavCategoryId } from '@/lib/platform-tools';
import { VIDEO_UPLOAD_ANSWER } from '@/lib/video-privacy';

/**
 * Text under the tool cards on each category page. Every claim must be true of
 * the tools as built. The FAQs are also used, word for word, in the JSON-LD.
 */
export interface HubContent {
  heading: string;
  /** Short "if you want X, use Y" rows. */
  picks: { need: string; text: string; href: string; label: string }[];
  faqs: { question: string; answer: string }[];
}

export const HUB_CONTENT: Record<Exclude<NavCategoryId, 'share' | 'esign'>, HubContent> = {
  pdf: {
    heading: 'Which PDF tool do you need?',
    picks: [
      { need: 'The file is too big to send', text: 'Compress it, or choose an exact limit such as 100 KB when a form asks for one. Scans and photos shrink the most.', href: '/tools/compress-pdf', label: 'Compress PDF' },
      { need: 'You have several files and need one', text: 'Merge them in the order you want. If the pages inside one file are mixed up, organize that file first.', href: '/tools/merge-pdf', label: 'Merge PDF' },
      { need: 'You want the numbers in a spreadsheet', text: 'Turn the tables of a statement or report into an Excel or CSV file. Scans need OCR first.', href: '/tools/pdf-to-excel', label: 'PDF to Excel' },
      { need: 'The pages are in the wrong order', text: 'See a picture of every page, drag them into place and delete the ones you do not need.', href: '/tools/organize-pdf', label: 'Organize pages' },
      { need: 'You need only some of the pages', text: 'Extract the pages you want into a new PDF, or split the whole document into single pages.', href: '/tools/extract-pages', label: 'Extract pages' },
      { need: 'You want to change the words', text: 'Copy the text into a Word document and edit it there. Pictures, tables and layout are not kept.', href: '/tools/pdf-to-word', label: 'PDF to Word' },
      { need: 'You cannot search or copy the text', text: 'The PDF is probably a scan. OCR reads the picture and adds text you can search.', href: '/tools/ocr-pdf', label: 'OCR PDF' },
      { need: 'The file holds private details', text: 'Redact text to remove it for good, then add a password if only some people should open the file.', href: '/tools/redact-pdf', label: 'Redact PDF' },
    ],
    faqs: [
      { question: 'Are these PDF tools free?', answer: 'Yes. You can use the PDF tools on this page without paying or signing up, and we do not add a watermark to your files.' },
      { question: 'Are my PDF files uploaded?', answer: 'No. The PDF tools on this page work in your browser, so your documents stay on your own device.' },
      { question: 'Do they work on a phone?', answer: 'Yes, in a current version of Chrome, Edge, Firefox or Safari. Very large files need more memory, so a computer is better for those.' },
      { question: 'Can I open a password-protected PDF?', answer: 'If you know the password, remove it with Unlock PDF and then use any other tool on the unlocked copy.' },
    ],
  },
  video: {
    heading: 'Which video tool do you need?',
    picks: [
      { need: 'The video is too big for email or chat', text: 'Compress it with a preset, or choose an exact limit such as 10 MB or 25 MB.', href: '/video-compressor', label: 'Video Compressor' },
      { need: 'You need only part of the clip', text: 'Trim it by start and end time. Each export can be up to two minutes long.', href: '/tools/video-trimmer', label: 'Video trimmer' },
      { need: 'You only want the sound', text: 'Save the audio as an MP3. Videos up to 500 MB work.', href: '/video-to-mp3', label: 'Video to MP3' },
      { need: 'You want a short loop', text: 'Turn up to 20 seconds into a GIF. GIFs have no sound and can be large, so keep the clip short.', href: '/video-to-gif', label: 'Video to GIF' },
      { need: 'A sound file does not open', text: 'Convert it to MP3, which plays on every device, or to WAV for editing. Up to 20 files at once.', href: '/audio-converter', label: 'Audio converter' },
      { need: 'The video is sideways or noisy', text: 'Rotate it or remove the sound track. Both tools take clips up to two minutes long.', href: '/tools/video-rotator', label: 'Video rotator' },
      { need: 'You need a still picture', text: 'Save single frames as PNG or JPG, or take several evenly spaced frames in one ZIP.', href: '/tools/video-frame-extractor', label: 'Extract video frames' },
    ],
    faqs: [
      { question: 'Are my videos uploaded?', answer: `${VIDEO_UPLOAD_ANSWER} This only applies to compressing: the other video tools never send your file anywhere.` },
      { question: 'Which video formats work?', answer: 'MP4, MOV and WebM files work in most browsers. Some codecs, such as HEVC from newer phones, depend on your browser and device.' },
      { question: 'Why does exporting a video take a while?', answer: 'Compressing, trimming, rotating and muting record a new copy while the clip plays, so they take about as long as the clip itself. Keep the tab open and in front.' },
      { question: 'Do you add a watermark?', answer: 'No. Your video, MP3 or GIF is saved without a logo, and you do not need an account.' },
    ],
  },
  image: {
    heading: 'Which image tool do you need?',
    picks: [
      { need: 'You want the subject without the background', text: 'Cut out a person, pet or product and save a transparent PNG, or put a plain colour behind it.', href: '/remove-background', label: 'Remove background' },
      { need: 'You need the words from a photo or screenshot', text: 'Read the text in 14 languages, correct it and copy it.', href: '/image-to-text', label: 'Image to text' },
      { need: 'A website will not take your iPhone photo', text: 'Convert HEIC to JPG, up to 50 photos at once. Choose PNG if you need a lossless copy.', href: '/heic-to-jpg', label: 'HEIC to JPG' },
      { need: 'A form has a file size limit', text: 'Compress the photo to a set size, such as 20 KB, 50 KB or 100 KB.', href: '/compress-image-to/50kb', label: 'Compress image to 50 KB' },
      { need: 'You have many large photos', text: 'Compress up to 50 pictures at once and save them in one ZIP. JPG, PNG, WebP and HEIC work.', href: '/compress-image', label: 'Compress image' },
      { need: 'You need exact pixels', text: 'Resize by pixels or percentage, or pick a ready-made size for social media and passport photos.', href: '/resize-image', label: 'Resize image' },
      { need: 'The photo shows too much or is sideways', text: 'Crop it to a square, circle or fixed shape. To turn, mirror or straighten it, use Rotate & flip image.', href: '/crop-image', label: 'Crop image' },
      { need: 'Your web page loads slowly', text: 'Convert photos to WebP, which is often smaller than JPG at a similar quality.', href: '/tools/jpg-to-webp', label: 'JPG to WebP' },
      { need: 'You want photos in one document', text: 'Put several images into a single PDF and choose the page size.', href: '/tools/image-to-pdf', label: 'Image to PDF' },
      { need: 'You want pictures that move', text: 'Put 2 to 60 pictures in order and save them as one animated GIF.', href: '/gif-maker', label: 'GIF maker' },
      { need: 'A GIF is too big to post', text: 'Use fewer colours, a smaller size or fewer frames, and see the new file size before you save.', href: '/compress-gif', label: 'Compress GIF' },
      { need: 'You want people to scan a link', text: 'Make a QR code for a link, Wi-Fi network, text or phone number. It does not expire.', href: '/qr-code-generator', label: 'QR code generator' },
    ],
    faqs: [
      { question: 'Are my photos uploaded?', answer: 'No. The image tools work in your browser, so your photos stay on your device.' },
      { question: 'What is the difference between resizing and compressing?', answer: 'Resizing changes the number of pixels. Compressing makes the file smaller and may lower quality or pixels to do it. Use resize when a site asks for a width and height, and compress when it asks for a size in KB.' },
      { question: 'Should I choose JPG, PNG or WebP?', answer: 'JPG suits photos and opens almost everywhere. PNG suits logos, screenshots and images with a transparent background. WebP is often smaller than both and works in current browsers.' },
      { question: 'Are the image tools free?', answer: 'Yes. There is no sign-up and no watermark.' },
    ],
  },
  developer: {
    heading: 'Which developer tool do you need?',
    picks: [
      { need: 'JSON that will not parse', text: 'Paste it into the formatter to see what is wrong, then format, minify or sort the keys.', href: '/json-toolkit', label: 'JSON formatter' },
      { need: 'A config file in the wrong format', text: 'Convert between JSON, YAML and XML. The input is checked first.', href: '/format-converter', label: 'JSON / YAML / XML converter' },
      { need: 'A CSV that is hard to read', text: 'Open files up to 50 MB as a table, filter the rows and export JSON or clean CSV.', href: '/csv-toolkit', label: 'CSV viewer' },
      { need: 'Two versions that should match', text: 'Compare them side by side and see each added and removed line.', href: '/diff-toolkit', label: 'Diff checker' },
      { need: 'A token or schedule you cannot read', text: 'Decode a JWT to see its claims, or paste a cron line to see it in plain English.', href: '/jwt-decoder', label: 'JWT decoder' },
      { need: 'A download you want to check', text: 'Compute the SHA-256 or MD5 hash of the file and compare it with the published one.', href: '/file-hash', label: 'File hash checker' },
    ],
    faqs: [
      { question: 'Is the data I paste sent to a server?', answer: 'No. These tools run in your browser. JSON, tokens, code and files you use here stay on your device.' },
      { question: 'Is it safe to paste a production JWT or secret?', answer: 'The decoder works on your device and does not send the token anywhere. It is still a good habit to use test tokens, and to replace any secret that has been shared.' },
      { question: 'Are there size limits?', answer: 'Yes, so your browser stays responsive. For example, the format converter takes up to 10 MB of text, the diff checker 5 MB on each side and the CSV viewer files up to 50 MB.' },
      { question: 'Do I need an account?', answer: 'No. The developer tools are free and work without signing up.' },
    ],
  },
  text: {
    heading: 'Which text tool do you need?',
    picks: [
      { need: 'An essay or form with a word limit', text: 'Paste your text to count words, characters and lines. You can also change case, sort lines and remove duplicates.', href: '/text-toolkit', label: 'Word counter' },
      { need: 'Notes or a README in Markdown', text: 'Write with a live preview, then download HTML or print the page to PDF.', href: '/markdown-toolkit', label: 'Markdown editor' },
      { need: 'Markdown that others open in Word', text: 'Export a .docx file. Headings, lists, tables and code blocks are kept.', href: '/markdown-to-word', label: 'Markdown to Word' },
      { need: 'Web page content in Markdown', text: 'Paste the HTML and get clean Markdown, including tables and links.', href: '/html-to-markdown', label: 'HTML to Markdown' },
      { need: 'A resume for a job application', text: 'Fill in the form, choose one of three designs and download a PDF. A photo is optional.', href: '/resume-maker', label: 'Resume maker' },
      { need: 'Notes or a text file as a PDF', text: 'Paste the text and choose the letters, size and margins. For Markdown, use Markdown to PDF.', href: '/text-to-pdf', label: 'Text to PDF' },
      { need: 'An invoice for a client', text: 'Fill in the details, tax and logo, then download a PDF invoice.', href: '/invoice-generator', label: 'Invoice generator' },
      { need: 'Text that is stuck in a PDF', text: 'Extract it as plain text, or use OCR first if the PDF is a scan.', href: '/tools/extract-text', label: 'Extract text from PDF' },
    ],
    faqs: [
      { question: 'Is my text saved or uploaded?', answer: 'No. The text and document tools run in your browser. Copy or download your work before you close the tab. Only the resume maker keeps your text, in your own browser, so you can continue later.' },
      { question: 'Does the word counter include spaces?', answer: 'It shows the number of characters both with and without spaces, so you can use the one your form asks for.' },
      { question: 'Can I open the Word file in Google Docs?', answer: 'Yes. Upload the .docx file to Google Drive and open it with Google Docs.' },
      { question: 'Can I put my own logo on an invoice?', answer: 'Yes. Add a PNG or JPG logo up to 5 MB. We do not add our own branding or a watermark.' },
    ],
  },
};
