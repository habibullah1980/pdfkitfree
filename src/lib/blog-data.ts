import { VIDEO_UPLOAD_ANSWER } from '@/lib/video-privacy';
import type { CompareTableData } from '@/components/landing/CompareTable';
import { SHARE_GUIDES } from '@/lib/share-guides';

export interface BlogSection {
  heading: string;
  body: string[];
  table?: CompareTableData;
  links?: { label: string; href: string }[];
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  /** Set when the text was rewritten after `date`. */
  updated?: string;
  readTime: string;
  category: string;
  author: string;
  seoTitle?: string;
  primaryToolSlug: string;
  primaryToolName: string;
  /** Overrides /tools/{primaryToolSlug} for pages outside the tool catalogue. */
  primaryToolHref?: string;
  /** Replaces the PDF-specific sentence in the box at the end of the post. */
  ctaText?: string;
  relatedToolSlugs?: string[];
  /** Other guides to link at the end of the post. */
  relatedPostSlugs?: string[];
  content: string[];
  sections?: BlogSection[];
  faqs?: { question: string; answer: string }[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'how-to-merge-pdf-files-online',
    title: 'How to Merge PDF Files Without Losing Quality',
    seoTitle: 'How to Merge PDF Files Without Losing Quality | PDFKitFree',
    excerpt: 'Combine several PDFs into one file, in the right order and with no blurry pages. Works on a phone or computer, for free and without uploading.',
    date: '2026-03-20',
    updated: '2026-12-24',
    readTime: '3 min read',
    category: 'Productivity & Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'merge-pdf',
    primaryToolName: 'Merge PDF',
    ctaText: 'Free, no account and no watermark. Your files are merged in your browser and are not uploaded.',
    relatedPostSlugs: ['how-to-organize-and-merge-pdf-files-efficiently', 'how-to-split-pdf-pages', 'how-to-compress-pdf-without-losing-quality'],
    relatedToolSlugs: ['merge-pdf', 'extract-pages', 'organize-pdf', 'jpg-to-pdf', 'compress-pdf'],
    content: [
      'One PDF is easier to send, print and file than eight attachments. Joining files does not have to cost any quality: a good merge copies the pages exactly as they are.',
      'Quality gets lost when pages are turned into pictures on the way, for example by printing and scanning them again or by taking screenshots. You can avoid that completely.',
    ],
    sections: [
      {
        heading: 'Merge your files',
        body: [
          'Open Merge PDF and add two or more files. You can add more later.',
          'Put them in order with the up and down arrows. The file at the top comes first.',
          'Click the merge button, check the page count and download the new PDF. Your original files are not changed.',
        ],
        links: [{ label: 'Merge PDF files', href: '/tools/merge-pdf' }],
      },
      {
        heading: 'What stays the same, and what does not',
        body: [
          'Text stays sharp, and you can still select and search it. Pictures are not compressed. Each page keeps its own size and direction, so A4 and US Letter pages can sit in the same file.',
          'The bookmark list of each file is not copied. If a file has a certificate-based digital signature, that signature is not valid in the merged copy, so send such files separately.',
        ],
      },
      {
        heading: 'Add photos or Word files',
        body: [
          'Turn everything into a PDF first. Use JPG to PDF for photos. For Word files, export the PDF from Word or Google Docs, because that keeps the full layout. Then merge the PDFs.',
        ],
        links: [{ label: 'Convert JPG to PDF', href: '/tools/jpg-to-pdf' }],
      },
      {
        heading: 'If the merged file is too big',
        body: [
          'The new file is about as large as all the originals together. If it does not fit in an email, compress it once at the end and start with the Balanced setting.',
          'For a big job with many scans, it helps to clean up each file before you merge. We have a separate guide for that, linked below.',
        ],
        links: [{ label: 'Compress the merged PDF', href: '/tools/compress-pdf' }],
      },
    ],
    faqs: [
      { question: 'Does merging PDFs reduce the quality?', answer: 'No. The pages are copied as they are. Only compressing changes pictures.' },
      { question: 'Is there a limit on how many files I can merge?', answer: 'We do not set one. Very large jobs depend on the memory of your device, so merge in smaller groups if your browser slows down.' },
      { question: 'Are my files uploaded?', answer: 'No. The files are merged in your browser and stay on your device.' },
      { question: 'Can I merge only some pages?', answer: 'Yes. Save the pages you want with Extract Pages, then merge the smaller file.' },
    ],
  },
  {
    slug: 'how-to-compress-pdf-for-email',
    title: 'How to Make a PDF Small Enough to Email',
    seoTitle: 'How to Compress a PDF for Email | PDFKitFree',
    excerpt: 'Is your PDF too large to attach? Learn which size is safe for email, how to shrink the file, and what to do when it still does not fit.',
    date: '2026-03-22',
    updated: '2026-12-24',
    readTime: '3 min read',
    category: 'Guides & Optimization',
    author: 'PDFKitFree Technical Team',
    primaryToolSlug: 'compress-pdf',
    primaryToolName: 'Compress PDF',
    ctaText: 'Free, no account and no watermark. Your PDF is compressed in your browser and is not uploaded.',
    relatedPostSlugs: ['how-to-compress-pdf-without-losing-quality', 'how-to-compress-pdf-to-100kb', 'how-to-compress-a-video-for-email'],
    relatedToolSlugs: ['compress-pdf', 'remove-pages', 'split-pdf', 'extract-pages'],
    content: [
      'Gmail accepts attachments of up to 25 MB in total, and other mail services have similar or lower limits. Company mail servers often stop at 10 MB.',
      'Files also grow by about a third when they are sent, because of the way email packs attachments. So a PDF of 20 MB can already be too much.',
    ],
    sections: [
      {
        heading: 'Aim for under 10 MB',
        body: [
          'A PDF under 10 MB reaches most inboxes. If you send several files, their sizes count together. For someone who reads mail on a phone, 2 to 5 MB is kinder.',
        ],
      },
      {
        heading: 'Compress the PDF',
        body: [
          'Open Compress PDF, choose the file and keep Balanced. It makes large pictures smaller and leaves the text as it is.',
          'Compare the new size with the old one, then open the file and look at the pictures. If it is still too big, start again from the original and choose Smallest.',
        ],
        links: [
          { label: 'Compress a PDF', href: '/tools/compress-pdf' },
          { label: 'Get it under 2 MB', href: '/compress-pdf-to/2mb' },
        ],
      },
      {
        heading: 'If it still does not fit',
        body: [
          'Send only the pages the other person needs.',
          'Split the document into parts and send them in separate emails. Save each page range as its own PDF, and put "1 of 3" in the subject.',
          'Share a link from Google Drive, OneDrive or Dropbox. For very large files this is the best way, and you can remove the access later.',
        ],
        links: [
          { label: 'Extract pages', href: '/tools/extract-pages' },
          { label: 'Split a PDF', href: '/tools/split-pdf' },
        ],
      },
      {
        heading: 'Private documents',
        body: [
          'Before you email a contract, payslip or ID copy, add a password as the last step and send the password in another way.',
        ],
        links: [{ label: 'Protect a PDF', href: '/tools/protect-pdf' }],
      },
    ],
    faqs: [
      { question: 'Does compressing make the text blurry?', answer: 'Real text stays sharp. In a scan the text is part of a picture, so check it after using the Smallest setting.' },
      { question: 'Why did my PDF hardly get smaller?', answer: 'Compression works on pictures. A file that is mostly text and fonts has little to remove. Send fewer pages or share a link.' },
      { question: 'Is it safe for confidential files?', answer: 'The PDF is compressed in your browser and is not uploaded to us.' },
    ],
  },
  {
    slug: 'how-to-split-pdf-pages',
    title: 'How to Split a PDF into Separate Files or Page Ranges',
    seoTitle: 'How to Split a PDF into Separate Files | PDFKitFree',
    excerpt: 'Cut a long PDF into chapters, single pages or just the part you need. Learn which free tool fits each case and how to type page ranges.',
    date: '2026-03-25',
    updated: '2026-12-24',
    readTime: '3 min read',
    category: 'Productivity & Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'split-pdf',
    primaryToolName: 'Split PDF',
    ctaText: 'Free and without an account. Your PDF is split in your browser and is not uploaded.',
    relatedPostSlugs: ['how-to-extract-pages-from-pdf', 'how-to-merge-pdf-files-online', 'how-to-convert-pdf-to-jpg'],
    relatedToolSlugs: ['split-pdf', 'extract-pages', 'remove-pages', 'merge-pdf'],
    content: [
      'You may want to send one chapter, file each scanned invoice on its own, or get rid of a few pages. These are different jobs, and each has a quickest way.',
    ],
    sections: [
      {
        heading: 'Every page as its own file',
        body: [
          'Open Split PDF and choose "Split every page into separate files (ZIP)". You get one ZIP with a PDF for each page. This is handy after scanning a stack of single papers.',
        ],
        links: [{ label: 'Split a PDF', href: '/tools/split-pdf' }],
      },
      {
        heading: 'One part of the document',
        body: [
          'In Split PDF, choose the page range option and type the pages. Use a dash for a range and commas between parts: 1-3, 5, 8-10.',
          'All the pages you type go into one new PDF. The example gives you one file with seven pages, not three files.',
        ],
      },
      {
        heading: 'Several chapters as separate files',
        body: [
          'Run the tool once for each chapter. Type 1-12 and download, then 13-30 and download, and so on. Give each file a clear name as you save it.',
          'The numbers are the positions in the file, not the numbers printed on the pages. If a book has a cover and a contents list, its printed page 1 may be page 5 of the PDF.',
        ],
      },
      {
        heading: 'Everything except a few pages',
        body: [
          'Use Remove Pages. Click the pages you do not want and keep the rest. That is quicker than typing a long range.',
        ],
        links: [{ label: 'Remove pages', href: '/tools/remove-pages' }],
      },
    ],
    faqs: [
      { question: 'Can I split a PDF that has a password?', answer: 'Remove the password first with Unlock PDF. You need to know it.' },
      { question: 'Does splitting reduce the quality?', answer: 'No. The pages are copied as they are, so text stays sharp and can still be selected.' },
      { question: 'Can I put the pages back together?', answer: 'Yes, with Merge PDF. Your original file is also still there, because splitting makes new files.' },
      { question: 'Are my files uploaded?', answer: 'No. The PDF is split in your browser.' },
    ],
  },
  {
    slug: 'why-client-side-pdf-tools-are-safer',
    title: 'PDF Tools That Do Not Upload Your Files, and How to Check',
    seoTitle: 'PDF Tools Without Uploading: How to Check | PDFKitFree',
    excerpt: 'Some online PDF tools upload your file, others work inside your browser. See how to tell them apart in a minute and which jobs you can do without uploading.',
    date: '2026-03-15',
    updated: '2026-12-31',
    readTime: '4 min read',
    category: 'Privacy & Security',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'merge-pdf',
    primaryToolName: 'Merge PDF',
    ctaText: 'Free, no account and no watermark. Your files are merged in your browser and are not uploaded.',
    relatedPostSlugs: ['how-to-extract-pages-from-pdf', 'how-to-password-protect-a-pdf', 'how-to-redact-a-pdf-properly', 'how-to-send-large-files-without-uploading'],
    relatedToolSlugs: ['merge-pdf', 'compress-pdf', 'extract-pages', 'sign-pdf', 'redact-pdf'],
    content: [
      'Online PDF tools look alike, but they work in two different ways. Some send your file to a server, change it there and send it back. Others load a small program into the page and do the work on your own device.',
      'For a flyer it hardly matters. For a payslip, a contract or a passport scan, you may prefer that no copy leaves your computer.',
    ],
    sections: [
      {
        heading: 'Upload or browser: what is the difference?',
        body: ['Both can be good tools. This is what changes for you.'],
        table: {
          head: ['', 'Works in your browser', 'Uploads to a server'],
          rows: [
            ['Where your file goes', 'It stays on your device', 'To the company, which deletes it after a time it chooses'],
            ['What you have to trust', 'The page you opened', 'The page, the server and the deletion policy'],
            ['Speed', 'Depends on your device', 'Depends mostly on your internet connection'],
            ['Very large files', 'Limited by the memory of your device', 'Limited by the rules of the site'],
            ['Hard conversions', 'Often simpler results', 'Often better, for example PDF to Word with full layout'],
          ],
        },
      },
      {
        heading: 'How to check any PDF tool in a minute',
        body: [
          'Use a test PDF without private content, and a computer with Chrome, Edge or Firefox.',
          'Open the tool, press F12 and choose the Network tab. Then select your test file and run the tool.',
          'Look at the size of what is sent. If a request is about as large as your file, the file was uploaded. Small requests for statistics or adverts are common and do not contain your document.',
          'A second test: once the file is open in the tool, switch off the Wi-Fi and press the button. If it still works, the job is done on your device. If it fails, that proves little, because some pages load a part of the tool only when you press the button.',
        ],
      },
      {
        heading: 'What we found when we tested our own tools',
        body: [
          'On 31 December 2026 we recorded every request while merging, compressing, splitting and extracting pages with PDFKitFree. No request contained the PDF. The only data the page sent to our own server was a visitor count of under 100 bytes. The site also uses Google Analytics for visitor statistics.',
          'Splitting and extracting also finished with the connection switched off after the file was open. Merging and compressing load a part of the tool when you press the button, so stay online for those.',
        ],
        links: [
          { label: 'Merge PDF without uploading', href: '/tools/merge-pdf' },
          { label: 'Compress PDF without uploading', href: '/tools/compress-pdf' },
          { label: 'Extract pages from a PDF', href: '/tools/extract-pages' },
          { label: 'Sign a PDF in your browser', href: '/tools/sign-pdf' },
        ],
      },
      {
        heading: 'When a file does leave your device here',
        body: [
          'Our PDF tools work in the browser. The video compressor does too for most videos, but a small video of up to 4 MB that your browser cannot open is sent to our server, converted and deleted right after.',
          'File Sharing sends your files to the person you choose, straight from your browser to theirs.',
        ],
        links: [
          { label: 'Compress a video', href: '/video-compressor' },
          { label: 'Share files without uploading', href: '/share-files' },
        ],
      },
      {
        heading: 'What no upload does not protect you from',
        body: [
          'A file that stays on your device can still be seen by someone who uses the same computer. On a shared or public computer, delete the downloaded copy when you are done.',
          'It also does not protect the file after you email it. Add a password for that, and remove private details with a real redaction tool, not with a black box drawn on top.',
        ],
        links: [
          { label: 'Password protect a PDF', href: '/tools/protect-pdf' },
          { label: 'Redact a PDF', href: '/tools/redact-pdf' },
        ],
      },
    ],
    faqs: [
      { question: 'Can I merge or compress a PDF without uploading it?', answer: 'Yes. Our merge and compress tools do the work in your browser, so the PDF is not sent to our server. Desktop programs do the same without a web page.' },
      { question: 'Are online PDF tools safe?', answer: 'It depends on the tool. Check whether the file is uploaded, how long it is kept and who runs the site. For very sensitive papers, use a tool that works on your device.' },
      { question: 'How do I know a site does not upload my PDF?', answer: 'Open the Network tab of your browser with F12, run the tool with a test file and look for a request about as large as the file. If there is none, the file was not uploaded.' },
      { question: 'Does no upload mean it works offline?', answer: 'Not always. The page has to load first, and some tools fetch a part of the program when you start. Our split and extract tools keep working if the connection drops after you have opened your file.' },
    ],
  },
  {
    slug: 'electronic-signature-legality-guide',
    title: 'The Essential Guide to Electronic Signatures: ESIGN Act & eIDAS',
    seoTitle: 'Electronic Signature Legality Guide (ESIGN) | PDFKitFree',
    excerpt: 'Understanding the legal framework behind electronic signatures, audit trails, and document tamper-evidence in the United States and the European Union.',
    date: '2026-02-28',
    readTime: '6 min read',
    category: 'Legal & Compliance',
    author: 'Legal Operations Team',
    primaryToolSlug: 'sign-pdf',
    primaryToolName: 'Sign PDF Online',
    relatedPostSlugs: ['how-to-verify-a-pdf-signature', 'how-to-create-and-sign-an-nda-online', 'how-to-sign-pdf-on-phone'],
    relatedToolSlugs: ['nda-esign', 'nda-generator', 'sign-pdf', 'validate-signature', 'protect-pdf', 'flatten-pdf'],
    content: [
      'In the modern business landscape, paperless document execution is not merely a convenience—it is an operational requirement. The US ESIGN Act (2000) and the EU eIDAS regulation provide clear legal standing for digital execution of agreements.',
      'Key elements required for enforceable electronic signatures include demonstrated intent to sign, explicit consent to do business electronically, clear attribution to the signatory, and preservation of document integrity after signing.',
      'PDFKitFree Sign PDF places a visible signature, date and initials on the document. Where you need cryptographic proof that a file was not changed after signing, use a certificate-based digital signature from a trust service provider.'
    ],
    faqs: [
      {
        question: 'Are electronic signatures legally binding in court?',
        answer: 'Yes. In the United States (ESIGN Act, UETA) and European Union (eIDAS), electronically signed contracts carry the same legal weight as traditional wet ink signatures for most commercial agreements.'
      },
      {
        question: 'What types of documents cannot be signed electronically?',
        answer: 'Certain jurisdictions require physical signatures for specific documents such as wills, testamentary trusts, and formal court eviction notices.'
      }
    ]
  },
  {
    slug: 'how-to-organize-and-merge-pdf-files-efficiently',
    title: 'How to Organize and Merge Large PDF Documents Efficiently',
    seoTitle: 'Organize & Merge Large PDFs Efficiently | PDFKitFree',
    excerpt: 'Joining long reports, scans and invoices into one PDF? Clean up each file first, merge in the right order, then number and shrink the result.',
    date: '2026-01-20',
    readTime: '4 min read',
    category: 'Tutorials',
    author: 'Product Productivity Team',
    primaryToolSlug: 'merge-pdf',
    primaryToolName: 'Merge PDF',
    relatedPostSlugs: ['how-to-rotate-pdf-and-save', 'how-to-merge-pdf-files-online', 'how-to-compress-pdf-for-email'],
    relatedToolSlugs: ['organize-pdf', 'rotate-pdf', 'remove-blank-pages', 'resize-pdf-pages', 'add-page-numbers', 'compress-pdf'],
    content: [
      'Joining two short PDFs takes a few seconds. A big job, such as a report with appendices or a year of invoices, goes better with a little preparation.',
      'The order matters: fix each file, merge, add page numbers, then compress. Doing it the other way round means repeating steps when you find a sideways page at the end.',
    ],
    sections: [
      {
        heading: '1. Clean up each file before you merge',
        body: [
          'Turn sideways scans the right way up with Rotate PDF. You can turn single pages or the whole file.',
          'Take out empty sheets from double-sided scans with Remove Blank Pages, and delete pages you do not need with Remove Pages.',
          'If pages inside one file are in the wrong order, fix them with Organize Pages, which moves each page with arrows.',
        ],
        links: [
          { label: 'Rotate PDF', href: '/tools/rotate-pdf' },
          { label: 'Remove blank pages', href: '/tools/remove-blank-pages' },
          { label: 'Organize pages', href: '/tools/organize-pdf' },
        ],
      },
      {
        heading: '2. Name the files in the order you want',
        body: [
          'Put a number at the start of each file name, such as 01-cover, 02-report and 03-appendix. With ten or more files, this makes a wrong order easy to spot.',
          'Add the files to Merge PDF and check the list from top to bottom. The top file comes first. Use the up and down arrows to move a file.',
        ],
        links: [{ label: 'Merge PDF files', href: '/tools/merge-pdf' }],
      },
      {
        heading: '3. Make the pages match',
        body: [
          'Merging keeps every page at its own size, so A4 pages and US Letter pages can end up in one document. That is fine on screen but can cause trouble when printing.',
          'If the document will be printed, run the merged file through Resize PDF Pages and choose one size for all pages.',
        ],
        links: [{ label: 'Resize PDF pages', href: '/tools/resize-pdf-pages' }],
      },
      {
        heading: '4. Number and shrink the finished file',
        body: [
          'Add page numbers after merging, so they run through the whole document and not through each part.',
          'Compress last. Scans and photos shrink the most. A file that is mostly text is often small already and will not change much.',
        ],
        links: [
          { label: 'Add page numbers', href: '/tools/add-page-numbers' },
          { label: 'Compress PDF', href: '/tools/compress-pdf' },
        ],
      },
    ],
    faqs: [
      {
        question: 'How many PDF files can I merge at once?',
        answer: 'We do not set a limit on the number of files. Your browser holds them in memory, so very large jobs depend on your device. If it struggles, merge in smaller groups and then join the results.',
      },
      {
        question: 'Does merging lower the quality?',
        answer: 'No. Pages are copied as they are. Only compressing changes images.',
      },
      {
        question: 'Are my files uploaded?',
        answer: 'No. The PDF tools in this guide run in your browser, so your documents stay on your device.',
      },
    ],
  },
  {
    slug: 'how-to-compress-pdf-to-100kb',
    title: 'How to Compress a PDF to 100 KB (or Any Size) for Online Forms',
    seoTitle: 'How to Compress PDF to 100 KB for Online Forms | PDFKitFree',
    excerpt: 'Job portals, exam boards and visa sites often reject files over 100 KB or 200 KB. Here is how to get your PDF under the limit without blurry text.',
    date: '2026-11-26',
    readTime: '4 min read',
    category: 'Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'compress-pdf',
    primaryToolName: 'Compress PDF',
    relatedPostSlugs: ['how-to-compress-pdf-without-losing-quality', 'how-to-compress-an-image-to-50kb', 'how-to-make-scanned-pdf-searchable'],
    relatedToolSlugs: ['compress-pdf', 'optimize-web-pdf', 'repair-pdf', 'jpg-to-pdf'],
    content: [
      'Many online application forms set a strict upload limit, often 100 KB, 200 KB or 500 KB per document. A phone scan of a single page can easily be 2 to 5 MB, so the upload fails.',
      'The good news is that most of that size is the scanned image, not the text. Shrinking the image carefully gets almost any one or two page scan under 100 KB while keeping it readable.',
    ],
    sections: [
      {
        heading: 'The quick way: pick your target size',
        body: [
          'Open the Compress PDF to 100 KB page (there are also pages for 50 KB, 200 KB, 500 KB, 1 MB and more).',
          'Drop your PDF into the box. The page tells you straight away if the file is already under the limit.',
          'Press Compress. The tool starts with gentle settings and only uses stronger ones if the file is still too big, so you get the sharpest result that fits.',
          'Download the new PDF. If a file cannot reach the target, for example a long text-only document, you see the smallest size it reached instead of a broken file.',
        ],
      },
      {
        heading: 'Tips when the file is still too big',
        body: [
          'Remove pages you do not need with Remove Pages. Every page of a scan adds size.',
          'Split a long document into separate uploads with Split PDF if the form allows several files.',
          'Scan in black and white or greyscale instead of colour when the form does not need colour.',
          'If you are starting from photos, turn them into a PDF with JPG to PDF first, then compress.',
        ],
      },
      {
        heading: 'Is it safe for ID cards and certificates?',
        body: [
          'Yes. The compression runs inside your browser, on your own phone or computer. The document is never uploaded to a server, which matters for passports, national ID cards, transcripts and bank statements.',
        ],
      },
    ],
    faqs: [
      { question: 'Will the text become blurry?', answer: 'Real text in the PDF is not changed. Scanned pages are images, so they get softer at very small sizes, but the tool always tries the gentlest setting first.' },
      { question: 'Does it work on a phone?', answer: 'Yes, it works in Chrome, Safari, Edge and Firefox on Android and iPhone.' },
    ],
  },
  {
    slug: 'how-to-make-scanned-pdf-searchable',
    title: 'How to Make a Scanned PDF Searchable (Free OCR in Your Browser)',
    seoTitle: 'Make a Scanned PDF Searchable with Free OCR | PDFKitFree',
    excerpt: 'A scanned PDF is just pictures of pages, so you cannot search or copy its text. OCR fixes that. Here is how to do it for free without uploading the file.',
    date: '2026-11-26',
    readTime: '4 min read',
    category: 'Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'ocr-pdf',
    primaryToolName: 'OCR PDF',
    relatedPostSlugs: ['how-to-convert-pdf-to-word', 'how-to-redact-a-pdf-properly', 'how-to-compress-pdf-to-100kb'],
    relatedToolSlugs: ['ocr-pdf', 'extract-text', 'pdf-to-word', 'pdf-to-excel', 'pdf-to-pdfa'],
    content: [
      'When you scan a contract or a book chapter, the PDF holds an image of each page. Pressing Ctrl+F finds nothing, and you cannot copy a sentence into an email.',
      'Optical character recognition (OCR) reads the letters in those images and adds an invisible text layer on top of each page. The PDF looks exactly the same, but now you can search, select and copy the text.',
    ],
    sections: [
      {
        heading: 'Step by step',
        body: [
          'Open the OCR PDF tool and choose your scanned PDF.',
          'Press Run OCR. Each page is read on your device; pages that already contain text are skipped to save time.',
          'Download the searchable PDF, or download the recognised text as a .txt file, or use Copy text to paste it anywhere.',
        ],
      },
      {
        heading: 'Getting the best results',
        body: [
          'Scan at 300 dpi if you can, and keep pages straight. Clear, high-contrast scans give the most accurate text.',
          'OCR currently reads English text. Handwriting and very small print may not be recognised.',
          'Always proofread important numbers such as amounts and dates after OCR.',
        ],
      },
      {
        heading: 'Why browser OCR is more private',
        body: [
          'Most online OCR services upload your document to their servers. PDFKitFree runs the OCR engine inside your browser, so the file and its text never leave your device.',
        ],
      },
    ],
    faqs: [
      { question: 'Will OCR change how my PDF looks?', answer: 'No. The text layer is invisible, so the pages look the same as before.' },
      { question: 'How long does it take?', answer: 'Usually a few seconds per page on a modern computer, a little longer on phones.' },
    ],
  },
  {
    slug: 'how-to-redact-a-pdf-properly',
    title: 'How to Redact a PDF Properly (So the Text Is Really Gone)',
    seoTitle: 'How to Redact a PDF Properly, Free | PDFKitFree',
    excerpt: 'Drawing a black box over text is not redaction: the words are often still there underneath. Here is how to remove sensitive information for real.',
    date: '2026-11-26',
    readTime: '4 min read',
    category: 'Security',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'redact-pdf',
    primaryToolName: 'Redact PDF',
    relatedPostSlugs: ['why-client-side-pdf-tools-are-safer', 'how-to-make-scanned-pdf-searchable'],
    relatedToolSlugs: ['redact-pdf', 'flatten-pdf', 'protect-pdf', 'add-text-pdf', 'annotate-pdf'],
    content: [
      'Every year, court filings and company reports leak private details because someone covered text with a black rectangle. The rectangle hides the words on screen, but the text is still in the file and can be copied out.',
      'Proper redaction removes the content itself. PDFKitFree does this by turning each redacted page into a flattened image with the covered areas blacked out, so there is no hidden text left to recover.',
    ],
    sections: [
      {
        heading: 'Step by step',
        body: [
          'Open Redact PDF and choose your file.',
          'Drag on the page to cover an area, or type words and phrases to find and mark every match automatically.',
          'Check every page using Next page and Previous page. Hover a box to remove it if you marked too much.',
          'Download the redacted document and open it to confirm the text cannot be selected under the black boxes.',
        ],
      },
      {
        heading: 'What to redact',
        body: [
          'Names, phone numbers, addresses, ID and passport numbers, bank details, signatures, and anything covered by a confidentiality agreement.',
          'Remember metadata too: author names and old titles can be stored in the file properties.',
        ],
      },
    ],
    faqs: [
      { question: 'Can redaction be undone?', answer: 'Not from the redacted file. Keep your original somewhere safe in case you need it later.' },
      { question: 'Is the file uploaded?', answer: 'No. Redaction runs in your browser and the document stays on your device.' },
    ],
  },
  {
    slug: 'how-to-sign-pdf-on-phone',
    title: 'How to Sign a PDF on Your Phone Without Printing',
    seoTitle: 'How to Sign a PDF on iPhone or Android, Free | PDFKitFree',
    excerpt: 'No printer, no scanner, no app to install. Sign a PDF with your finger on iPhone or Android in under a minute.',
    date: '2026-11-26',
    readTime: '3 min read',
    category: 'Productivity & Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'sign-pdf',
    primaryToolName: 'Sign PDF',
    relatedPostSlugs: ['how-to-send-a-pdf-for-signature-free', 'how-to-create-and-sign-an-nda-online', 'electronic-signature-legality-guide'],
    relatedToolSlugs: ['nda-generator', 'sign-pdf', 'fill-pdf-form', 'add-image-pdf', 'protect-pdf'],
    content: [
      'Someone emails you a form to sign and you are away from your desk. Printing, signing, scanning and emailing it back takes ages. You can do the whole thing on your phone instead.',
    ],
    sections: [
      {
        heading: 'Step by step',
        body: [
          'Open the Sign PDF tool in Chrome or Safari on your phone and choose the PDF from your files or email attachments.',
          'Draw your signature with your finger, or type your name to create one.',
          'Drag the signature onto the right line with your finger, and add the date.',
          'Download the signed PDF and send it back.',
        ],
      },
      {
        heading: 'Is an electronic signature legal?',
        body: [
          'In many countries, including under the US ESIGN Act and the EU eIDAS rules, a simple electronic signature is valid for most everyday agreements. Some documents, such as wills or property deeds, may still need a wet signature or witnesses. Check with the other party if you are unsure.',
        ],
      },
    ],
    faqs: [
      { question: 'Do I need an account?', answer: 'No. Signing a PDF is free and does not need a sign-up.' },
      { question: 'Is the document uploaded?', answer: 'No. The PDF stays on your phone while you sign it.' },
    ],
  },
  {
    slug: 'how-to-compress-a-video-for-email',
    title: 'How to Compress a Video for Email, Discord or WhatsApp (Free)',
    seoTitle: 'How to Compress a Video for Email & Discord | PDFKitFree',
    excerpt: 'Gmail stops attachments at 25 MB and chat apps have their own limits. Here is how to shrink a phone video to fit, without a watermark or an app.',
    date: '2026-11-27',
    readTime: '4 min read',
    category: 'Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'compress-pdf',
    primaryToolName: 'Video Compressor',
    primaryToolHref: '/compress-video-to/25mb',
    relatedPostSlugs: ['how-to-compress-video-for-whatsapp', 'how-to-compress-video-without-losing-quality', 'how-to-compress-an-image-to-50kb'],
    ctaText: 'Free, no watermark and no account. Most videos are compressed on your own device.',
    relatedToolSlugs: ['video-compressor', 'video-trimmer', 'video-to-mp3'],
    content: [
      'A one minute video from a modern phone is often 100 MB or more. That is far over what email and most chat apps accept, so the upload fails or the app squeezes it into a blurry mess.',
      'You can do better by compressing it yourself to just under the limit. That way you choose the size and keep as much quality as the limit allows.',
    ],
    sections: [
      {
        heading: 'Pick the size you need',
        body: [
          'Email: Gmail and Outlook.com accept attachments up to about 20 to 25 MB, so use Compress Video to 25 MB (or 20 MB to be safe with older mail servers).',
          'Discord: free accounts can upload files up to 20 MB, so use Compress Video to 20 MB. Paid plans allow more.',
          'Forms and support tickets: many accept 5 MB to 50 MB. Check the limit shown on the form and choose the next size down.',
        ],
      },
      {
        heading: 'Step by step',
        body: [
          'Open the page for your size, for example Compress Video to 25 MB.',
          'Add the video. MP4, MOV, WebM and most phone videos work.',
          'Press Compress. The tool spreads the size budget across the whole clip and lowers the resolution only when that gives a cleaner picture.',
          'Check the result. You see the real file size before you download. If it is still over, the tool tries again at a lower bitrate, and tells you honestly if it cannot fit.',
        ],
      },
      {
        heading: 'Getting the best quality',
        body: [
          'Trim the clip first. Every second you cut leaves more of the budget for the seconds you keep.',
          'Shorter clips look much better at small sizes. A 30 second clip at 10 MB looks good; a 10 minute clip at 10 MB will not.',
          'For longer videos, share a link from a cloud drive instead of attaching the file. If you are both online, you can also send it directly from your device to theirs.',
        ],
        links: [{ label: 'File sharing straight to another device', href: '/share-files' }],
      },
    ],
    faqs: [
      { question: 'Is there a watermark?', answer: 'No. The compressed video has no watermark and you do not need an account.' },
      { question: 'Is my video uploaded?', answer: VIDEO_UPLOAD_ANSWER },
      { question: 'Does it work on iPhone?', answer: 'Yes, in Safari and Chrome on iPhone and iPad, and in all major browsers on Android, Windows and Mac.' },
    ],
  },
  {
    slug: 'how-to-compress-an-image-to-50kb',
    title: 'How to Compress a Photo to 50 KB, 20 KB or 100 KB for Online Applications',
    seoTitle: 'How to Compress Image to 50 KB or 20 KB Free | PDFKitFree',
    excerpt: 'Application forms around the world ask for photos and signatures under 20 KB, 50 KB or 100 KB. Here is how to hit the limit and still look sharp.',
    date: '2026-11-27',
    readTime: '3 min read',
    category: 'Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'jpg-to-pdf',
    primaryToolName: 'Compress Image to 50 KB',
    primaryToolHref: '/compress-image-to/50kb',
    relatedPostSlugs: ['how-to-convert-heic-to-jpg', 'how-to-compress-pdf-to-100kb', 'how-to-compress-a-video-for-email'],
    relatedToolSlugs: ['jpg-to-pdf', 'png-to-pdf', 'pdf-to-jpg', 'pdf-to-png'],
    content: [
      'Visa forms, exam registrations, job portals and government services often ask for a passport photo or signature under a tiny size such as 20 KB or 50 KB. A photo straight from a phone is usually 2 to 5 MB.',
      'The trick is to lower the JPG quality before you shrink the picture, because a small drop in quality is almost invisible while smaller dimensions are not.',
    ],
    sections: [
      {
        heading: 'Step by step',
        body: [
          'Open the page for the size the form asks for, such as Compress Image to 50 KB (there are also pages for 10 KB, 20 KB, 30 KB, 100 KB, 200 KB, 500 KB and 1 MB).',
          'Add your photo. JPG, PNG and WebP all work.',
          'The tool finds the highest quality that fits. If even that is too big, it reduces the dimensions a step at a time.',
          'Check the size, dimensions and quality shown, then download the JPG.',
        ],
      },
      {
        heading: 'Tips for photos and signatures',
        body: [
          'Crop to just the face or signature before compressing. Fewer pixels means more quality for the same size.',
          'Use a plain, light background. Busy backgrounds take more bytes.',
          'If the form also gives minimum dimensions, check the dimensions shown after compressing.',
          'If there is no exact limit and you only want smaller files, compress up to 50 pictures at once instead.',
        ],
        links: [{ label: 'Compress many images', href: '/compress-image' }],
      },
    ],
    faqs: [
      { question: 'Is my photo uploaded?', answer: 'No. The image is compressed in your browser and never leaves your device.' },
      { question: 'Why do I get a JPG from a PNG?', answer: 'JPG is far smaller for photos and accepted everywhere. Transparent areas become white.' },
    ],
  },
  {
    slug: 'how-to-create-and-sign-an-nda-online',
    title: 'How to Create, Send and Sign an NDA Online for Free',
    seoTitle: 'How to Sign an NDA Online, Step by Step | PDFKitFree',
    excerpt: 'Need an NDA signed? Here is how to create one from a free template, sign it online, and get the other person’s signature without printing anything.',
    date: '2026-11-27',
    readTime: '5 min read',
    category: 'Business',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'sign-pdf',
    primaryToolName: 'NDA & eSign',
    primaryToolHref: '/nda-esign',
    relatedPostSlugs: ['one-way-vs-mutual-nda', 'how-to-send-a-pdf-for-signature-free', 'electronic-signature-legality-guide'],
    relatedToolSlugs: ['nda-generator', 'sign-pdf', 'validate-signature', 'fill-pdf-form', 'protect-pdf'],
    content: [
      'A non-disclosure agreement (NDA) is a short contract in which one or both sides promise to keep shared information confidential. Startups use them before pitching, companies use them with contractors, and freelancers use them with clients.',
      'This guide explains the two common types and how to prepare and sign one online. It is general information, not legal advice; for anything high-stakes, ask a lawyer in your country.',
    ],
    sections: [
      {
        heading: 'One-way or mutual?',
        body: [
          'One-way (unilateral): only one side shares confidential information, for example a company briefing a contractor.',
          'Mutual (bilateral): both sides share, for example two companies exploring a partnership.',
        ],
      },
      {
        heading: 'What a good NDA covers',
        body: [
          'Who the parties are, and what counts as confidential information.',
          'What the receiving side may and may not do with it, and the exceptions (information that is already public, for example).',
          'How long the obligation lasts, and which country or state law applies.',
        ],
      },
      {
        heading: 'Create and sign it online',
        body: [
          'Open NDA & eSign and choose a one-way or mutual template. Fill in the parties, purpose and duration.',
          'Review the text, then sign by drawing or typing your name.',
        ],
        links: [{ label: 'Create and eSign an NDA', href: '/nda-esign' }, { label: 'Download an NDA template', href: '/nda-templates' }],
      },
      {
        heading: 'Sign an NDA that someone sent you',
        body: [
          'Read it first. Check what counts as confidential, how long the duty lasts, which law applies and whether there are extra promises such as a non-compete clause. Ask for changes before you sign, not after.',
          'Then open the PDF on the Sign an NDA page, add your signature and the date, and download the signed copy. You do not need an account for this.',
        ],
        links: [{ label: 'Sign an NDA you received', href: '/nda-generator' }],
      },
      {
        heading: 'Get the other signature',
        body: [
          'Send the PDF you signed to the other person by email. They can open it on the same page, add their signature and return it.',
          'Check that the returned copy has the same text as the one you signed. Both sides should keep the version with both signatures, and nobody should share confidential details before it is complete.',
        ],
      },
    ],
    faqs: [
      { question: 'Are electronic signatures valid?', answer: 'In many countries, including the US (ESIGN Act), the EU (eIDAS) and the UK, electronic signatures are generally accepted for ordinary contracts such as NDAs. Rules differ by country and document type, so check if you are unsure.' },
      { question: 'Do I need an account?', answer: 'The NDA templates need a free account so your signing records are kept. Signing a PDF you already have does not.' },
    ],
  },
  {
    slug: 'how-to-compress-video-without-losing-quality',
    title: 'How to Compress a Video Without Losing Quality You Can See',
    seoTitle: 'Compress Video Without Losing Quality, Free | PDFKitFree',
    excerpt: 'Every smaller video gives up some detail, but you can often hide the loss. Here are the settings to choose, in the order that matters.',
    date: '2026-12-23',
    readTime: '4 min read',
    category: 'Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'video-compressor',
    primaryToolName: 'Video Compressor',
    primaryToolHref: '/video-compressor',
    ctaText: 'Free, no watermark and no account. Most videos are compressed on your own device.',
    relatedToolSlugs: ['video-compressor', 'video-trimmer', 'video-muter', 'video-to-gif'],
    relatedPostSlugs: ['how-to-compress-video-for-whatsapp', 'how-to-compress-a-video-for-email', 'how-to-compress-an-image-to-50kb'],
    content: [
      'Compressing a video almost always removes some information. What you can do is remove detail that nobody will notice. A phone recording often uses far more data than it needs for a small screen, so there is usually room to shrink it.',
      'The steps below go from no visible loss to more. Stop as soon as the file is small enough.',
    ],
    sections: [
      {
        heading: '1. Cut the parts you do not need',
        body: [
          'File size grows with length. Removing ten seconds at the start and end makes the file smaller, and you do not have to lower the quality of the rest to get there.',
        ],
        links: [{ label: 'Trim a video', href: '/tools/video-trimmer' }],
      },
      {
        heading: '2. Start with High Quality',
        body: [
          'In the Video Compressor, choose High Quality and keep Match Original as the resolution. Check the estimated size before you start.',
          'As a guide, one minute of 1080p video comes to about 34 MB on High Quality, 21 MB on Balanced and 12 MB on Small File. The real size depends on your clip and browser.',
          'If the estimate is close to your original size, the video is already well compressed. Compressing it again would cost quality and save little.',
        ],
        links: [{ label: 'Open the Video Compressor', href: '/video-compressor' }],
      },
      {
        heading: '3. Lower the resolution before the quality',
        body: [
          'If the file is still too big, go down one step in resolution, for example from 4K to 1080p, or from 1080p to 720p. On a phone, 720p usually still looks sharp.',
          'A clean 720p video tends to look better than a 1080p video with blocky patches, because the same amount of data is spread over fewer pixels.',
          'Keep the higher resolution for screen recordings and slides, where small text has to stay readable.',
        ],
      },
      {
        heading: '4. Keep the original and compress once',
        body: [
          'Each round of compression removes more detail. Always start again from the original file instead of compressing a copy that is already compressed.',
          'Watch the result at full screen before you delete anything. Look at faces, text and fast movement, because problems show there first.',
        ],
      },
      {
        heading: 'What to expect from the tool',
        body: [
          'Videos your browser can open are processed as they play, so a three minute clip takes about three minutes. Keep the tab open and in front until it finishes.',
          'The result has up to 30 frames per second. If you need smooth 60 frames per second footage, such as sport or gaming, use a desktop program instead.',
          'If you have to meet a fixed limit, use a page that aims for an exact size.',
        ],
        links: [
          { label: 'Compress a video to 10 MB', href: '/compress-video-to/10mb' },
          { label: 'Compress a video to 25 MB', href: '/compress-video-to/25mb' },
        ],
      },
    ],
    faqs: [
      { question: 'Can a video be compressed with no quality loss at all?', answer: 'Not in a way that saves much space. Normal video compression always drops some detail. The aim is to keep the loss too small to see at the size people will watch it.' },
      { question: 'Which setting should I choose?', answer: 'Start with High Quality at the original resolution. If the file is too big, go down one resolution step, then try Balanced.' },
      { question: 'Is my video uploaded?', answer: VIDEO_UPLOAD_ANSWER },
    ],
  },
  {
    slug: 'how-to-send-a-pdf-for-signature-free',
    title: 'How to Send a PDF for Signature for Free',
    seoTitle: 'How to Send a PDF for Signature for Free | PDFKitFree',
    excerpt: 'You can collect a signature with a free signing page and an ordinary email. Here is the process, and when a paid e-signature service is worth it.',
    date: '2026-12-23',
    readTime: '4 min read',
    category: 'Business',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'sign-pdf',
    primaryToolName: 'Sign PDF',
    relatedToolSlugs: ['sign-pdf', 'nda-esign', 'fill-pdf-form', 'word-to-pdf', 'compare-pdf'],
    relatedPostSlugs: ['how-to-create-and-sign-an-nda-online', 'how-to-sign-pdf-on-phone', 'how-to-verify-a-pdf-signature'],
    content: [
      'Services that send documents for signature often limit how many you can send for free, or ask you to start a subscription. For one contract, quote or form, you can do it with email and a free signing tool.',
      'PDFKitFree does not send the email for you. You send the file yourself, and the other person signs it in their browser without an account.',
    ],
    sections: [
      {
        heading: 'Step by step',
        body: [
          'Save the final version as a PDF. If it is a Word document, convert it first, so the layout stays the same on every device.',
          'Sign your part, if you need to. Open the PDF in Sign PDF, add your signature and the date, and download it.',
          'Email the PDF with a link to the signing page. Say which page to sign and when you need it back.',
          'The other person opens the PDF on that page, adds their signature and sends the signed copy back to you.',
          'Check the returned copy, then send the final version to everyone who signed.',
        ],
        links: [
          { label: 'Sign a PDF', href: '/tools/sign-pdf' },
          { label: 'Convert Word to PDF', href: '/tools/word-to-pdf' },
        ],
      },
      {
        heading: 'A message you can copy',
        body: [
          '“Hi, the agreement is attached. Please sign on page 3 and send it back by Friday. You can sign it for free, without an account, at pdfkitfree.online/tools/sign-pdf. Please keep a copy for yourself.”',
        ],
      },
      {
        heading: 'Check the copy you get back',
        body: [
          'A PDF can be changed before it is returned. Compare the text with the version you sent, above all the names, amounts and dates.',
          'Keep the emails with the signed file. They help to show who sent it and when.',
        ],
        links: [{ label: 'Compare two PDFs', href: '/tools/compare-pdf' }],
      },
      {
        heading: 'More than one signer',
        body: [
          'Send the file to one person at a time and pass on the latest signed copy. If several people sign separate copies at once, you end up with several files that each have one signature.',
        ],
      },
      {
        heading: 'When a dedicated service is the better choice',
        body: [
          'Use an e-signature service when you need reminders, a fixed signing order, a log of who opened and signed the file, or an identity check. It also makes sense when you send many documents each month.',
          'Some documents need a handwritten, witnessed or certificate-based signature. The rules depend on the country and the type of document, so check first for property, family and court papers.',
        ],
      },
    ],
    faqs: [
      { question: 'Does the other person need an account?', answer: 'No. They can open the PDF in Sign PDF, add their signature and download it without signing up.' },
      { question: 'Can PDFKitFree email the document or remind people?', answer: 'No. You send the file yourself by email or chat. We also cannot show you whether the other person has opened or signed it.' },
      { question: 'Should I put a password on the PDF first?', answer: 'Not before it is signed, because a protected PDF has to be unlocked before a signature can be added. You can protect the final copy once everyone has signed.' },
    ],
  },
  {
    slug: 'how-to-verify-a-pdf-signature',
    title: 'How to Verify a PDF Signature for Free',
    seoTitle: 'How to Verify a PDF Signature Online or Offline | PDFKitFree',
    excerpt: 'Find out whether a PDF is digitally signed, who signed it and whether the file was changed afterwards, using free tools.',
    date: '2026-12-23',
    readTime: '3 min read',
    category: 'Security',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'validate-signature',
    primaryToolName: 'the signature check',
    relatedToolSlugs: ['validate-signature', 'compare-pdf', 'inspect-pdf', 'sign-pdf'],
    relatedPostSlugs: ['electronic-signature-legality-guide', 'how-to-send-a-pdf-for-signature-free'],
    content: [
      'A signature you can see on the page proves very little by itself. Anyone can paste a picture of a signature into a PDF. What software can verify is a digital signature, which is stored inside the file together with a certificate.',
      'So the first question is which kind you have.',
    ],
    sections: [
      {
        heading: 'Step 1: see if there is a digital signature',
        body: [
          'Open the PDF in our signature check. It tells you whether the file contains a digital signature. The file is read in your browser and is not uploaded.',
          'This first check does not tell you whether the signature is genuine.',
        ],
        links: [{ label: 'Check a PDF for a signature', href: '/tools/validate-signature' }],
      },
      {
        heading: 'Step 2: verify it in Adobe Acrobat Reader',
        body: [
          'Open the file in Adobe Acrobat Reader, which is free, and open the Signatures panel. Choose the option to validate the signatures.',
          'Look at three things: the name of the signer, whether the certificate is trusted, and whether the document was changed after it was signed.',
        ],
      },
      {
        heading: 'What the result means',
        body: [
          'Signature is valid: the file has not been changed since it was signed, and Acrobat Reader trusts the certificate.',
          'Identity is unknown or could not be verified: the certificate is not on the list that Acrobat Reader trusts. The signature may still be genuine. Ask the signer or the organization how to confirm the certificate.',
          'Signature is invalid, or the document was changed: do not rely on this copy. Ask for the original file.',
        ],
      },
      {
        heading: 'If there is only a drawn or typed signature',
        body: [
          'There is no certificate to check, so confirm it with the person. Call or write to them using contact details you already have, not the ones in the document.',
          'If you have your own copy of the text, compare the two files to spot changed words or numbers.',
        ],
        links: [{ label: 'Compare two PDFs', href: '/tools/compare-pdf' }],
      },
    ],
    faqs: [
      { question: 'Can I verify a PDF signature online?', answer: 'You can check online whether a PDF contains a digital signature. To confirm the signer and see later changes, use software that checks certificates, such as Adobe Acrobat Reader.' },
      { question: 'Why does a valid signature disappear after printing or scanning?', answer: 'The digital signature is part of the original file, not of the picture on the page. A scan or a new PDF made by printing does not contain it, so always keep the original.' },
      { question: 'Do signatures made with PDFKitFree Sign PDF pass this check?', answer: 'No. Sign PDF adds a visible electronic signature without a certificate, so this check reports that no digital signature was found.' },
    ],
  },
  {
    slug: 'how-to-compress-pdf-without-losing-quality',
    title: 'How to Compress a PDF Without Losing Quality You Can See',
    seoTitle: 'Compress PDF Without Losing Quality, Free | PDFKitFree',
    excerpt: 'Find out what makes your PDF big, then pick the setting that shrinks it and keeps text sharp. Includes what to do when the file hardly gets smaller.',
    date: '2026-12-24',
    readTime: '4 min read',
    category: 'Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'compress-pdf',
    primaryToolName: 'Compress PDF',
    ctaText: 'Free, no account and no watermark. Your PDF is compressed in your browser and is not uploaded.',
    relatedToolSlugs: ['compress-pdf', 'remove-pages', 'extract-pages', 'grayscale-pdf'],
    relatedPostSlugs: ['how-to-compress-pdf-to-100kb', 'how-to-compress-pdf-for-email'],
    content: [
      'In most large PDFs, nearly all of the size comes from pictures: photos, scans and screenshots. The text takes very little space. So a good way to shrink a PDF is to make the pictures smaller and leave the text alone.',
      'That is how our compressor works. Text and drawn graphics stay as sharp as before, and only the pictures lose some detail.',
    ],
    sections: [
      {
        heading: 'First, find out what kind of PDF you have',
        body: [
          'Try to select a sentence with the mouse or your finger. If you can select words, the page has real text. If you can only select the whole page, or nothing at all, it is a scan, which means every page is one large picture.',
          'A PDF with real text and some photos can shrink a lot with no change to the text. A scan can shrink a lot too, but the letters are part of the picture, so go one step at a time and check them.',
        ],
      },
      {
        heading: 'Pick the gentlest setting that is small enough',
        body: [
          'Light removes unused data only and does not touch the pictures. Use it when nothing may change. The saving is often small.',
          'Balanced reduces very large pictures to a size that is still sharp on a screen. Start here for most files.',
          'Smallest makes pictures clearly softer. Keep it for upload limits, and check small print in scans.',
          'If the file does not get smaller, you get the original back, so you cannot end up with a bigger file.',
        ],
        links: [{ label: 'Compress a PDF', href: '/tools/compress-pdf' }],
      },
      {
        heading: 'Remove what nobody needs',
        body: [
          'Taking out pages costs no quality at all. Delete blank backs of scans, old drafts and attachments that were already sent.',
          'If the other person needs only a few pages, send just those.',
        ],
        links: [
          { label: 'Remove pages', href: '/tools/remove-pages' },
          { label: 'Remove blank pages', href: '/tools/remove-blank-pages' },
          { label: 'Extract pages', href: '/tools/extract-pages' },
        ],
      },
      {
        heading: 'Why some PDFs hardly shrink',
        body: [
          'A file that is mostly text is often small already, and there is little left to remove. Embedded fonts also take space, and the compressor does not change them.',
          'Pictures in print colours (CMYK) and some unusual formats are left as they are, because changing them could shift the colours.',
          'If you made the document yourself, go back to Word or PowerPoint, make the photos smaller there and export the PDF again.',
        ],
      },
      {
        heading: 'Compress once, from the original',
        body: [
          'Every round of picture compression removes more detail. If the result is not right, go back to the original file and choose another setting. Do not compress the compressed copy.',
          'If a form asks for an exact limit, use a page that aims for that size.',
        ],
        links: [
          { label: 'Under 200 KB', href: '/compress-pdf-to/200kb' },
          { label: 'Under 500 KB', href: '/compress-pdf-to/500kb' },
          { label: 'Under 1 MB', href: '/compress-pdf-to/1mb' },
        ],
      },
    ],
    faqs: [
      { question: 'Can I compress a PDF with no quality loss at all?', answer: 'Yes, with the Light setting, which only removes unused data. The saving is often small. Larger savings come from the pictures, and those always lose a little detail.' },
      { question: 'Will the text get blurry?', answer: 'Real text stays sharp at every setting. In a scan the text is part of the picture, so it gets softer at the strongest setting.' },
      { question: 'Can I still search and copy text afterwards?', answer: 'Yes. Text that could be selected before can still be selected.' },
    ],
  },
  {
    slug: 'how-to-convert-pdf-to-word',
    title: 'How to Convert a PDF to Word: Which Free Way Fits Your File',
    seoTitle: 'How to Convert PDF to Word for Free | PDFKitFree',
    excerpt: 'Do you need the words, the layout, a table or a scan? Each one has a different best way to get from PDF to Word. Here is how to choose, for free.',
    date: '2026-12-24',
    readTime: '4 min read',
    category: 'Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'pdf-to-word',
    primaryToolName: 'PDF to Word',
    ctaText: 'Free and without an account. It copies the text of your PDF into a .docx file, in your browser.',
    relatedToolSlugs: ['pdf-to-word', 'ocr-pdf', 'pdf-to-excel', 'add-text-pdf'],
    relatedPostSlugs: ['how-to-make-scanned-pdf-searchable', 'how-to-send-a-pdf-for-signature-free'],
    content: [
      'A PDF stores where each letter sits on the page. It usually does not store paragraphs, headings or tables the way Word does. Every converter has to guess these, which is why the result often needs some work.',
      'So decide first what you want to do with the file. That tells you which way is quickest.',
    ],
    sections: [
      {
        heading: 'You only need the words',
        body: [
          'Use our PDF to Word tool. It puts the text of each page into a .docx file that opens in Word, Google Docs and LibreOffice.',
          'It does not keep the layout. Pictures, tables, columns and paragraph breaks are left out, and each page arrives as one block of text. That is fine when you want to quote, translate or rewrite something.',
        ],
        links: [{ label: 'Convert PDF to Word', href: '/tools/pdf-to-word' }],
      },
      {
        heading: 'You need the same layout',
        body: [
          'If you have Microsoft Word on a computer, choose File, then Open, and pick the PDF. Word makes an editable copy and leaves the PDF as it is.',
          'Microsoft says this works best with documents that are mostly text, such as business letters and legal papers. Pages with many graphics, tables with spaced cells and footnotes that run over two pages often come out wrong.',
          'Compare the new document with the PDF before you use it, above all numbers and lists.',
        ],
      },
      {
        heading: 'Your PDF is a scan',
        body: [
          'A scan is a picture, so there are no words to convert yet. Run text recognition (OCR) first, download the searchable PDF, and convert that file.',
          'Our OCR reads English text. Check names, dates and amounts, because OCR can mix up characters that look alike.',
        ],
        links: [{ label: 'Run OCR on a scan', href: '/tools/ocr-pdf' }],
      },
      {
        heading: 'You want the table',
        body: [
          'Take it to a spreadsheet and not to Word. PDF to Excel rebuilds rows and columns, and you can paste the finished table into Word from there.',
        ],
        links: [{ label: 'Convert PDF to Excel', href: '/tools/pdf-to-excel' }],
      },
      {
        heading: 'You may not need Word at all',
        body: [
          'For a small change, work on the PDF itself. You can add a line of text, fill in a form, sign it or remove a page, and the rest of the layout stays as it was.',
        ],
        links: [
          { label: 'Add text', href: '/tools/add-text-pdf' },
          { label: 'Fill in a form', href: '/tools/fill-pdf-form' },
          { label: 'Sign the PDF', href: '/tools/sign-pdf' },
        ],
      },
    ],
    faqs: [
      { question: 'Can I convert PDF to Word for free?', answer: 'Yes. Our tool is free and needs no account. It copies the text only. To keep the layout, open the PDF in Microsoft Word if you have it.' },
      { question: 'Why does my converted file look different?', answer: 'A PDF does not store paragraphs, columns and tables the way Word does, so a converter has to guess or leave them out.' },
      { question: 'Is my PDF uploaded?', answer: 'Not with our tools. PDF to Word, OCR and PDF to Excel all work in your browser.' },
    ],
  },
  {
    slug: 'how-to-compress-video-for-whatsapp',
    title: 'How to Compress a Video for WhatsApp and Keep It Clear',
    seoTitle: 'How to Compress a Video for WhatsApp Free | PDFKitFree',
    excerpt: 'WhatsApp makes videos smaller by itself, often too much. Learn how to prepare a clip, send it in better quality and handle videos that are too long.',
    date: '2026-12-24',
    readTime: '4 min read',
    category: 'Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'video-compressor',
    primaryToolName: 'Video Compressor',
    primaryToolHref: '/video-compressor',
    ctaText: 'Free, no watermark and no account. Most videos are compressed on your own device.',
    relatedToolSlugs: ['video-compressor', 'video-trimmer', 'video-muter', 'video-rotator'],
    relatedPostSlugs: ['how-to-compress-video-without-losing-quality', 'how-to-compress-a-video-for-email', 'how-to-send-files-from-phone-to-pc-without-cable'],
    content: [
      'When you send a video in a WhatsApp chat, the app compresses it so that it travels quickly. A clip that looked sharp on your phone can look soft on the other side.',
      'You get a better result when you prepare the clip yourself and choose how it is sent.',
    ],
    sections: [
      {
        heading: '1. Trim it first',
        body: [
          'Cut the start and the end so that only the important part is left. A shorter clip is smaller, uploads faster and is more likely to be watched.',
          'Our trimmer saves clips of up to two minutes. For a longer part, use the edit button in your phone gallery.',
        ],
        links: [{ label: 'Trim a video', href: '/tools/video-trimmer' }],
      },
      {
        heading: '2. Compress it to a size that suits you',
        body: [
          'For a clip you want to look good, open the Video Compressor and choose Balanced at 720p. On a phone screen that usually looks clear.',
          'If your connection is slow, or the other person pays for mobile data, use the page for 16 MB. It lowers the quality only as far as it has to.',
          'Keep the tab open while it works. A clip that lasts one minute takes about one minute.',
        ],
        links: [
          { label: 'Open the Video Compressor', href: '/video-compressor' },
          { label: 'Compress a video to 16 MB', href: '/compress-video-to/16mb' },
        ],
      },
      {
        heading: '3. Choose how WhatsApp sends it',
        body: [
          'As a video: attach it from the gallery and tap the HD button before you send, if WhatsApp shows one. HD keeps more detail than the standard setting, but the video is still compressed.',
          'As a document: attach it with the Document option and pick the file. WhatsApp then sends the file as it is. The other person sees a file and not a preview, and has to download it first.',
          'If you have already compressed the clip yourself, sending it as a document avoids a second round of compression.',
        ],
      },
      {
        heading: 'If the video still will not send',
        body: [
          'Check the length and size first. WhatsApp has limits for both, and they change between versions, so the message in the app is the best guide.',
          'Choose MP4 as the output format. Some browsers can only save WebM, and not every phone plays WebM in a chat. The compressor shows you which format you got.',
          'For a whole wedding or match, share a link from a cloud drive. Compressing an hour of video to chat size leaves very little to look at.',
          'If the other person is online at the same time, you can also send the original straight to their device, without making it smaller.',
        ],
        links: [{ label: 'Sharing files straight to another device', href: '/share-files' }],
      },
    ],
    faqs: [
      { question: 'Why are my WhatsApp videos blurry?', answer: 'WhatsApp compresses videos sent as media to save data. Choose HD before sending, or send the file as a document to skip that step.' },
      { question: 'What is a good size for a WhatsApp video?', answer: 'About 16 MB is quick to send and download for a short clip. Larger files work too, but they take longer and use more mobile data.' },
      { question: 'Is my video uploaded when I compress it here?', answer: VIDEO_UPLOAD_ANSWER },
    ],
  },
  {
    slug: 'one-way-vs-mutual-nda',
    title: 'One-Way or Mutual NDA: Which One Do You Need?',
    seoTitle: 'One-Way vs Mutual NDA: Which Do You Need? | PDFKitFree',
    excerpt: 'A one-way NDA protects one side, a mutual NDA protects both. See examples for freelancers, investors and partners, and the mistakes to avoid.',
    date: '2026-12-24',
    readTime: '4 min read',
    category: 'Business',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'nda-esign',
    primaryToolName: 'the NDA templates',
    primaryToolHref: '/nda-esign',
    ctaText: 'Choose a one-way or mutual template, fill it in and sign it online. Needs a free account.',
    relatedToolSlugs: ['nda-esign', 'nda-generator', 'sign-pdf', 'compare-pdf'],
    relatedPostSlugs: ['how-to-create-and-sign-an-nda-online', 'electronic-signature-legality-guide', 'how-to-send-a-pdf-for-signature-free'],
    content: [
      'A non-disclosure agreement (NDA) is a promise to keep certain information private. The first choice is who makes that promise: one side or both.',
      'Ask one question. During this work, who will hear something they should not pass on? The answer tells you which type to use.',
    ],
    sections: [
      {
        heading: 'When a one-way NDA is enough',
        body: [
          'In a one-way (unilateral) NDA, one side shares and the other side keeps it private.',
          'You brief a freelancer or agency on a product that is not public yet.',
          'You show a supplier your drawings so that they can quote a price.',
          'A new employee gets access to customer lists or source code.',
        ],
      },
      {
        heading: 'When you need a mutual NDA',
        body: [
          'In a mutual (bilateral) NDA, both sides share and both sides keep it private.',
          'Two companies talk about a joint product and show each other their plans.',
          'A buyer looks at a business and explains how the purchase would be paid for.',
          'A software company sees customer data while the customer sees its future prices.',
        ],
      },
      {
        heading: 'If you are not sure',
        body: [
          'A mutual NDA is often quicker to agree on, because both sides have the same duties. But do not promise more than you need to. If you will not receive anything private, you have no reason to accept duties of your own.',
          'If the other side sends a one-way NDA that protects only them, and you will share private information too, ask for a mutual version before you start.',
          'Many investors do not sign NDAs before a first meeting. In that case, keep the details that matter most for later.',
        ],
      },
      {
        heading: 'Four mistakes to avoid',
        body: [
          'Wrong names. Use the registered company name, not the brand, and make sure the person who signs is allowed to.',
          'A definition that is too wide. "Everything we ever say" is hard to follow. Name the project and the kinds of information.',
          'No end date. Agree how long the duty lasts, and whether trade secrets are protected for longer.',
          'Signing too late. An NDA normally covers what you share after it starts. If you have already shared something, say so in the text.',
        ],
      },
      {
        heading: 'Create it and sign it',
        body: [
          'Our templates come in both types. Download one in Word or PDF, or let the generator fill in the parties, purpose, length and law. Read the full text before you sign.',
          'If the other side sent you their NDA as a PDF, you can sign it without an account.',
          'This guide is general information and not legal advice. Rules differ between countries, so ask a lawyer when a lot depends on it.',
        ],
        links: [
          { label: 'Create an NDA', href: '/nda-esign' },
          { label: 'Mutual NDA template', href: '/nda-templates/mutual-nda' },
          { label: 'One-way NDA template', href: '/nda-templates/one-way-nda' },
          { label: 'Sign an NDA you received', href: '/nda-generator' },
        ],
      },
    ],
    faqs: [
      { question: 'Is a unilateral NDA the same as a one-way NDA?', answer: 'Yes. One side shares private information and the other promises to protect it. A mutual NDA is also called bilateral.' },
      { question: 'Do both sides sign a one-way NDA?', answer: 'It is common for both to sign, so that each side has a complete copy. The side that receives the information must sign, because it makes the promise.' },
      { question: 'Can I change a one-way NDA into a mutual one?', answer: 'Yes, if the other side agrees. Starting from a mutual template is easier than rewriting each clause.' },
    ],
  },
  {
    slug: 'how-to-convert-jpg-to-pdf',
    title: 'How to Turn Photos into One PDF on iPhone, Android or Computer',
    seoTitle: 'How to Convert JPG to PDF on Any Device | PDFKitFree',
    excerpt: 'Turn phone photos of documents into one PDF in the right order, with no app. Includes tips for sharp pages, iPhone HEIC photos and small file sizes.',
    date: '2026-12-24',
    readTime: '3 min read',
    category: 'Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'jpg-to-pdf',
    primaryToolName: 'JPG to PDF',
    ctaText: 'Free and without an account. Your photos stay on your device.',
    relatedToolSlugs: ['jpg-to-pdf', 'image-to-pdf', 'png-to-pdf', 'compress-pdf'],
    relatedPostSlugs: ['how-to-compress-pdf-to-100kb', 'how-to-convert-heic-to-jpg', 'how-to-make-scanned-pdf-searchable'],
    content: [
      'Schools, banks and offices often want one PDF, but what you have is a row of photos on your phone. You can join them in your browser on any device, without a scanner or an app.',
    ],
    sections: [
      {
        heading: 'Take photos that look like a scan',
        body: [
          'Put the paper on a dark, flat surface near a window. Hold the phone straight above it and keep your shadow off the page.',
          'Crop each photo to the edges of the paper in your gallery app, and turn it the right way up. Cropping also makes the PDF smaller.',
        ],
      },
      {
        heading: 'Make the PDF',
        body: [
          'Open JPG to PDF and choose all the photos at once. On a phone, the picker opens your gallery.',
          'Put them in order with the up and down arrows. Each photo becomes one page.',
          'Choose A4, or US Letter if you are in the US or Canada, when the document may be printed. Keep Auto if it will only be read on a screen.',
          'Press Create PDF, then Download PDF. On an iPhone, the file goes to the Downloads folder in the Files app.',
        ],
        links: [{ label: 'Convert JPG to PDF', href: '/tools/jpg-to-pdf' }],
      },
      {
        heading: 'If your iPhone photos are HEIC files',
        body: [
          'iPhones save photos as HEIC by default. JPG to PDF accepts only JPG files, so use Image to PDF for HEIC. It also takes PNG and WebP, and you can mix them.',
        ],
        links: [{ label: 'Convert HEIC and other images to PDF', href: '/tools/image-to-pdf' }],
      },
      {
        heading: 'When the PDF is too big to upload',
        body: [
          'A few phone photos can add up to 20 MB or more. Compress the finished PDF, or use a page for the exact limit of the form.',
          'Check the smallest print before you send it.',
        ],
        links: [
          { label: 'Compress a PDF', href: '/tools/compress-pdf' },
          { label: 'Get it under 200 KB', href: '/compress-pdf-to/200kb' },
          { label: 'Get it under 1 MB', href: '/compress-pdf-to/1mb' },
        ],
      },
    ],
    faqs: [
      { question: 'Can I add photos to a PDF I already have?', answer: 'Turn the photos into a PDF first, then join the two files with Merge PDF.' },
      { question: 'Is it safe for photos of an ID card?', answer: 'The PDF is made in your browser and the photos are not uploaded to us. Take care with where you send the finished file.' },
      { question: 'Can I get one PDF per photo?', answer: 'Yes. Add one photo at a time, or make one PDF and split it into single pages with Split PDF.' },
    ],
  },
  {
    slug: 'how-to-password-protect-a-pdf',
    title: 'How to Password Protect a PDF for Free',
    seoTitle: 'How to Password Protect a PDF for Free | PDFKitFree',
    excerpt: 'Lock a PDF so only the right person can open it. How to add a password without Acrobat, choose a strong one and send it safely.',
    date: '2026-12-24',
    readTime: '3 min read',
    category: 'Security',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'protect-pdf',
    primaryToolName: 'Protect PDF',
    ctaText: 'Free and without an account. The file is encrypted in your browser, and we never see it or the password.',
    relatedToolSlugs: ['protect-pdf', 'unlock-pdf', 'redact-pdf', 'edit-pdf-metadata'],
    relatedPostSlugs: ['how-to-remove-password-from-pdf', 'how-to-redact-a-pdf-properly', 'why-client-side-pdf-tools-are-safer'],
    content: [
      'An email can reach the wrong person, and a shared computer keeps old downloads. A password on the PDF means that whoever finds the file still cannot read it.',
    ],
    sections: [
      {
        heading: 'Add a password in your browser',
        body: [
          'Finish the document first. Sign it, merge it and compress it before you lock it, because most tools cannot change a protected file.',
          'Open Protect PDF, choose the file and type a password. You type it once and it is hidden, so go slowly.',
          'Click Encrypt & Protect PDF and download the new file. Open it once to test the password. Your original stays unprotected on your device.',
        ],
        links: [{ label: 'Protect a PDF', href: '/tools/protect-pdf' }],
      },
      {
        heading: 'Choose a password that holds',
        body: [
          'Length matters most. Three or four unrelated words, such as a colour, an animal and a place with a number between them, are easier to type than random signs and hard to guess.',
          'Avoid birthdays, phone numbers and the name on the document. Someone with the file can try as many passwords as they like, without being locked out.',
          'Save the password in a password manager. Nobody can reset it for you.',
        ],
      },
      {
        heading: 'Send the password separately',
        body: [
          'If the PDF goes by email, send the password by text message or tell the person on the phone. When both are in the same email, the password protects nothing.',
          'If you send documents to the same person often, agree on one password for all of them in person.',
        ],
      },
      {
        heading: 'What a password cannot do',
        body: [
          'The person who has the password can print, copy and forward the document, or save a version without a password.',
          'If part of the page is not meant for them, remove that part with redaction. If you want to discourage sharing, add a watermark with their name.',
        ],
        links: [
          { label: 'Redact a PDF', href: '/tools/redact-pdf' },
          { label: 'Add a watermark', href: '/tools/add-watermark' },
        ],
      },
    ],
    faqs: [
      { question: 'Can I protect a PDF without Adobe Acrobat?', answer: 'Yes. You can add a password in your browser for free with Protect PDF. LibreOffice and Preview on a Mac can do it too.' },
      { question: 'Will the other person need special software?', answer: 'No. Current versions of Acrobat Reader, Chrome, Edge and Apple Preview ask for the password and then show the file.' },
      { question: 'What if I forget the password?', answer: 'We cannot help, because the password is never sent to us. Go back to your original file and protect it again.' },
    ],
  },
  {
    slug: 'how-to-remove-password-from-pdf',
    title: 'How to Remove a Password from a PDF You Can Open',
    seoTitle: 'How to Remove a Password from a PDF | PDFKitFree',
    excerpt: 'Know the password but tired of typing it? Two free ways to save a copy of your PDF without it, and what to do if you have forgotten it.',
    date: '2026-12-24',
    readTime: '3 min read',
    category: 'Security',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'unlock-pdf',
    primaryToolName: 'Unlock PDF',
    ctaText: 'Free and without an account. Your PDF and password stay in your browser.',
    relatedToolSlugs: ['unlock-pdf', 'protect-pdf', 'merge-pdf', 'compress-pdf'],
    relatedPostSlugs: ['how-to-password-protect-a-pdf', 'how-to-merge-pdf-files-online'],
    content: [
      'Banks, employers and phone companies often send PDFs with a password. That makes sense in an email, but it is a nuisance in your own records, and years later you may not remember the password.',
      'If you know it, you can save a copy without it. This guide does not cover breaking into files that belong to someone else.',
    ],
    sections: [
      {
        heading: 'Way 1: unlock it in your browser',
        body: [
          'Open Unlock PDF and choose the file. Type the password and click Unlock PDF, then download the copy.',
          'Text, links and pages stay as they were. The file and the password are not uploaded.',
        ],
        links: [{ label: 'Unlock a PDF', href: '/tools/unlock-pdf' }],
      },
      {
        heading: 'Way 2: print it to a new PDF',
        body: [
          'Our tool opens the common RC4 and 256-bit AES encryption types. Many files use 128-bit AES, which it does not support. If you are sure the password is right and it still fails, that is the likely reason.',
          'In that case, open the PDF in Chrome or Edge and enter the password. Choose Print, set the printer to Save as PDF and save it. The new file has no password.',
          'Printing can remove links, form fields and bookmarks, so keep the original too. It does not work if the author has blocked printing.',
        ],
      },
      {
        heading: 'If the file opens but you cannot print or copy',
        body: [
          'Some PDFs open without a password and only restrict what you can do. Try Unlock PDF with the password box empty, and do it only if you have the right to use the document that way.',
        ],
      },
      {
        heading: 'If you forgot the password',
        body: [
          'Look at the email that came with the file. Banks often describe the password there, for example the last digits of your phone number and your year of birth.',
          'Ask the sender for a new copy, or download the document again from your account. Be careful with sites that promise to unlock any PDF, because you would be giving them the document.',
        ],
      },
      {
        heading: 'Store the unlocked copy safely',
        body: [
          'Anyone who can open your folder can now read the file. Keep it on a device with a screen lock, and use the protected version when you send it on.',
        ],
        links: [{ label: 'Add a new password', href: '/tools/protect-pdf' }],
      },
    ],
    faqs: [
      { question: 'Can I remove a password I do not know?', answer: 'No. Our tool needs the password that opens the file. Ask the sender for it or for a new copy.' },
      { question: 'Can I unlock several PDFs at once?', answer: 'No, one at a time. Afterwards you can join the unlocked files with Merge PDF.' },
      { question: 'Does it work on an iPhone or Android phone?', answer: 'Yes. Open the page in your phone browser, choose the file and enter the password.' },
    ],
  },
  {
    slug: 'how-to-convert-pdf-to-jpg',
    title: 'How to Save a PDF as a JPG Picture',
    seoTitle: 'How to Convert PDF to JPG: One Page or All | PDFKitFree',
    excerpt: 'Turn one page or a whole PDF into pictures on any device, choose between JPG and PNG, and keep small text easy to read.',
    date: '2026-12-24',
    readTime: '3 min read',
    category: 'Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'pdf-to-jpg',
    primaryToolName: 'PDF to JPG',
    ctaText: 'Free and without an account. Your PDF is converted in your browser.',
    relatedToolSlugs: ['pdf-to-jpg', 'pdf-to-png', 'extract-images', 'extract-pages'],
    relatedPostSlugs: ['how-to-convert-jpg-to-pdf', 'how-to-compress-an-image-to-50kb', 'how-to-split-pdf-pages'],
    content: [
      'A picture is easier to share than a document. It shows up straight away in a chat, fits on a slide and can be posted on social media. Here is how to get one from a PDF.',
    ],
    sections: [
      {
        heading: 'Convert the whole PDF',
        body: [
          'Open PDF to JPG, choose your file and click Export as JPG. You get a ZIP file with one numbered picture per page.',
          'On Windows, right-click the ZIP and choose Extract All. On a Mac, double-click it. On a phone, tap it in the Files app.',
        ],
        links: [{ label: 'Convert PDF to JPG', href: '/tools/pdf-to-jpg' }],
      },
      {
        heading: 'Convert just one page',
        body: [
          'First save that page as its own PDF with Extract Pages: type the page number and download the small file. Then convert it to JPG.',
          'For a quick message, a screenshot of the page can be enough. The converted picture is usually sharper, because it does not depend on the size of your screen.',
        ],
        links: [{ label: 'Extract a page', href: '/tools/extract-pages' }],
      },
      {
        heading: 'Get only the photos inside the PDF',
        body: [
          'If you want a photo or logo from a brochure and not the whole page, use Extract Images. It takes the pictures out of the file at the size they were saved in.',
        ],
        links: [{ label: 'Extract images', href: '/tools/extract-images' }],
      },
      {
        heading: 'JPG or PNG?',
        body: [
          'Choose JPG for pages with photos, and whenever the file should be small.',
          'Choose PNG for tables, plans and small text. The edges stay cleaner, but the files are larger.',
        ],
        links: [{ label: 'Convert PDF to PNG', href: '/tools/pdf-to-png' }],
      },
      {
        heading: 'If the picture has to be small',
        body: [
          'An upload form may ask for a photo under 100 KB. Convert the page first, then compress the JPG to that size.',
        ],
        links: [
          { label: 'Compress an image to 100 KB', href: '/compress-image-to/100kb' },
          { label: 'Compress an image to 200 KB', href: '/compress-image-to/200kb' },
        ],
      },
    ],
    faqs: [
      { question: 'What size are the pictures?', answer: 'About 1190 by 1680 pixels for an A4 page, which is 144 DPI. That is sharp on screens. For large prints, use the PDF itself.' },
      { question: 'Can I turn the pictures back into a PDF?', answer: 'Yes, with JPG to PDF. The text will then be part of the picture and can no longer be selected, so keep the original PDF.' },
      { question: 'Is my PDF uploaded?', answer: 'No. The pages are drawn and saved in your browser.' },
    ],
  },
  {
    slug: 'how-to-convert-heic-to-jpg',
    title: 'How to Open and Convert HEIC Photos from an iPhone',
    seoTitle: 'How to Convert HEIC to JPG for Free | PDFKitFree',
    excerpt: 'iPhone photos that will not open or upload are usually HEIC files. Convert them to JPG for free, and set your iPhone to take JPG photos from now on.',
    date: '2026-12-24',
    readTime: '3 min read',
    category: 'Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'heic-to-jpg',
    primaryToolName: 'HEIC to JPG',
    primaryToolHref: '/heic-to-jpg',
    ctaText: 'Free, up to 50 photos at once. Your photos are converted in your browser and are not uploaded.',
    relatedToolSlugs: ['heic-to-jpg', 'heic-to-png', 'image-to-pdf', 'resize-image'],
    relatedPostSlugs: ['how-to-compress-an-image-to-50kb', 'how-to-convert-jpg-to-pdf', 'airdrop-alternative-for-android-and-windows'],
    content: [
      'iPhones and iPads save photos as HEIC files by default. The format keeps photos small, but some websites, forms and older programs do not accept it.',
      'You can convert the photos you already have, and change one setting so that new ones are JPG.',
    ],
    sections: [
      {
        heading: 'Convert photos you already have',
        body: [
          'Open HEIC to JPG on your phone or computer and add up to 50 photos.',
          'Keep the quality at 90%, which looks the same as the original to most people. A lower value makes smaller files.',
          'Save each photo, or download all of them in one ZIP file.',
        ],
        links: [{ label: 'Convert HEIC to JPG', href: '/heic-to-jpg' }],
      },
      {
        heading: 'Make your iPhone take JPG photos',
        body: [
          'Open Settings, tap Camera, then Formats, and choose Most Compatible. New photos are then saved as JPG.',
          'JPG photos take more space on the phone. If storage is tight, keep High Efficiency and convert only the photos you need to share.',
        ],
      },
      {
        heading: 'Good to know when you share',
        body: [
          'Your iPhone may convert photos by itself when you send them by email or Messages to a device that cannot show HEIC. That is why some people get a JPG and others a HEIC file.',
          'The JPG made by our tool contains the picture only. The place and time the photo was taken are not copied. That is good for privacy, but keep the original if you need those details.',
        ],
      },
      {
        heading: 'If a form asks for something else',
        body: [
          'For a document, turn HEIC photos straight into a PDF. For a photo with a size limit, convert it to JPG first and then compress it.',
        ],
        links: [
          { label: 'HEIC photos to PDF', href: '/tools/image-to-pdf' },
          { label: 'Compress an image to 50 KB', href: '/compress-image-to/50kb' },
          { label: 'Resize an image', href: '/resize-image' },
        ],
      },
    ],
    faqs: [
      { question: 'Does converting HEIC to JPG lower the quality?', answer: 'Slightly, because JPG compresses the picture again. At 90% quality you are unlikely to see it.' },
      { question: 'Can I just rename .heic to .jpg?', answer: 'No. That changes the name and not the format, and many programs will still not open the file.' },
      { question: 'What happens to Live Photos?', answer: 'Only the still picture is converted, not the short video that belongs to it.' },
    ],
  },
  {
    slug: 'how-to-rotate-pdf-and-save',
    title: 'How to Rotate a PDF and Save It That Way',
    seoTitle: 'How to Rotate a PDF and Save It for Good | PDFKitFree',
    excerpt: 'Turned a page in your PDF reader, but it is sideways again the next day? Here is how to rotate one page or all pages and keep the change.',
    date: '2026-12-24',
    readTime: '2 min read',
    category: 'Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'rotate-pdf',
    primaryToolName: 'Rotate PDF',
    ctaText: 'Free and without an account. Your PDF is rotated in your browser and is not uploaded.',
    relatedToolSlugs: ['rotate-pdf', 'organize-pdf', 'crop-pdf', 'ocr-pdf'],
    relatedPostSlugs: ['how-to-organize-and-merge-pdf-files-efficiently', 'how-to-make-scanned-pdf-searchable'],
    content: [
      'Most PDF readers have a rotate button, but in many of them it turns only the view. Close the file, or send it to someone, and the page is sideways again. To fix it for everyone, the new position has to be saved in the file.',
    ],
    sections: [
      {
        heading: 'Rotate and save in three steps',
        body: [
          'Open Rotate PDF and choose your file. You see one numbered tile for each page.',
          'To turn one page, use the arrows under its tile. To turn all pages, click Rotate All 90° Clockwise. Click twice for a page that is upside down.',
          'Click Save Rotated PDF and download the new file. It now opens the right way up on every device.',
        ],
        links: [{ label: 'Rotate a PDF', href: '/tools/rotate-pdf' }],
      },
      {
        heading: 'Which way should you turn it?',
        body: [
          'If the top of the text points to the left, turn the page clockwise once. If it points to the right, turn it anticlockwise once.',
          'The tiles show page numbers and not the pages themselves, so note the sideways pages in your PDF reader first.',
        ],
      },
      {
        heading: 'Pages that are only slightly crooked',
        body: [
          'Rotating works in steps of 90 degrees, so it cannot straighten a page that is a few degrees off. Scan that page again, then swap it in: remove the bad page, merge the new one and move it into place.',
        ],
        links: [
          { label: 'Remove a page', href: '/tools/remove-pages' },
          { label: 'Merge PDF files', href: '/tools/merge-pdf' },
          { label: 'Reorder pages', href: '/tools/organize-pdf' },
        ],
      },
    ],
    faqs: [
      { question: 'Why does my PDF turn back after I close it?', answer: 'Your reader changed only the view on your screen. Save the rotation in the file with a rotate tool to keep it.' },
      { question: 'Can I rotate a PDF on a phone?', answer: 'Yes. The tool works in the browser on iPhone and Android.' },
      { question: 'Does rotating make the text blurry?', answer: 'No. The file only stores a new direction for the page. The content is not changed.' },
    ],
  },
  {
    slug: 'how-to-extract-pages-from-pdf',
    title: 'How to Extract Pages from a PDF on Windows, Mac and Phones',
    seoTitle: 'How to Extract Pages from a PDF for Free | PDFKitFree',
    excerpt: 'Save one page or a range of a PDF as a new file. Free ways for Windows, Mac, iPhone and Android, what each one keeps, and how to type the page numbers.',
    date: '2026-12-31',
    readTime: '4 min read',
    category: 'Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'extract-pages',
    primaryToolName: 'Extract Pages',
    ctaText: 'Free, no account and no watermark. The pages are copied in your browser and your PDF is not uploaded.',
    relatedPostSlugs: ['how-to-split-pdf-pages', 'how-to-merge-pdf-files-online', 'why-client-side-pdf-tools-are-safer'],
    relatedToolSlugs: ['extract-pages', 'split-pdf', 'remove-pages', 'extract-text', 'merge-pdf'],
    content: [
      'You need page 7 of a 90-page document, not all of it. You do not have to buy Adobe Acrobat for that. Your browser, your Mac or your phone can do it.',
      'There are two methods. A page extractor copies the pages as they are. Printing to PDF makes a new version of them, which is fine for reading but can lose links and form fields.',
    ],
    sections: [
      {
        heading: 'Which way should you use?',
        body: [],
        table: {
          head: ['Your device', 'Quickest free way', 'Good to know'],
          rows: [
            ['Any, in the browser', 'Extract Pages', 'Copies the pages without changing the quality'],
            ['Windows or Chromebook', 'Print to PDF in Chrome or Edge', 'Works with nothing extra, but links can be lost'],
            ['Mac', 'Preview', 'Already installed'],
            ['iPhone or Android', 'Extract Pages, or the print screen', 'Print steps differ between versions'],
          ],
        },
      },
      {
        heading: 'On any device: copy the pages in your browser',
        body: [
          'Open Extract Pages and choose your PDF. Type the pages you want, such as 7 or 1-3, 7, or click the numbered tiles.',
          'Click "Extract Pages into New PDF" and download the new file. Text stays selectable and pictures keep their resolution. Your original is not changed.',
        ],
        links: [{ label: 'Extract pages from a PDF', href: '/tools/extract-pages' }],
      },
      {
        heading: 'On Windows: print the pages to a new PDF',
        body: [
          'Open the PDF in Chrome or Edge and press Ctrl+P. Choose "Save as PDF" as the printer.',
          'Under Pages, choose the custom option, type the range, for example 6-7, and save.',
          'Printing makes a new version of each page. Look at the margins and the page size before you send it.',
        ],
      },
      {
        heading: 'On a Mac: use Preview',
        body: [
          'Open the PDF in Preview and show the thumbnails from the View menu. Select the pages you need. Hold Command to pick pages that are not next to each other.',
          'Drag the selected thumbnails to the desktop. Preview saves them as a new PDF. The method can differ a little between macOS versions.',
        ],
      },
      {
        heading: 'On an iPhone or Android phone',
        body: [
          'The browser method above works the same way on a phone, and you do not need an app.',
          'You can also use the print screen. On Android, open the PDF, choose Print, select "Save as PDF" and set the pages. On an iPhone, open the PDF, tap Share and then Print, choose the range, and share the preview as a file.',
        ],
      },
      {
        heading: 'Three things that go wrong',
        body: [
          'Wrong pages: the numbers mean the position in the file, not the number printed on the page. A cover and a contents page shift everything by two.',
          'The PDF asks for a password: remove it first with Unlock PDF. You need to know the password.',
          'The new file is still large: one scanned page can be several megabytes. Compress the new PDF after extracting.',
        ],
        links: [
          { label: 'Unlock a PDF', href: '/tools/unlock-pdf' },
          { label: 'Compress a PDF', href: '/tools/compress-pdf' },
        ],
      },
    ],
    faqs: [
      { question: 'How can I extract pages from a PDF for free?', answer: 'Open our Extract Pages tool, choose the PDF, type the page numbers and download the new file. It is free, with no account and no watermark.' },
      { question: 'Can I extract pages without Adobe Acrobat?', answer: 'Yes. Use a browser tool, print the pages to a new PDF in Chrome or Edge, or use Preview on a Mac.' },
      { question: 'How do I save just one page of a PDF?', answer: 'Type only its number, for example 7, and extract it. You get a PDF with that single page.' },
      { question: 'What is the difference between extracting and splitting?', answer: 'Extracting puts the pages you choose into one new PDF. Splitting cuts the whole document, for example into one file per page.' },
    ],
  },
  {
    slug: 'how-to-send-files-from-phone-to-pc-without-cable',
    title: 'How to Send Files from Phone to PC Without a Cable',
    seoTitle: 'Send Files from Phone to PC Without Cable | PDFKitFree',
    excerpt: 'Move photos, videos and documents from your phone to a computer without a USB cable or an app. Three easy steps in the browser, plus other ways that work.',
    date: '2026-12-25',
    readTime: '4 min read',
    category: 'Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'share-files',
    primaryToolName: 'File Sharing',
    primaryToolHref: '/share-files',
    ctaText: 'Free, no app and no account. Files go straight from one device to the other and are not uploaded to our server.',
    relatedToolSlugs: ['share-files', 'heic-to-jpg', 'compress-image', 'video-compressor'],
    relatedPostSlugs: ['how-to-transfer-files-from-pc-to-pc', 'airdrop-alternative-for-android-and-windows', 'how-to-convert-heic-to-jpg'],
    content: [
      'You took a video on your phone and need it on your computer, but the cable is somewhere else. You do not need it. If both devices are online, the browser you already have can do the job.',
      'The steps below use our free File Sharing page. The files go directly from the phone to the computer, peer to peer, and are not uploaded to our server.',
    ],
    sections: [
      {
        heading: 'Step 1: Choose the files on your phone',
        body: [
          'Open File Sharing in the browser on your phone and tap Choose files. You can pick up to 100 photos, videos or documents at a time.',
          'Tap Get a code. The phone shows a code of six letters and numbers. It works once and stops working after 10 minutes if nobody uses it.',
        ],
        links: [{ label: 'Open File Sharing', href: '/share-files' }],
      },
      {
        heading: 'Step 2: Connect your computer',
        body: [
          'Open the same page on the computer and type the code. The two devices then connect to each other.',
          'Leave the page open on both, and keep the phone unlocked until the transfer is done.',
        ],
      },
      {
        heading: 'Step 3: Accept and save',
        body: [
          'The computer shows the list of files. Accept them, wait for the progress bar and save.',
          'For large videos, use Chrome or Edge on the computer and choose "Accept into a folder". The files are then written straight to your disk. Without it, files over about 1 GB can fail.',
        ],
      },
      {
        heading: 'From PC to phone',
        body: [
          'It works the same way in the other direction. Choose the files on the computer, get a code, and point the phone camera at the QR code. The page opens on the phone and connects by itself.',
        ],
      },
      {
        heading: 'If the devices do not connect',
        body: [
          'Put both on the same Wi-Fi and get a new code. This is also the fastest way, because the files usually stay inside your own network.',
          'Some office, school, hotel and mobile networks block direct connections between devices. Turn on the hotspot of your phone, connect the computer to it and try again.',
          'So far we have tested the page with the browser engine used by Chrome and Edge. In another browser or on an iPhone, send one small file first.',
        ],
      },
      {
        heading: 'Other ways without a cable',
        body: [
          'Quick Share: made by Google for Android phones, with an app for Windows PCs. A good choice if you move files to the same computer often.',
          'A cloud drive, such as Google Drive, OneDrive or iCloud: slower, because the file is uploaded and then downloaded again, but the computer can be switched off while you send.',
          'Email: fine for one small document. Gmail stops at 25 MB per message.',
          'A cable is still the best option for a whole phone full of photos.',
        ],
      },
    ],
    faqs: [
      { question: 'Can I send files from phone to PC without internet?', answer: 'Not with our page. Both devices need to be online to open it and to find each other. On the same Wi-Fi, the files themselves usually travel inside your own network.' },
      { question: 'Do photos lose quality?', answer: 'No. The computer gets the same file that the phone sent. Nothing is compressed on the way.' },
      { question: 'Do I have to install an app?', answer: 'No. You need a browser on both devices, and no account.' },
      { question: 'Why will my iPhone photo not open on Windows?', answer: 'It is probably a HEIC file. Convert it to JPG with our free HEIC to JPG tool.' },
    ],
  },
  {
    slug: 'airdrop-alternative-for-android-and-windows',
    title: 'AirDrop Alternatives for Android and Windows',
    seoTitle: 'AirDrop Alternative for Android & Windows | PDFKitFree',
    excerpt: 'AirDrop is made for Apple devices. See what to use between Android and Windows, when Quick Share is enough, and how to share files in any mix of devices.',
    date: '2026-12-25',
    readTime: '4 min read',
    category: 'Tutorials',
    author: 'PDFKitFree Editorial Team',
    primaryToolSlug: 'share-files',
    primaryToolName: 'File Sharing',
    primaryToolHref: '/share-files',
    ctaText: 'Free, no app and no account. Files go straight from one device to the other and are not uploaded to our server.',
    relatedToolSlugs: ['share-files', 'heic-to-jpg', 'video-compressor', 'qr-code-generator'],
    updated: '2026-12-31',
    relatedPostSlugs: ['how-to-send-files-from-android-to-iphone', 'how-to-send-files-from-phone-to-pc-without-cable', 'how-to-transfer-files-from-pc-to-pc'],
    content: [
      'AirDrop sends a file between two Apple devices in seconds. A Windows PC has no AirDrop, and most mixed pairs of devices need something else.',
      'There are good free options. Which one fits depends on the two devices you have and on how often you share.',
    ],
    sections: [
      {
        heading: 'Quick answer',
        body: [
          'Android to Android: use Quick Share, which is built into most Android phones.',
          'Android to your own Windows PC, often: install Quick Share for Windows.',
          'Any other mix, someone else\'s computer, or no wish to install anything: use a page that shares files in the browser, such as ours.',
          'Both people not online at the same time: use a cloud drive.',
        ],
      },
      {
        heading: 'AirDrop, Quick Share and the browser compared',
        body: ['Based on the help pages of Apple and Google in December 2026.'],
        table: {
          head: ['', 'AirDrop', 'Quick Share', 'File Sharing (PDFKitFree)'],
          rows: [
            ['Works on', 'iPhone, iPad and Mac', 'Android, Chromebook and Windows with the app', 'Devices with a modern browser, tested with Chrome\'s engine'],
            ['To the other system', 'Some newer Android phones', 'AirDrop, from some newer phones', 'Any mix, no app'],
            ['Distance', 'Starts within about 10 metres', 'Nearby, with Bluetooth', 'Any distance, both online'],
            ['How you connect', 'Tap the person', 'Tap the device', 'Scan a QR code or type a code'],
          ],
        },
      },
      {
        heading: 'Quick Share, the closest thing to AirDrop',
        body: [
          'Quick Share is Google\'s answer to AirDrop. It finds devices close to you over Bluetooth and sends the files over a direct connection. It works between Android phones, Chromebooks and Windows PCs.',
          'Some newer Android phones can also share with AirDrop on an iPhone. Google says this depends on the device and the country, so look in the settings of your phone.',
          'The devices have to be near each other, with Bluetooth and Wi-Fi switched on.',
        ],
      },
      {
        heading: 'Peer to peer sharing in the browser',
        body: [
          'Our File Sharing page needs no app and no account. Open it on the first device, choose your files and get a code. On the second device, scan the QR code or type the code, then accept the files.',
          'The files go straight from one browser to the other and are not uploaded to our server. Unlike AirDrop, the devices do not have to be in the same room.',
          'There are limits. Both pages must stay open, an interrupted file starts again from the beginning, and some strict office, school or mobile networks block direct connections. So far we have tested it with the browser engine used by Chrome and Edge, so on an iPhone or in Safari or Firefox, try one small file first.',
        ],
        links: [{ label: 'Sharing files between two devices', href: '/share-files' }],
      },
      {
        heading: 'Cloud drives and chat apps',
        body: [
          'Google Drive, OneDrive and similar services keep a copy online, so the other person can download it tomorrow. You need an account, free space and time for the upload.',
          'Chat apps are handy for a few pictures. Many of them compress photos and videos, so send the file as a document if you want the original quality.',
        ],
      },
      {
        heading: 'Which one is private?',
        body: [
          'Quick Share, AirDrop and peer to peer pages send the file directly, so no company has to store a copy. With a cloud drive or a chat app, the file passes through a server.',
          'With any method, check who is receiving before you send. On our page a code works for one device only, so give it to nobody but the person who should get the files.',
        ],
      },
    ],
    faqs: [
      { question: 'Can I use AirDrop on Windows?', answer: 'No. Apple does not offer AirDrop for Windows. Use a browser page that shares files, a cloud drive or a cable instead.' },
      { question: 'Can I send files from Android to an iPhone?', answer: 'Yes, in several ways. Some newer Android phones can do it with Quick Share and AirDrop. Otherwise use a cloud link, or try our File Sharing page with one small file first.' },
      { question: 'Is there a file size limit?', answer: 'Our page sets no limit, but files over about 1 GB can fail unless the receiving computer uses Chrome or Edge and saves straight into a folder.' },
    ],
  },
  ...SHARE_GUIDES,
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
