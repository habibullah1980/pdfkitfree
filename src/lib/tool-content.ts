// Detailed SEO guides, instructions, real-world use cases, and FAQs for all PDF tools.
// Handcrafted without keyword stuffing or synthetic claims.

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolUseCase {
  title: string;
  description: string;
}

/** Extra page-specific text under the use cases, with links into related tools. */
export interface ToolSeoSection {
  heading: string;
  paragraphs: string[];
  links?: { label: string; href: string }[];
}

export interface ToolSeoContent {
  introParagraph: string;
  /** Replaces the generic "About ..." heading. */
  introHeading?: string;
  /** Replaces the generic "How to Use ... Step-by-Step" heading. */
  howToHeading?: string;
  sections?: ToolSeoSection[];
  howToSteps: {
    title: string;
    description: string;
  }[];
  useCases: ToolUseCase[];
  faqs: ToolFaq[];
  relatedToolSlugs: string[];
  relatedBlogSlug?: string;
}

export const TOOL_SEO_DATA: Record<string, ToolSeoContent> = {
  // 1. ORGANIZE PDF
  'merge-pdf': {
    introHeading: 'Combine PDF files into one document',
    introParagraph:
      'Use this free PDF merger to join two or more PDF files into one document. Add your files, put them in the order you want, and download a single PDF. The files are combined in your browser, so contracts, bank statements and ID scans are never uploaded to a server. There is no sign-up and no watermark.',
    howToHeading: 'How to merge PDF files',
    howToSteps: [
      {
        title: 'Add your PDF files',
        description: 'Click "Select PDF Files" or drag two or more PDFs onto the page. You can add more files to the list later.',
      },
      {
        title: 'Put them in order',
        description: 'Use the up and down arrows next to each file. The file at the top of the list comes first in the merged PDF.',
      },
      {
        title: 'Merge and download',
        description: 'Click the merge button, check the total page count, then download your combined PDF.',
      },
    ],
    useCases: [
      {
        title: 'Job and loan applications',
        description: 'Combine your CV, cover letter, references and proof of income into one PDF, so nothing gets missed.',
      },
      {
        title: 'Receipts and monthly accounts',
        description: 'Join separate invoices, receipts and bank statements into one file for each month.',
      },
      {
        title: 'Reports and coursework',
        description: 'Put a cover page, chapters and appendices together. Each page keeps its own size and orientation.',
      },
    ],
    sections: [
      {
        heading: 'Merge PDF files without uploading them',
        paragraphs: [
          'Many merge sites send your files to a server, join them there and send the result back. Here the page itself does the work. Your browser reads the PDFs from your device, copies the pages into one document and saves it.',
          'That matters for payslips, contracts and ID copies, and it saves time with large scans, because there is no upload to wait for.',
          'To check it yourself, press F12 on a computer, open the Network tab and then run the tool. You will see page files and small requests, such as visitor statistics, but no request that carries your PDF.',
        ],
        links: [{ label: 'Guide: PDF tools that do not upload your files', href: '/blog/why-client-side-pdf-tools-are-safer' }],
      },
      {
        heading: 'Merge only some pages, or change the page order',
        paragraphs: [
          'Merge PDF joins whole files. If you only need a few pages from one of them, extract those pages first and merge the smaller file.',
          'To move single pages around after merging, open the combined PDF in Organize PDF. If the result is too big to email, compress it as the last step.',
        ],
        links: [
          { label: 'Extract pages from a PDF', href: '/tools/extract-pages' },
          { label: 'Reorder PDF pages', href: '/tools/organize-pdf' },
          { label: 'Compress the merged PDF', href: '/tools/compress-pdf' },
        ],
      },
    ],
    faqs: [
      {
        question: 'How do I combine PDF files into one for free?',
        answer: 'Add two or more PDFs on this page, arrange them with the arrows, and click the merge button. Then download the combined file. It is free, with no account and no watermark.',
      },
      {
        question: 'Are my files uploaded when I merge them?',
        answer: 'No. The merge runs in your browser on your own device. Your PDF files are not sent to our servers.',
      },
      {
        question: 'How many PDF files can I merge at once?',
        answer: 'We do not set a limit on the number of files. Very large batches depend on the memory of your phone or computer, so merge them in smaller groups if your browser slows down.',
      },
      {
        question: 'Does merging reduce the quality?',
        answer: 'No. Pages are copied as they are, so text stays sharp and selectable and images are not compressed again.',
      },
      {
        question: 'Can I merge password-protected PDFs?',
        answer: 'Remove the password first with Unlock PDF (you need to know it), then merge the unlocked copy.',
      },
      {
        question: 'Are bookmarks kept in the merged PDF?',
        answer: 'No. The pages are kept, but the bookmark outline of each original file is not carried over to the combined PDF.',
      },
    ],
    relatedToolSlugs: ['extract-pages', 'split-pdf', 'organize-pdf', 'compress-pdf'],
    relatedBlogSlug: 'how-to-merge-pdf-files-online',
  },

  'split-pdf': {
    introHeading: 'Split a PDF by page range or into single pages',
    introParagraph:
      'This free PDF splitter works in two ways. Enter page numbers to save just those pages as one new PDF, or split every page into its own file and download them together in a ZIP. Pages are copied as they are, so text stays sharp and selectable. Your document is split in your browser and is never uploaded.',
    howToHeading: 'How to split a PDF',
    howToSteps: [
      {
        title: 'Open your PDF',
        description: 'Click "Select PDF File" or drag the document onto the page. The tool shows how many pages it has.',
      },
      {
        title: 'Choose how to split it',
        description: 'Pick "Extract specific page range" and type pages such as 1-3, 5, or pick "Split every page into separate files (ZIP)".',
      },
      {
        title: 'Split and download',
        description: 'Click "Split PDF Now", then download the new PDF or the ZIP. Your original file is not changed.',
      },
    ],
    useCases: [
      {
        title: 'A stack of scanned papers',
        description: 'Scanners often save many papers in one PDF. Split it into single pages, then file or send each one.',
      },
      {
        title: 'One part of a long document',
        description: 'Save chapter 3 of a manual or the appendix of a report by typing its page range.',
      },
      {
        title: 'Forms that want separate files',
        description: 'When a website asks for each page or certificate on its own, the ZIP gives you one PDF per page.',
      },
    ],
    sections: [
      {
        heading: 'How to split a PDF into several parts',
        paragraphs: [
          'A page range gives you one new PDF. To cut a 30 page file into three parts, run the tool once for each part: 1-10, then 11-20, then 21-30. You can change the range and split again without opening the file a second time.',
          'If each part should be made of single pages joined together, split everything into a ZIP first and then join the pages you want with Merge PDF.',
        ],
        links: [
          { label: 'Extract pages by clicking them', href: '/tools/extract-pages' },
          { label: 'Remove a few pages instead', href: '/tools/remove-pages' },
          { label: 'Merge PDF files', href: '/tools/merge-pdf' },
          { label: 'Guide: split PDF pages', href: '/blog/how-to-split-pdf-pages' },
        ],
      },
    ],
    faqs: [
      {
        question: 'How do I split a PDF for free?',
        answer: 'Open the PDF on this page, choose a page range or single pages, and click "Split PDF Now". Then download the result. It is free, with no account and no watermark.',
      },
      {
        question: 'How do I split a PDF into separate pages?',
        answer: 'Choose "Split every page into separate files (ZIP)". You get a ZIP with one PDF for each page, named with its page number.',
      },
      {
        question: 'Can I split a PDF by page range?',
        answer: 'Yes. Type numbers and ranges with commas and dashes, for example 1-3, 5, 8-10. Those pages are saved together as one new PDF.',
      },
      {
        question: 'How do I open the ZIP file?',
        answer: 'On Windows, right-click it and choose Extract All. On a Mac, double-click it. On a phone, open it in the Files app.',
      },
      {
        question: 'Does splitting lower the quality?',
        answer: 'No. Pages are copied without converting them, so text stays selectable and images keep their resolution.',
      },
      {
        question: 'Is my PDF uploaded to a server?',
        answer: 'No. The work is done in your browser on your own device. Your document is not sent to our servers.',
      },
      {
        question: 'Can I split a password-protected PDF?',
        answer: 'Remove the password first with Unlock PDF (you need to know it), then split the unlocked copy.',
      },
    ],
    relatedToolSlugs: ['merge-pdf', 'remove-pages', 'extract-pages', 'rotate-pdf'],
    relatedBlogSlug: 'how-to-split-pdf-pages',
  },

  'remove-pages': {
    introHeading: 'Delete pages from a PDF in your browser',
    introParagraph:
      'Use this free tool to delete pages you do not want in a PDF, such as a blank sheet, a cover page or an old appendix. You see a small picture of every page. Click the ones to delete, and download a copy with the rest in the same order. Your original file is not changed and nothing is uploaded.',
    howToHeading: 'How to delete pages from a PDF',
    howToSteps: [
      {
        title: 'Open your PDF',
        description: 'Click "Select PDF File" or drag the document onto the page. You will see a small picture of every page.',
      },
      {
        title: 'Click the pages to delete',
        description: 'A page you click is marked "Will be deleted". Click it again to keep it.',
      },
      {
        title: 'Download the new PDF',
        description: 'Click "Delete Selected Pages", then download the copy without those pages.',
      },
    ],
    useCases: [
      {
        title: 'Blank or bad scans',
        description: 'Take out empty sheets, double scans and pages that came out crooked before you send a document.',
      },
      {
        title: 'Pages that are not for everyone',
        description: 'Leave out internal notes or a price list before you share a file with a customer.',
      },
      {
        title: 'Covers and adverts',
        description: 'Drop cover pages, adverts and long terms so a file is shorter to read and print.',
      },
    ],
    sections: [
      {
        heading: 'Find the right pages first',
        paragraphs: [
          'The small pictures show what is on each page. The number under a picture is the position of the page in the file, which can differ from the number printed on it. If two pages look alike, open the PDF in your usual viewer to compare them.',
          'If you only want to clear empty sheets from a long scan, Remove Blank Pages can find them for you. If you want to keep just a few pages, Extract Pages is quicker because you can type the numbers.',
        ],
        links: [
          { label: 'Remove blank pages automatically', href: '/tools/remove-blank-pages' },
          { label: 'Extract only the pages you need', href: '/tools/extract-pages' },
          { label: 'Hide private text on a page', href: '/tools/redact-pdf' },
        ],
      },
    ],
    faqs: [
      {
        question: 'How do I delete pages from a PDF for free?',
        answer: 'Open the PDF on this page, click the pages you do not want, and click "Delete Selected Pages". Then download the new file. There is no account and no watermark.',
      },
      {
        question: 'Can I delete more than one page at once?',
        answer: 'Yes. Click as many pages as you like. At least one page must stay in the document.',
      },
      {
        question: 'Can I get a deleted page back?',
        answer: 'Yes, as long as you keep your original file. The tool saves a new copy and does not change the original.',
      },
      {
        question: 'Will the page numbers change?',
        answer: 'Your PDF viewer counts the remaining pages again from 1. Numbers printed on the pages stay as they were. You can add new ones with Add Page Numbers.',
      },
      {
        question: 'Will the file get smaller?',
        answer: 'Usually, because the content of the deleted pages is left out. If it is still too big, use Compress PDF afterwards.',
      },
      {
        question: 'Is my PDF uploaded to a server?',
        answer: 'No. The work is done in your browser on your own device. Your document is not sent to our servers.',
      },
      {
        question: 'Can I delete pages from a password-protected PDF?',
        answer: 'Remove the password first with Unlock PDF (you need to know it), then delete pages from the unlocked copy.',
      },
    ],
    relatedToolSlugs: ['remove-blank-pages', 'extract-pages', 'split-pdf', 'organize-pdf'],
    relatedBlogSlug: 'how-to-split-pdf-pages',
  },

  'extract-pages': {
    introHeading: 'Save selected pages as a new PDF',
    introParagraph:
      'Use this free tool to extract pages from a PDF and save them as a separate file. Open your document, type the page numbers or click the pages you want, and download a new PDF with only those pages. It works on one page or many, next to each other or far apart. Everything happens in your browser, so your document is never uploaded.',
    howToHeading: 'How to extract pages from a PDF',
    howToSteps: [
      {
        title: 'Open your PDF',
        description: 'Click "Select PDF File" or drag the document onto the page. You will see a small picture of every page.',
      },
      {
        title: 'Choose the pages',
        description: 'Type page numbers and ranges, such as 1-3, 7, or click the pages you want. Click a page again to leave it out.',
      },
      {
        title: 'Extract and download',
        description: 'Click "Extract Pages into New PDF", then download the result. Your original PDF is not changed.',
      },
    ],
    useCases: [
      {
        title: 'Send only what is needed',
        description: 'Share the signature page of a contract or one month of a bank statement instead of the whole document.',
      },
      {
        title: 'Save a chapter or section',
        description: 'Pull one chapter from a textbook, manual or long report so it is easier to read, print or send.',
      },
      {
        title: 'Meet an upload limit',
        description: 'When a form asks for one page or a small file, extract just that page rather than uploading everything.',
      },
    ],
    sections: [
      {
        heading: 'How to select pages from a PDF',
        paragraphs: [
          'For one page, type its number: 7. For pages in a row, use a dash: 5-12. For a mix, put commas between them: 1, 4, 7-9. You can also click the numbered tiles.',
          'Count from the first page of the file, not from the number printed on the paper. If a report has a cover and a contents page, its printed page 1 is often page 3 of the PDF.',
          'All the pages you select go into one new PDF, in their original order. To get several files, such as one for each chapter, extract each part in turn.',
        ],
        links: [{ label: 'Guide: extract PDF pages on Windows, Mac and phones', href: '/blog/how-to-extract-pages-from-pdf' }],
      },
      {
        heading: 'Is this PDF extractor private?',
        paragraphs: [
          'Yes. The pages are copied in your browser and the document is not uploaded. We tested it by opening a PDF here and then switching the internet connection off: the pages were still extracted and could be downloaded.',
          'If you want the words or the pictures instead of whole pages, use one of the tools below.',
        ],
        links: [
          { label: 'Extract text from a PDF', href: '/tools/extract-text' },
          { label: 'Extract images from a PDF', href: '/tools/extract-images' },
        ],
      },
      {
        heading: 'Extract, split or remove pages: which one do you need?',
        paragraphs: [
          'Use Extract Pages when you want certain pages in one new PDF. Type a range such as 5-12 or click single pages.',
          'Use Split PDF when you want every page as its own file. It saves them all together in a ZIP.',
          'Use Remove Pages when you want to keep almost everything and delete only a few pages.',
        ],
        links: [
          { label: 'Split PDF into single pages', href: '/tools/split-pdf' },
          { label: 'Remove pages from a PDF', href: '/tools/remove-pages' },
          { label: 'Merge extracted pages with another PDF', href: '/tools/merge-pdf' },
        ],
      },
    ],
    faqs: [
      {
        question: 'How do I extract pages from a PDF for free?',
        answer: 'Open the PDF on this page, type or click the pages you want, and click "Extract Pages into New PDF". Then download the new file. It is free, with no account and no watermark.',
      },
      {
        question: 'Can I extract just one page from a PDF?',
        answer: 'Yes. Type its page number, for example 7, and extract it. You get a PDF with only that page.',
      },
      {
        question: 'Can I select pages that are not next to each other?',
        answer: 'Yes. Use commas and dashes for any mix of pages, for example 1, 4, 7-9. They stay in their original order in the new PDF.',
      },
      {
        question: 'Is my PDF uploaded to a server?',
        answer: 'No. The pages are extracted in your browser on your own device. Your document is not sent to our servers.',
      },
      {
        question: 'Do extracted pages lose quality?',
        answer: 'No. Pages are copied as they are, so text stays sharp and selectable and images keep their resolution.',
      },
      {
        question: 'Can I extract pages on a phone, without Adobe Acrobat?',
        answer: 'Yes. The tool runs in a current version of Chrome, Edge, Firefox or Safari on a phone, tablet or computer. You do not need to install anything.',
      },
      {
        question: 'Can I extract pages from a password-protected PDF?',
        answer: 'Remove the password first with Unlock PDF (you need to know it), then extract pages from the unlocked copy.',
      },
    ],
    relatedToolSlugs: ['split-pdf', 'remove-pages', 'organize-pdf', 'merge-pdf'],
    relatedBlogSlug: 'how-to-extract-pages-from-pdf',
  },

  'organize-pdf': {
    introHeading: 'Put PDF pages in a new order',
    introParagraph:
      'Move the pages of a PDF until they are in the right order, then save a new file. You see a small picture of every page. Drag a page to its new place, use the arrows, or delete the pages you do not need. Pages are copied as they are, so nothing gets blurry. The work happens in your browser and your PDF is never uploaded.',
    howToHeading: 'How to rearrange PDF pages',
    howToSteps: [
      { title: 'Open your PDF', description: 'Click "Select PDF File" or drag the document onto the page.' },
      { title: 'Move or delete pages', description: 'Drag a page to its new place, or use the arrows under it on a phone. The bin deletes a page, and the number under it stays the old page number.' },
      { title: 'Save the new order', description: 'Click "Save Reordered PDF" and download the result.' },
    ],
    useCases: [
      { title: 'Scans in the wrong order', description: 'Click "Reverse order" to fix pages that were fed into the scanner back to front.' },
      { title: 'A page that was added later', description: 'Merge the missing page into the document, then move it to its place.' },
      { title: 'Applications and proposals', description: 'Put the summary first and the attachments at the end.' },
    ],
    sections: [
      {
        heading: 'Quicker ways for bigger changes',
        paragraphs: [
          'To move a whole chapter in a long document, extract each part as its own PDF and merge the parts in the order you want. That is faster than moving many single pages.',
          'If you made a mistake, "Undo all changes" puts every page back where it was. Your original file is never changed.',
        ],
        links: [
          { label: 'Extract pages', href: '/tools/extract-pages' },
          { label: 'Merge PDF files', href: '/tools/merge-pdf' },
          { label: 'Delete pages', href: '/tools/remove-pages' },
        ],
      },
    ],
    faqs: [
      { question: 'Can I drag pages with the mouse?', answer: 'Yes. Drag a page and drop it on the place where you want it. On a phone, use the arrows under each page.' },
      { question: 'Can I delete pages here?', answer: 'Yes. Click the bin under a page. At least one page must stay. "Undo all changes" brings the pages back.' },
      { question: 'Can I add pages from another PDF?', answer: 'Merge the two files first, then move the new pages to the right place here.' },
      { question: 'Does reordering change the quality?', answer: 'No. Text stays sharp and selectable, and images are not compressed.' },
      { question: 'Are bookmarks kept?', answer: 'No. The bookmark list of the original PDF is not copied to the new file.' },
      { question: 'Is my file uploaded?', answer: 'No. Everything happens in your browser on your own device.' },
    ],
    relatedToolSlugs: ['remove-pages', 'extract-pages', 'rotate-pdf', 'merge-pdf'],
    relatedBlogSlug: 'how-to-organize-and-merge-pdf-files-efficiently',
  },

  'pdf-page-counter': {
    introHeading: 'Count PDF pages, one file or many',
    introParagraph:
      'Find out how many pages your PDFs have without opening them one by one. Add a single file or a whole folder of files and get the number of pages of each, the total, the page size and the file size. You can save the list as a CSV file for Excel. The files are read in your browser and are never uploaded.',
    howToHeading: 'How to count the pages of a PDF',
    howToSteps: [
      { title: 'Add your PDFs', description: 'Click "Select PDF files" or drag them onto the page. You can choose many files at once.' },
      { title: 'Read the result', description: 'The total is at the top. The table shows the pages, page size and file size of every PDF.' },
      { title: 'Save the list', description: 'Click "Download list (CSV)" to open it in Excel or Google Sheets.' },
    ],
    useCases: [
      { title: 'Printing costs', description: 'Copy shops charge per page. Know the total, and whether some pages are A3, before you ask for a price.' },
      { title: 'Translation and typing work', description: 'Quote a price for a job based on the real number of pages.' },
      { title: 'Page limits', description: 'Check that an application, essay or court filing stays within the limit.' },
    ],
    sections: [
      {
        heading: 'What the page size tells you',
        paragraphs: [
          'The tool names common sizes such as A4, A5, A3, US Letter and US Legal. Other sizes are shown in millimetres. "Mixed sizes" means that the pages are not all the same, for example when a letter has an A3 drawing attached.',
          'For very long documents, the size is taken from the first 50 pages. The number of pages is always exact.',
        ],
        links: [
          { label: 'Resize PDF pages', href: '/tools/resize-pdf-pages' },
          { label: 'Remove blank pages', href: '/tools/remove-blank-pages' },
          { label: 'Add page numbers', href: '/tools/add-page-numbers' },
        ],
      },
    ],
    faqs: [
      { question: 'How many PDFs can I count at once?', answer: 'There is no fixed limit. The files are counted one after another, so a few hundred files simply take a little longer.' },
      { question: 'Does it count blank pages?', answer: 'Yes, every page in the file counts. Use Remove Blank Pages first if you do not want them in the total.' },
      { question: 'Why does a file say "Needs a password"?', answer: 'It can only be opened with a password, so its pages cannot be read. Remove the password with Unlock PDF, then count it again.' },
      { question: 'Can I count the pages of Word files?', answer: 'Not directly. The number of pages in a Word file depends on the program that opens it. Save it as a PDF first and count that.' },
      { question: 'Can I open the list in Excel?', answer: 'Yes. The CSV file has one row per PDF and a total at the end.' },
      { question: 'Are my files uploaded?', answer: 'No. They are read in your browser on your own device.' },
    ],
    relatedToolSlugs: ['add-page-numbers', 'organize-pdf', 'split-pdf', 'remove-blank-pages'],
  },

  'rotate-pdf': {
    introHeading: 'Turn sideways PDF pages and save them that way',
    introParagraph:
      'Turn a single page or the whole document in steps of 90 degrees and save the result. PDF readers often let you turn the view, but the page is sideways again the next time you open it. Here the new position is stored in the file, so it opens the right way up for everyone. Your PDF is never uploaded.',
    howToHeading: 'How to rotate a PDF',
    howToSteps: [
      { title: 'Open your PDF', description: 'Click "Select PDF File" or drag the document onto the page. Every page appears as a numbered tile.' },
      { title: 'Turn the pages', description: 'Use the two arrows under a page to turn just that page, or "Rotate All 90° Clockwise" to turn every page.' },
      { title: 'Save and download', description: 'Click "Save Rotated PDF" and download the corrected file.' },
    ],
    useCases: [
      { title: 'Sideways scans', description: 'Fix pages that went through the scanner the wrong way round.' },
      { title: 'Wide tables in a report', description: 'Turn only the landscape pages, so nobody has to tilt their head.' },
      { title: 'Upside-down phone scans', description: 'Turn a page twice to put it the right way up.' },
    ],
    sections: [
      {
        heading: 'Find the page you need to turn',
        paragraphs: [
          'The tiles show page numbers, not pictures of the pages. Keep the PDF open in another tab or window and note which pages are sideways.',
          'Turn pages before you merge files, run OCR or add page numbers. Those steps work better when every page is already the right way up.',
        ],
        links: [
          { label: 'Guide: rotate a PDF and save it', href: '/blog/how-to-rotate-pdf-and-save' },
          { label: 'Merge PDF files', href: '/tools/merge-pdf' },
          { label: 'Make a scan searchable', href: '/tools/ocr-pdf' },
        ],
      },
    ],
    faqs: [
      { question: 'Can I rotate just one page?', answer: 'Yes. Use the arrows under that page. The other pages stay as they are.' },
      { question: 'Is the rotation permanent?', answer: 'Yes. It is saved in the new file. Your original PDF is not changed.' },
      { question: 'Can I straighten a page that is slightly crooked?', answer: 'No. Pages turn in steps of 90 degrees. Scan a crooked page again.' },
      { question: 'Does rotating reduce the quality?', answer: 'No. Text and images are not changed, only the direction in which the page is shown.' },
      { question: 'Can I rotate a PDF on my phone?', answer: 'Yes. It works in the browser on iPhone and Android.' },
      { question: 'Is my file uploaded?', answer: 'No. The pages are rotated on your own device.' },
    ],
    relatedToolSlugs: ['organize-pdf', 'merge-pdf', 'crop-pdf', 'ocr-pdf'],
    relatedBlogSlug: 'how-to-rotate-pdf-and-save',
  },

  'add-page-numbers': {
    introHeading: 'Number the pages of a finished PDF',
    introParagraph:
      'Add page numbers to a PDF when you no longer have the original document, or after joining several files. Put them in any corner or in the centre at the top or bottom, choose a style such as "Page 1 of 10", start at any number and leave the cover out. You see the result before you download. The numbers are added in your browser and your file is never uploaded.',
    howToHeading: 'How to add page numbers to a PDF',
    howToSteps: [
      { title: 'Open your PDF', description: 'Click "Select PDF File" and choose the document.' },
      { title: 'Choose place, style and start', description: 'Pick one of six positions and a style. Set the first number, and the page where numbering begins.' },
      { title: 'Check and download', description: 'The preview shows the first numbered page and changes as you go. Then download the numbered PDF.' },
    ],
    useCases: [
      { title: 'Merged documents', description: 'Give a report with appendices one row of numbers from the first page to the last.' },
      { title: 'Contracts', description: 'With "Page 3 of 12" on every page, both sides can see that none is missing.' },
      { title: 'Theses and manuals', description: 'Use roman numerals for the opening pages, or continue the count from an earlier volume.' },
    ],
    sections: [
      {
        heading: 'Skip the cover or continue from another file',
        paragraphs: [
          'To leave the cover without a number, type 2 under "Begin on page". Page 2 of the file then shows number 1. If you want it to show 2, type 2 under "Start with number" as well.',
          'To continue from an earlier document that ended on page 40, start with number 41. In the styles with a total, such as "Page 41 of 60", the total is the last number in this file.',
          'For roman numerals at the front and normal numbers after that, split the PDF, number each part in its own style and merge the parts again.',
        ],
        links: [
          { label: 'Split the PDF', href: '/tools/split-pdf' },
          { label: 'Merge the parts again', href: '/tools/merge-pdf' },
          { label: 'Bates numbering for legal files', href: '/tools/bates-numbering-pdf' },
        ],
      },
    ],
    faqs: [
      { question: 'Can I start with a number other than 1?', answer: 'Yes. Type any number up to 99,999 under "Start with number".' },
      { question: 'Can I leave the first page without a number?', answer: 'Yes. Type 2 under "Begin on page". You can also skip more pages, for example a cover and a table of contents.' },
      { question: 'Can I leave out pages in the middle?', answer: 'No. Every page after the first numbered one gets a number. Take those pages out first and put them back afterwards.' },
      { question: 'Can I change the font or colour?', answer: 'You can change the size from 8 to 24. The font is Helvetica in dark grey.' },
      { question: 'Does it work on sideways pages?', answer: 'Yes. The number follows the way the page is shown, so it reads upright in the corner you chose.' },
      { question: 'Can I remove the numbers later?', answer: 'Not with this tool. Keep your original file, which is not changed.' },
      { question: 'Should I number before or after merging?', answer: 'After. The numbers then run through the whole document.' },
      { question: 'Is my PDF uploaded?', answer: 'No. The numbers are added on your own device.' },
    ],
    relatedToolSlugs: ['merge-pdf', 'bates-numbering-pdf', 'organize-pdf', 'add-watermark'],
    relatedBlogSlug: 'how-to-organize-and-merge-pdf-files-efficiently',
  },

  // 2. OPTIMIZE PDF
  'compress-pdf': {
    introHeading: 'Reduce PDF file size for email and uploads',
    introParagraph:
      'This free PDF compressor makes large PDF files smaller by shrinking the photos and scanned pages inside them. Text, fonts and line drawings are not touched, so they stay sharp and searchable. Pick one of three levels, compare the size before and after, and download the result. The file is compressed in your browser and never uploaded.',
    howToHeading: 'How to compress a PDF',
    howToSteps: [
      {
        title: 'Choose your PDF',
        description: 'Click "Select PDF File" or drag the document onto the page. You will see its current size.',
      },
      {
        title: 'Pick a compression level',
        description: 'Balanced suits most files. Smallest is for strict upload limits. Light leaves images alone and only removes unused data.',
      },
      {
        title: 'Compress and download',
        description: 'Click "Compress PDF", see how much space you saved, and download the smaller file.',
      },
    ],
    useCases: [
      {
        title: 'Email attachments',
        description: 'Bring a PDF under the limit of your email service. Many services stop at 20 or 25 MB, and some company servers at 10 MB.',
      },
      {
        title: 'Online forms and portals',
        description: 'Shrink scanned certificates, ID copies and application documents to fit the size a website accepts.',
      },
      {
        title: 'Sharing and storage',
        description: 'Send brochures and photo-heavy reports that open faster on mobile data and take up less space.',
      },
    ],
    sections: [
      {
        heading: 'Compress a PDF without uploading it',
        paragraphs: [
          'This compressor runs inside the page you have open. Your browser shrinks the pictures in the PDF on your own device, so the file is not sent to our server or stored by us.',
          'It also means the speed depends on your device, not on your internet connection. A long scan can take a while on an older phone, so use a computer for very large files.',
          'To check it yourself, press F12 on a computer, open the Network tab and then run the tool. You will see page files and small requests, such as visitor statistics, but no request that carries your PDF.',
        ],
        links: [{ label: 'Guide: PDF tools that do not upload your files', href: '/blog/why-client-side-pdf-tools-are-safer' }],
      },
      {
        heading: 'How much smaller will my PDF get?',
        paragraphs: [
          'It depends on what is inside. Scans and photo-heavy PDFs shrink the most. In our test, one scanned A4 page of text came to about 400 KB on Balanced and about 140 KB on Smallest.',
          'A PDF exported from Word or Excel with no pictures is usually small already, so expect little change. If compressing would not make the file smaller, you get your original back.',
          'Need a specific size, such as 100 KB or 1 MB? The exact-size pages try stronger settings step by step until the file fits, and tell you if it cannot. Leaving out pages you do not need also helps.',
        ],
        links: [
          { label: 'Compress PDF to 100 KB', href: '/compress-pdf-to/100kb' },
          { label: 'Compress PDF to 1 MB', href: '/compress-pdf-to/1mb' },
          { label: 'Extract only the pages you need', href: '/tools/extract-pages' },
          { label: 'Too big for email? Send it straight to another device', href: '/share-files' },
        ],
      },
    ],
    faqs: [
      {
        question: 'How do I reduce the size of a PDF for free?',
        answer: 'Open the PDF on this page, choose Balanced or Smallest, and click "Compress PDF". Then download the smaller file. It is free, with no account and no watermark.',
      },
      {
        question: 'Will compressing make my PDF blurry?',
        answer: 'Real text stays sharp because it is not changed. Photos and scanned pages get softer, most of all on Smallest. If your PDF is a scan, zoom in on the result and check that small print is readable.',
      },
      {
        question: 'Why did my PDF not get smaller?',
        answer: 'It probably contains mostly text, or its images were already compressed. In that case there is little left to remove, and the tool gives you the original file instead of a larger one.',
      },
      {
        question: 'Is my PDF uploaded to a server?',
        answer: 'No. Compression runs in your browser on your own device. Your document is not sent to our servers.',
      },
      {
        question: 'Can I compress a PDF to an exact size?',
        answer: 'You can set a maximum. Our exact-size pages cover limits from 20 KB to 2 MB and keep compressing until the file is under the limit, or tell you when it cannot get that small.',
      },
      {
        question: 'Can I compress a password-protected PDF?',
        answer: 'Remove the password first with Unlock PDF (you need to know it), then compress the unlocked copy.',
      },
    ],
    relatedToolSlugs: ['merge-pdf', 'extract-pages', 'optimize-web-pdf', 'video-compressor'],
    relatedBlogSlug: 'how-to-compress-pdf-for-email',
  },

  'repair-pdf': {
    introParagraph:
      'Salvage damaged or corrupted PDF documents caused by interrupted downloads, faulty storage media, or malformed syntax. PDFKitFree reconstructs cross-reference (xref) tables, restores broken page trees, and extracts readable objects locally in browser memory.',
    howToSteps: [
      {
        title: 'Select Damaged File',
        description: 'Upload the PDF that is throwing read errors, failing to open, or displaying corrupted pages.',
      },
      {
        title: 'Analyze & Rebuild Structure',
        description: 'The engine parses undamaged object streams and reconstructs the cross-reference table.',
      },
      {
        title: 'Save Salvaged Document',
        description: 'Download the repaired PDF with uncorrupted pages restored into a valid document container.',
      },
    ],
    useCases: [
      {
        title: 'Incomplete Network Downloads',
        description: 'Repair PDFs that failed to download completely or experienced packet loss during file transfers.',
      },
      {
        title: 'Recovering Damaged Scans',
        description: 'Salvage multipage scans from office copiers that experienced power interruptions during save.',
      },
      {
        title: 'Legacy Archival Retrieval',
        description: 'Fix older PDF documents created with obsolete or non-standard formatting tools.',
      },
    ],
    faqs: [
      {
        question: 'Can all damaged PDF files be repaired?',
        answer: 'Our repair tool can recover any pages whose binary data remains intact within the file. It cannot invent pages if the data was completely wiped or overwritten.',
      },
      {
        question: 'Will repairing a PDF remove password protection?',
        answer: 'No. If a document is encrypted, you must provide the authorized password to access its decrypted stream.',
      },
      {
        question: 'Is my corrupted file uploaded to your servers?',
        answer: 'No. The salvage engine runs entirely inside your browser sandbox via WebAssembly.',
      },
    ],
    relatedToolSlugs: ['compress-pdf', 'optimize-web-pdf', 'extract-text', 'merge-pdf'],
    relatedBlogSlug: 'why-client-side-pdf-tools-are-safer',
  },

  'optimize-web-pdf': {
    introParagraph:
      'Re-save a PDF with a clean, compact internal structure so it opens faster in browsers and on phones. Unused objects are dropped and the file is rewritten in a tidy form, without touching what the pages look like.',
    howToSteps: [
      {
        title: 'Add your PDF',
        description: 'Choose the file you plan to put on a website or send by link.',
      },
      {
        title: 'Optimize',
        description: 'The file is rewritten with a compact structure and unused objects removed.',
      },
      {
        title: 'Download',
        description: 'Save the optimized PDF and upload it wherever you need it.',
      },
    ],
    useCases: [
      {
        title: 'Online Product Catalogs & Manuals',
        description: 'Ensure customers browsing product documentation on mobile devices see immediate content without waiting.',
      },
      {
        title: 'Corporate Whitepapers & Case Studies',
        description: 'Optimize lead magnets and whitepapers for fast browser rendering and lower bounce rates.',
      },
      {
        title: 'Academic Journals & Research Papers',
        description: 'Enable academic repositories to stream scholarly articles with minimal bandwidth overhead.',
      },
    ],
    faqs: [
      {
        question: 'Does this make the PDF smaller?',
        answer: 'Often a little, when the original contains leftover or unused data. For big reductions, use Compress PDF, which shrinks images.',
      },
      {
        question: 'Does it change the look of the pages?',
        answer: 'No. Text, fonts and images stay exactly as they were.',
      },
      {
        question: 'Is it the same as Acrobat "Fast Web View"?',
        answer: 'Not quite. This tool cleans and compacts the file but does not linearize it, so very large files still download fully before the last pages show.',
      },
    ],
    relatedToolSlugs: ['compress-pdf', 'repair-pdf', 'pdf-to-pdfa', 'flatten-pdf'],
    relatedBlogSlug: 'how-to-compress-pdf-for-email',
  },

  // 3. CONVERT TO PDF
  'jpg-to-pdf': {
    introHeading: 'Put your JPG photos into one PDF',
    introParagraph:
      'Turn one photo or a whole set of JPG files into a single PDF, with one picture on each page. Set the order with arrows, choose A4, US Letter, US Legal or a page that matches the picture, and pick a margin. Your photos stay on your device, which matters when they show an ID card, a passport or a bank document.',
    howToHeading: 'How to convert JPG to PDF',
    howToSteps: [
      { title: 'Add your photos', description: 'Click the box and choose one or more JPG files, or drag them in. On a phone you can pick them from your gallery.' },
      { title: 'Set order and page size', description: 'Move photos with the up and down arrows. Choose A4 or US Letter if the PDF will be printed.' },
      { title: 'Create and download', description: 'Click "Create PDF", then "Download PDF".' },
    ],
    useCases: [
      { title: 'Both sides of an ID card', description: 'Put the front and back into one file for a form that accepts a single upload.' },
      { title: 'Receipts for a claim', description: 'Send a month of receipts as one document and not as twenty separate photos.' },
      { title: 'Homework and handwritten notes', description: 'Photograph each page, put the pages in order and hand in one PDF.' },
    ],
    sections: [
      {
        heading: 'Make photos of documents easy to read',
        paragraphs: [
          'Hold the phone flat above the paper, use daylight and keep your shadow off the page. Crop away the table in your photo app first. This also makes the PDF smaller.',
          'Phone photos are large, so ten of them can make a PDF of 30 MB or more. Compress the finished PDF if you have to email it or upload it to a form with a size limit.',
        ],
        links: [
          { label: 'Guide: photos to PDF on any phone', href: '/blog/how-to-convert-jpg-to-pdf' },
          { label: 'Compress the PDF', href: '/tools/compress-pdf' },
          { label: 'Get the PDF under 100 KB', href: '/compress-pdf-to/100kb' },
        ],
      },
    ],
    faqs: [
      { question: 'Does converting JPG to PDF reduce the quality?', answer: 'Most JPG files are placed in the PDF unchanged. Photos that a phone saved with a rotation mark are turned upright and saved again at high quality, a change you will hardly see.' },
      { question: 'How many photos can I add?', answer: 'We do not set a limit. Very large sets depend on the memory of your device, so make two PDFs and merge them if your browser slows down.' },
      { question: 'Can I use iPhone HEIC photos?', answer: 'Not in this tool, but Image to PDF accepts HEIC, PNG, WebP and other formats, and you can mix them.' },
      { question: 'Can I put two photos on one page?', answer: 'No. Each photo gets its own page.' },
      { question: 'Are my photos uploaded?', answer: 'No. The PDF is made in your browser, on your own device.' },
      { question: 'Can I search the text in the photos?', answer: 'Not yet, because the page is still a picture. Run OCR PDF on the finished file to make English text searchable.' },
    ],
    relatedToolSlugs: ['image-to-pdf', 'compress-pdf', 'merge-pdf', 'ocr-pdf'],
    relatedBlogSlug: 'how-to-convert-jpg-to-pdf',
  },

  'png-to-pdf': {
    introHeading: 'Combine PNG images and screenshots in a PDF',
    introParagraph:
      'Put one or more PNG files into a single PDF, one image per page. The images go in without any loss of quality, so small text in screenshots stays as sharp as it was. Choose the page size, orientation and margin, and set the order with arrows. Nothing is uploaded.',
    howToHeading: 'How to convert PNG to PDF',
    howToSteps: [
      { title: 'Add PNG files', description: 'Click the box or drag your images in. You can add several at once.' },
      { title: 'Choose the layout', description: 'Keep "Auto" to make each page the size of its image, or choose A4, US Letter or US Legal for printing.' },
      { title: 'Create and download', description: 'Click "Create PDF", then "Download PDF".' },
    ],
    useCases: [
      { title: 'Screenshots in order', description: 'Show the steps of a problem or a chat in one file for support or a complaint.' },
      { title: 'Designs for feedback', description: 'Send a set of drafts as one document that opens on any device.' },
      { title: 'Diagrams and charts', description: 'Print exported charts on proper A4 or Letter pages.' },
    ],
    sections: [
      {
        heading: 'PNG or JPG for your PDF?',
        paragraphs: [
          'PNG is best for screenshots, text and drawings, because the edges stay clean. For photos it makes very large files, so convert photos from JPG instead.',
          'If the finished PDF is too big, Compress PDF can shrink the images in it. Check small text afterwards, because it is the first thing to get softer.',
        ],
        links: [
          { label: 'JPG to PDF', href: '/tools/jpg-to-pdf' },
          { label: 'Compress the PDF', href: '/tools/compress-pdf' },
        ],
      },
    ],
    faqs: [
      { question: 'Will my PNG lose quality?', answer: 'No. The image is placed in the PDF at its full quality.' },
      { question: 'What happens to a transparent background?', answer: 'Transparent areas stay transparent in the PDF, so they show the white page behind them.' },
      { question: 'Can I combine PNG and JPG files?', answer: 'Yes, with Image to PDF. This tool accepts PNG files only.' },
      { question: 'Can I change the page order?', answer: 'Yes. Use the up and down arrows next to each image before you create the PDF.' },
      { question: 'Why does it say my file is damaged?', answer: 'The PNG is incomplete, often because a download stopped early. Get a fresh copy and add it again.' },
      { question: 'Are my images uploaded?', answer: 'No. The PDF is made in your browser.' },
    ],
    relatedToolSlugs: ['jpg-to-pdf', 'image-to-pdf', 'merge-pdf', 'compress-pdf'],
    relatedBlogSlug: 'how-to-convert-jpg-to-pdf',
  },

  'word-to-pdf': {
    introHeading: 'Turn a Word document into a simple PDF',
    introParagraph:
      'Convert a .docx or .txt file to PDF without Microsoft Office. The text of your document is placed on clean A4 pages in one standard font, with the file name as the title. Headings, bold text, pictures and table lines are not copied, so use it for plain letters, notes and drafts. The document is converted in your browser and is never uploaded.',
    howToHeading: 'How to convert Word to PDF',
    howToSteps: [
      { title: 'Choose the document', description: 'Click "Select File" and pick a .docx or .txt file from your phone or computer.' },
      { title: 'Convert it', description: 'Click "Convert to PDF". The text is read in your browser and wrapped to fit the page.' },
      { title: 'Check and download', description: 'Download the PDF and read it through once before you send it.' },
    ],
    useCases: [
      { title: 'A plain letter or statement', description: 'Send a text that everyone can open and that will not shift when they read it on a phone.' },
      { title: 'Forms that only take PDF', description: 'Some upload pages reject .docx files. Convert the text first, then upload the PDF.' },
      { title: 'A computer without Office', description: 'Turn notes into a PDF on a shared or school computer without installing anything.' },
    ],
    sections: [
      {
        heading: 'When the PDF must look exactly like Word',
        paragraphs: [
          'For a CV, a contract with numbered clauses or anything with a logo, export the PDF from the program that made it. In Word, use File, then Save As or Export, and choose PDF. In Google Docs, which is free, use File, Download, PDF Document. Both keep the full layout.',
          'You can then finish the PDF here: sign it, join it with other files, or make it smaller for an upload limit.',
        ],
        links: [
          { label: 'Sign the PDF', href: '/tools/sign-pdf' },
          { label: 'Merge it with other PDFs', href: '/tools/merge-pdf' },
          { label: 'Make the PDF smaller', href: '/tools/compress-pdf' },
        ],
      },
    ],
    faqs: [
      { question: 'Do I need Microsoft Word?', answer: 'No. The text is read and converted in your browser.' },
      { question: 'Will the PDF look the same as my Word file?', answer: 'No. The words are the same, but the design is not. Headings become normal text, and pictures, bold text, colours and table lines are left out.' },
      { question: 'Can I convert an old .doc file?', answer: 'Not reliably. Open it in Word, Google Docs or LibreOffice, save it as .docx and convert that file.' },
      { question: 'Which languages work?', answer: 'Languages written in Latin letters, such as English, Spanish, French and German. Text in Arabic, Hindi, Chinese, Russian and other scripts cannot be converted here. Export the PDF from Word or Google Docs instead.' },
      { question: 'Is my document uploaded?', answer: 'No. It is converted on your own device.' },
      { question: 'What page size does it use?', answer: 'A4. If you need US Letter, change it afterwards with Resize PDF Pages.' },
    ],
    relatedToolSlugs: ['sign-pdf', 'merge-pdf', 'pdf-to-word', 'excel-to-pdf'],
    relatedBlogSlug: 'how-to-send-a-pdf-for-signature-free',
  },

  'excel-to-pdf': {
    introHeading: 'Turn a small spreadsheet into a PDF table',
    introParagraph:
      'Convert an .xlsx or .csv file into a plain PDF table on landscape A4 pages, with the first row as a header. It is made for short lists: the PDF shows the first sheet, up to 8 columns and up to 24 characters in each cell. Colours, charts and number formats are not copied. The spreadsheet is read in your browser and is never uploaded.',
    howToHeading: 'How to convert Excel to PDF',
    howToSteps: [
      { title: 'Prepare the sheet', description: 'Put the table on the first sheet, with headings in the first row and no more than 8 columns.' },
      { title: 'Choose the file', description: 'Click "Select File", pick the .xlsx or .csv file, then click "Convert to PDF".' },
      { title: 'Check the table', description: 'Download the PDF and look for text that was cut off in long cells.' },
    ],
    useCases: [
      { title: 'Price lists', description: 'Share item names and prices in a file that customers can read without Excel.' },
      { title: 'Contact and attendance lists', description: 'Print a short list of names, numbers or shifts from a CSV export.' },
      { title: 'Read-only copies', description: 'Send the values without the formulas behind them.' },
    ],
    sections: [
      {
        heading: 'For wide sheets, charts and formatted numbers',
        paragraphs: [
          'Dates and formatted amounts are stored in .xlsx files as plain numbers, so a date can appear as a number such as 46000 and a currency sign can be missing. Saving the sheet as CSV first avoids this, because CSV keeps the values as you see them.',
          'If your sheet has charts, colours or many columns, export the PDF from Excel or Google Sheets. In Excel, set the page to landscape and choose to fit all columns on one page before you export.',
        ],
        links: [
          { label: 'Get a PDF table into Excel', href: '/tools/pdf-to-excel' },
          { label: 'Add page numbers', href: '/tools/add-page-numbers' },
          { label: 'Merge it into a report', href: '/tools/merge-pdf' },
        ],
      },
    ],
    faqs: [
      { question: 'Which languages work?', answer: 'Languages written in Latin letters. For Arabic, Hindi, Chinese, Russian and other scripts, export the PDF from Excel or Google Sheets.' },
      { question: 'Why are some columns missing?', answer: 'The PDF shows up to 8 columns. Delete or move the columns you do not need, or export a wide sheet from Excel itself.' },
      { question: 'Why is some text cut off?', answer: 'Each cell shows up to 24 characters. Shorten long text before you convert.' },
      { question: 'Are formulas converted?', answer: 'The PDF shows the last saved result of each formula, not the formula.' },
      { question: 'Can it convert several sheets?', answer: 'No, only the first sheet. Save each sheet as its own file, convert them one by one and join them with Merge PDF.' },
      { question: 'Can I use old .xls files?', answer: 'Open the file in Excel, Google Sheets or LibreOffice and save it as .xlsx or .csv first.' },
      { question: 'Is my spreadsheet uploaded?', answer: 'No. It is read and converted in your browser, on your own device.' },
    ],
    relatedToolSlugs: ['pdf-to-excel', 'word-to-pdf', 'merge-pdf', 'add-page-numbers'],
    relatedBlogSlug: 'how-to-organize-and-merge-pdf-files-efficiently',
  },

  'powerpoint-to-pdf': {
    introHeading: 'Get the text of your slides as a PDF',
    introParagraph:
      'Turn a .pptx file into a text handout with one PDF page per slide. The first text on a slide becomes the page title and the rest is listed below it. Pictures, charts, backgrounds and slide designs are not copied. The presentation is converted in your browser and is never uploaded.',
    howToHeading: 'How to convert PowerPoint to PDF',
    howToSteps: [
      { title: 'Choose the presentation', description: 'Click "Select File" and pick a .pptx file.' },
      { title: 'Convert it', description: 'Click "Convert to PDF". The text of each slide is placed on its own page.' },
      { title: 'Download the handout', description: 'Save the PDF, then print it or share it.' },
    ],
    useCases: [
      { title: 'Notes for listeners', description: 'Give people the points of your talk in a file that is quick to print.' },
      { title: 'Reading without PowerPoint', description: 'See what a deck says on a phone or a computer without Office.' },
      { title: 'Searching a deck', description: 'Find a word in a long presentation with the search of any PDF reader.' },
    ],
    sections: [
      {
        heading: 'When you need the slides to look the same',
        paragraphs: [
          'To keep pictures and design, export the deck from the program itself. In PowerPoint, use File, then Export or Save As, and choose PDF. In Google Slides, use File, Download, PDF Document.',
          'Decks with many photos make large PDFs. Compress the exported file before you email it, or save single slides as pictures for a chat or a web page.',
        ],
        links: [
          { label: 'Compress the PDF', href: '/tools/compress-pdf' },
          { label: 'Save slides as JPG pictures', href: '/tools/pdf-to-jpg' },
          { label: 'Turn a PDF into slides', href: '/tools/pdf-to-powerpoint' },
        ],
      },
    ],
    faqs: [
      { question: 'Will the slides look the same as in PowerPoint?', answer: 'No. Only the text is converted. For a copy with pictures and design, export the PDF from PowerPoint or Google Slides.' },
      { question: 'How many pages will I get?', answer: 'One page for each slide that has text. Slides with only pictures are left out. If you moved slides around in PowerPoint, check the page order.' },
      { question: 'Is all the text included?', answer: 'Very full slides can lose text at the bottom, and long lines are cut off. Check dense slides against the original.' },
      { question: 'Which languages work?', answer: 'Languages written in Latin letters. For Arabic, Hindi, Chinese, Russian and other scripts, export the PDF from PowerPoint or Google Slides.' },
      { question: 'Are speaker notes included?', answer: 'No, only the text on the slides.' },
      { question: 'Is my presentation uploaded?', answer: 'No. It is converted in your browser.' },
    ],
    relatedToolSlugs: ['pdf-to-powerpoint', 'compress-pdf', 'pdf-to-jpg', 'word-to-pdf'],
    relatedBlogSlug: 'how-to-compress-pdf-for-email',
  },

  'html-to-pdf': {
    introParagraph:
      'Render raw HTML markup, styled CSS, and web snippets directly into polished PDF documents. Ideal for generating invoices, receipt snapshots, email archives, and documentation pages locally with zero network round trips.',
    howToSteps: [
      {
        title: 'Input HTML Code or Content',
        description: 'Paste your HTML markup, inline CSS styles, or rich web text into the editor.',
      },
      {
        title: 'Configure Page Geometry',
        description: 'Select page format (A4, Letter) and custom margin spacing.',
      },
      {
        title: 'Render & Download PDF',
        description: 'Generate and download your clean, print-styled PDF document.',
      },
    ],
    useCases: [
      {
        title: 'E-Commerce Invoices & Receipts',
        description: 'Generate downloadable customer invoices dynamically from HTML receipt templates.',
      },
      {
        title: 'Archiving Web Articles & Documentation',
        description: 'Save blog tutorials, legal policies, and technical API documentation into permanent offline PDFs.',
      },
      {
        title: 'Transactional Reports & Email Proofs',
        description: 'Convert transactional email notifications into verifiable PDF archives.',
      },
    ],
    faqs: [
      {
        question: 'Can I include custom CSS stylesheets?',
        answer: 'Yes. Inline styles, flexbox layouts, tables, and standard web fonts are supported.',
      },
      {
        question: 'Does the conversion require an internet connection?',
        answer: 'No. HTML rendering is performed directly inside your client browser tab.',
      },
      {
        question: 'Can I format the document as A4 or US Letter?',
        answer: 'Yes. You can choose standard international A4 or North American Letter dimensions.',
      },
    ],
    relatedToolSlugs: ['word-to-pdf', 'add-watermark', 'add-page-numbers', 'pdf-to-pdfa'],
    relatedBlogSlug: 'why-client-side-pdf-tools-are-safer',
  },

  // 4. CONVERT FROM PDF
  'pdf-to-jpg': {
    introHeading: 'Save every PDF page as a JPG picture',
    introParagraph:
      'Turn the pages of a PDF into JPG images you can post, put in a chat or place in a presentation. Every page is saved as its own picture at 144 DPI, about 1190 by 1680 pixels for an A4 page, and all pictures come in one ZIP file. The pages are converted in your browser and your PDF is never uploaded.',
    howToHeading: 'How to convert PDF to JPG',
    howToSteps: [
      { title: 'Open your PDF', description: 'Click "Select PDF File" or drag the document onto the page.' },
      { title: 'Export the pages', description: 'Click "Export as JPG". Long documents take a little longer, because each page is drawn one by one.' },
      { title: 'Download the ZIP', description: 'Save the ZIP file and open it. The pictures are numbered by page.' },
    ],
    useCases: [
      { title: 'Sharing in a chat or on social media', description: 'Many apps show a picture at once but only an icon for a PDF. Send the page as a JPG.' },
      { title: 'Pages in slides and documents', description: 'Place a certificate, chart or flyer in PowerPoint, Google Slides or Word.' },
      { title: 'Forms that only accept pictures', description: 'Turn a one-page PDF into a JPG when an upload page refuses PDF files.' },
    ],
    sections: [
      {
        heading: 'Only one page, or only the photos?',
        paragraphs: [
          'The tool exports all pages. To get just one, extract that page from the PDF first and convert the small file.',
          'To get the original photos out of a PDF, without the text around them, use Extract Images. It saves them at the size they have inside the file, which is often larger than a page picture.',
        ],
        links: [
          { label: 'Extract one page first', href: '/tools/extract-pages' },
          { label: 'Extract the images in a PDF', href: '/tools/extract-images' },
          { label: 'Guide: convert PDF to JPG', href: '/blog/how-to-convert-pdf-to-jpg' },
        ],
      },
    ],
    faqs: [
      { question: 'What resolution are the JPG files?', answer: '144 DPI, twice the size of the page in points. That is sharp on screens. For large prints, keep the PDF.' },
      { question: 'Can I choose which pages to convert?', answer: 'Not here. Use Extract Pages first to make a PDF with only the pages you want.' },
      { question: 'Why do I get a ZIP file?', answer: 'Browsers handle one download better than many. The ZIP holds one JPG per page and opens with a double click on Windows and Mac, or in the Files app on phones.' },
      { question: 'Should I use JPG or PNG?', answer: 'JPG makes smaller files and suits photos and sharing. PNG keeps edges cleaner, so it suits drawings and small text.' },
      { question: 'Can I convert a PDF with a password?', answer: 'Remove the password first with Unlock PDF. You need to know it.' },
      { question: 'Is my PDF uploaded?', answer: 'No. The pages are drawn and saved in your browser.' },
    ],
    relatedToolSlugs: ['pdf-to-png', 'extract-pages', 'extract-images', 'jpg-to-pdf'],
    relatedBlogSlug: 'how-to-convert-pdf-to-jpg',
  },

  'pdf-to-png': {
    introHeading: 'Save PDF pages as PNG images',
    introParagraph:
      'Turn each page of a PDF into a PNG picture. PNG does not blur edges the way JPG can, so it suits diagrams, plans, tables and pages with small text. Every page is saved at 144 DPI on a white background, and all images come in one ZIP file. The work happens in your browser and nothing is uploaded.',
    howToHeading: 'How to convert PDF to PNG',
    howToSteps: [
      { title: 'Open your PDF', description: 'Click "Select PDF File" or drag the document onto the page.' },
      { title: 'Export the pages', description: 'Click "Export as PNG". Each page is drawn one by one.' },
      { title: 'Download the ZIP', description: 'Save the ZIP and open it to find one numbered PNG for each page.' },
    ],
    useCases: [
      { title: 'Diagrams and plans', description: 'Keep thin lines and labels clean when you place a drawing in a document.' },
      { title: 'Help pages and manuals', description: 'Show a page of a manual on a website without asking people to open a PDF.' },
      { title: 'Marking up a page', description: 'Open the picture in any image editor to draw arrows or notes on it.' },
    ],
    sections: [
      {
        heading: 'Keep the files small',
        paragraphs: [
          'A PNG of a page with photos can be several times larger than the same page as JPG. If size matters more than perfect edges, export as JPG.',
          'For a website, you can turn the PNG into WebP, which usually takes less space at a similar quality.',
        ],
        links: [
          { label: 'PDF to JPG', href: '/tools/pdf-to-jpg' },
          { label: 'PNG to WebP', href: '/tools/png-to-webp' },
        ],
      },
    ],
    faqs: [
      { question: 'Is PNG better than JPG?', answer: 'For text, lines and flat colours, yes. For photos, JPG looks nearly the same and is much smaller.' },
      { question: 'Is the background transparent?', answer: 'No. Pages are saved on a white background, as you see them in a PDF reader.' },
      { question: 'What size are the images?', answer: 'About 1190 by 1680 pixels for an A4 page, which is 144 DPI.' },
      { question: 'Can I export only one page?', answer: 'Make a PDF with just that page in Extract Pages, then convert it here.' },
      { question: 'Is there a page limit?', answer: 'We do not set one, but PNG files are large. Split long documents if your browser runs out of memory.' },
      { question: 'Is my PDF uploaded?', answer: 'No. The pages are converted in your browser.' },
    ],
    relatedToolSlugs: ['pdf-to-jpg', 'extract-images', 'png-to-pdf', 'extract-pages'],
    relatedBlogSlug: 'how-to-convert-pdf-to-jpg',
  },

  'pdf-to-word': {
    introHeading: 'Get the text of a PDF into Word',
    introParagraph:
      'This tool copies the text of a PDF into a Word document (.docx) that you can edit in Word, Google Docs or LibreOffice. It takes the words only: pictures, tables, columns, fonts and line breaks are not kept. That makes it a good fit when you want to reuse or rewrite text, and a poor fit when the new file has to look like the PDF. The file is converted in your browser and is never uploaded.',
    howToHeading: 'How to convert PDF to Word',
    howToSteps: [
      { title: 'Open your PDF', description: 'Click "Select PDF File" or drag the document onto the page. The tool shows how many pages it found.' },
      { title: 'Convert it', description: 'Click "Convert to Word (.docx)". A short preview shows the text that was found, so you can see at once if the PDF is a scan.' },
      { title: 'Download and tidy up', description: 'Open the .docx file. Each page starts with a line such as "--- Page 1 ---", followed by the text of that page as one block.' },
    ],
    useCases: [
      { title: 'Rewriting an old text', description: 'The original Word file is lost and only the PDF is left. Get the words back without typing them again.' },
      { title: 'Quoting from a report', description: 'Pull the text of a long document into your own draft, then copy the parts you need.' },
      { title: 'Translating or checking text', description: 'Bring the text into Word or Google Docs to use spelling, translation and word count.' },
    ],
    sections: [
      {
        heading: 'When you need to keep the layout',
        paragraphs: [
          'If you have Microsoft Word on a computer, open the PDF in Word itself. Word makes an editable copy and tries to match the original layout. It works best on documents that are mostly text.',
          'If you only need to fix or add a few words, you may not need Word at all. You can write on the PDF, fill in its form fields or sign it as it is.',
        ],
        links: [
          { label: 'Guide: convert PDF to Word', href: '/blog/how-to-convert-pdf-to-word' },
          { label: 'Add text to a PDF', href: '/tools/add-text-pdf' },
          { label: 'Get tables into Excel', href: '/tools/pdf-to-excel' },
        ],
      },
    ],
    faqs: [
      { question: 'Will the Word file look like my PDF?', answer: 'No. Only the text is copied. Pictures, tables, columns, fonts and paragraph breaks are not kept, so plan to format the document again.' },
      { question: 'Can I convert a scanned PDF to Word?', answer: 'Not directly, because a scan is a picture with no text in it. Run OCR PDF first, then convert the searchable PDF it gives you. OCR works on English text.' },
      { question: 'Can I edit the result in Google Docs?', answer: 'Yes. The .docx file opens in Google Docs, Microsoft Word, LibreOffice and Apple Pages.' },
      { question: 'Is my PDF uploaded?', answer: 'No. The text is read and the Word file is made in your browser, on your own device.' },
      { question: 'What happens with a password-protected PDF?', answer: 'It cannot be opened here. If you know the password, remove it with Unlock PDF and convert the unlocked copy.' },
      { question: 'Does it make a .doc or a .docx file?', answer: 'A .docx file, the format Word has used since 2007.' },
    ],
    relatedToolSlugs: ['ocr-pdf', 'extract-text', 'word-to-pdf', 'pdf-to-excel'],
    relatedBlogSlug: 'how-to-convert-pdf-to-word',
  },

  'pdf-to-excel': {
    introHeading: 'Get a PDF table into a spreadsheet',
    introParagraph:
      'Copying a table out of a PDF usually ends with everything in one column. This tool looks at where each piece of text sits on the page, rebuilds the rows and columns, and saves an Excel (.xlsx) or CSV file. Empty cells stay empty, and amounts become numbers you can add up. It works on PDFs with real text, such as statements and reports made on a computer. Your file is read in your browser and is never uploaded.',
    howToHeading: 'How to convert PDF to Excel',
    howToSteps: [
      { title: 'Open your PDF', description: 'Click "Select PDF File" and choose a document with tables.' },
      { title: 'Choose pages and file type', description: 'Type the pages with tables, or keep all. Pick .xlsx for Excel and Google Sheets, or .csv to import the data into another program.' },
      { title: 'Check the columns', description: 'Look at the preview, download the file and compare a few rows and the totals with the PDF.' },
    ],
    useCases: [
      { title: 'Bank statements', description: 'Get dates, descriptions and amounts into a sheet where you can sort and add them up.' },
      { title: 'Invoices and price lists', description: 'Reuse item lines and prices without typing them again.' },
      { title: 'Published statistics', description: 'Bring tables from public reports into a spreadsheet for your own charts.' },
    ],
    sections: [
      {
        heading: 'Get cleaner columns',
        paragraphs: [
          'Convert only the pages with tables. Type them under "Pages", for example 2-4, 7. Letters and long paragraphs on other pages also end up in rows and get in the way.',
          'Amounts such as 1,250.00, $45.20, (30.00) and 1.250,00 € become real numbers in the Excel file. The tool looks at the whole document to see whether a comma or a point marks the decimals. If it guesses wrong, clear the box for amounts and convert again to get them as text. Dates always stay as text.',
        ],
        links: [
          { label: 'Run OCR on a scan first', href: '/tools/ocr-pdf' },
          { label: 'Turn a spreadsheet back into a PDF', href: '/tools/excel-to-pdf' },
        ],
      },
    ],
    faqs: [
      { question: 'Does it work on scanned PDFs?', answer: 'Not directly, because a scan is a picture. The tool tells you when it finds no text. Run OCR PDF first and convert the searchable copy. Check the numbers with extra care.' },
      { question: 'Do I get one sheet per page?', answer: 'Yes, unless you choose "Everything in one sheet". Then a line such as "Page 2" comes before the rows of each page. A CSV file always has everything in one list.' },
      { question: 'How accurate are the columns?', answer: 'Tables with clear gaps between columns convert well, also when some cells are empty. Merged cells, text that wraps over several lines and columns that almost touch may need fixing by hand.' },
      { question: 'Are colours, borders and formulas kept?', answer: 'No. You get the values only. A PDF does not contain the formulas of the original sheet.' },
      { question: 'Will long account numbers stay correct?', answer: 'Numbers that start with zero or have more than 15 digits are saved as text in the Excel file, so no digits are lost. A CSV file has no such marking, and Excel may shorten them when it opens one.' },
      { question: 'Is my bank statement uploaded?', answer: 'No. The PDF is read and converted on your own device.' },
    ],
    relatedToolSlugs: ['ocr-pdf', 'extract-pages', 'excel-to-pdf', 'pdf-to-word'],
    relatedBlogSlug: 'how-to-make-scanned-pdf-searchable',
  },

  'pdf-to-powerpoint': {
    introParagraph:
      'Turn a PDF into a real PowerPoint (.pptx) file with one slide per page. Each page is placed as a sharp, high-resolution picture, so the deck looks exactly like the PDF and is ready to present, reorder or add notes to.',
    howToSteps: [
      {
        title: 'Add your PDF',
        description: 'Choose the PDF deck or document.',
      },
      {
        title: 'Convert',
        description: 'Each page is rendered at high resolution and placed on its own slide.',
      },
      {
        title: 'Open in PowerPoint',
        description: 'Download the .pptx and open it in PowerPoint, Keynote or Google Slides.',
      },
    ],
    useCases: [
      {
        title: 'Updating Vendor Pitch Decks',
        description: 'Extract slides from a vendor PDF to adapt into your internal executive briefing.',
      },
      {
        title: 'Reusing Conference Slide Handouts',
        description: 'Incorporate conference lecture slides into your team training curriculum.',
      },
      {
        title: 'Presenting Client Case Studies',
        description: 'Turn PDF case study reports into visual slide presentations for client meetings.',
      },
    ],
    faqs: [
      {
        question: 'Can I edit the text on the slides?',
        answer: 'No. Each page is a picture, which keeps the layout exact. You can add new text boxes, notes and slides around it.',
      },
      {
        question: 'Does the slide size match the PDF?',
        answer: 'Yes. The slide shape follows the first page of the PDF.',
      },
      {
        question: 'Is my file uploaded?',
        answer: 'No. The conversion happens in your browser.',
      },
    ],
    relatedToolSlugs: ['powerpoint-to-pdf', 'pdf-to-jpg', 'pdf-to-word', 'split-pdf'],
    relatedBlogSlug: 'how-to-compress-pdf-for-email',
  },

  'pdf-to-pdfa': {
    introParagraph:
      'Prepare a PDF/A-2b archival copy of a PDF. The tool adds the PDF/A identification metadata, an sRGB colour profile and a document ID, and checks every font. PDF/A requires all fonts to be embedded, so if your original has fonts that are not embedded, you are told which ones instead of being given a file that only claims to comply.',
    howToSteps: [
      {
        title: 'Add your PDF',
        description: 'Choose the document you need to archive or file.',
      },
      {
        title: 'Prepare',
        description: 'PDF/A-2b metadata, an sRGB output intent and a file ID are added, and fonts are checked.',
      },
      {
        title: 'Download and check',
        description: 'Save the file. If any fonts are reported as not embedded, re-export from the original app with font embedding turned on.',
      },
    ],
    useCases: [
      {
        title: 'Court & Legal Depositories',
        description: 'Meet mandatory judicial e-filing standards requiring PDF/A compliance for public records.',
      },
      {
        title: 'Academic Theses & Dissertations',
        description: 'Deposit academic research in university digital libraries with guaranteed 50-year longevity.',
      },
      {
        title: 'Corporate Compliance & Tax Records',
        description: 'Archive commercial contracts and audited financial statements for statutory 7-year audit rules.',
      },
    ],
    faqs: [
      {
        question: 'Is the result guaranteed to pass a PDF/A validator?',
        answer: 'Not always. Fonts that are missing from the original cannot be added afterwards, and some content (such as transparency in PDF/A-1) needs changes only the original app can make. We tell you about missing fonts; for official filings, check the file with a validator such as veraPDF.',
      },
      {
        question: 'What is PDF/A?',
        answer: 'An ISO standard version of PDF for long-term archiving. It requires embedded fonts and colour information so the file looks the same in decades.',
      },
      {
        question: 'Will it still open normally?',
        answer: 'Yes. A PDF/A file opens in every PDF reader.',
      },
    ],
    relatedToolSlugs: ['flatten-pdf', 'validate-signature', 'optimize-web-pdf', 'protect-pdf'],
    relatedBlogSlug: 'why-client-side-pdf-tools-are-safer',
  },

  // 5. EDIT PDF
  'add-text-pdf': {
    introParagraph:
      'Add text to a PDF: a name, a date, a label or a short note. Choose the page (or all pages), one of nine positions, the text size and the colour, and download the updated file.',
    howToSteps: [
      {
        title: 'Add your PDF',
        description: 'Choose the file.',
      },
      {
        title: 'Type and place',
        description: 'Type your text, then choose the page, position, size and colour.',
      },
      {
        title: 'Download',
        description: 'Press Add Text to PDF and save the result.',
      },
    ],
    useCases: [
      {
        title: 'Filling Out Non-Interactive Forms',
        description: 'Type names, addresses, and dates directly into static, scanned forms that lack fillable fields.',
      },
      {
        title: 'Adding Reviewer Comments & Feedback',
        description: 'Leave clear editorial notes and revision timestamps on drafts for colleagues.',
      },
      {
        title: 'Labeling Architectural & Floor Plans',
        description: 'Add room names, dimensions, and contractor callouts onto floor plans.',
      },
    ],
    faqs: [
      {
        question: 'Can I choose exactly where the text goes?',
        answer: 'Choose from nine positions (corners, edges and centre) with a half-inch margin. Free placement by dragging is not available yet.',
      },
      {
        question: 'Does the text print?',
        answer: 'Yes. It becomes part of the page and prints like the rest of the document.',
      },
      {
        question: 'Is my file uploaded?',
        answer: 'No. Everything happens in your browser.',
      },
    ],
    relatedToolSlugs: ['add-image-pdf', 'annotate-pdf', 'add-watermark', 'sign-pdf'],
    relatedBlogSlug: 'how-to-organize-and-merge-pdf-files-efficiently',
  },

  'add-image-pdf': {
    introParagraph:
      'Put a logo, stamp, photo or badge on a PDF. Choose one page or every page, one of nine positions and how wide the image should be.',
    howToSteps: [
      {
        title: 'Add your PDF',
        description: 'Choose the file.',
      },
      {
        title: 'Choose an image',
        description: 'Pick a PNG, JPG or WebP, then choose the page, position and width.',
      },
      {
        title: 'Download',
        description: 'Press Stamp Image onto PDF and save the result.',
      },
    ],
    useCases: [
      {
        title: 'Stamping Company Logos on Proposals',
        description: 'Add official corporate branding to plain PDF reports and whitepapers.',
      },
      {
        title: 'Pasting Passport Photos into Applications',
        description: 'Place applicant headshots directly into official government or university forms.',
      },
      {
        title: 'Adding Notary & Engineering Seals',
        description: 'Stamp scanned notary crests or professional engineering stamps onto technical filings.',
      },
    ],
    faqs: [
      {
        question: 'Is PNG transparency kept?',
        answer: 'Yes. Transparent parts of a PNG stay transparent on the page.',
      },
      {
        question: 'Can I resize the image?',
        answer: 'Yes. Set the width as a percentage of the page; the height follows automatically.',
      },
      {
        question: 'Is my file uploaded?',
        answer: 'No. The image and PDF stay on your device.',
      },
    ],
    relatedToolSlugs: ['add-text-pdf', 'add-watermark', 'sign-pdf', 'annotate-pdf'],
    relatedBlogSlug: 'how-to-sign-pdf-on-phone',
  },

  'annotate-pdf': {
    introHeading: 'Add comments to a PDF for review',
    introParagraph:
      'Use this free tool to add a written comment to a PDF. Choose one page or every page, pick one of nine positions, and type your note. It is saved in two ways: as a real PDF comment that PDF readers can list, and as a yellow note on the page that also prints. Your file stays on your device.',
    howToHeading: 'How to annotate a PDF',
    howToSteps: [
      {
        title: 'Open your PDF',
        description: 'Click "Select PDF File" or drag the document you are reviewing onto the page.',
      },
      {
        title: 'Write your comment',
        description: 'Choose the page and the position, then type your comment.',
      },
      {
        title: 'Download the PDF',
        description: 'Click "Add Annotation" and download the commented copy. Your original file is not changed.',
      },
    ],
    useCases: [
      {
        title: 'Contract review',
        description: 'Point out a clause and say what you want changed before you sign.',
      },
      {
        title: 'Feedback on drafts',
        description: 'Leave a note on a report, essay or design and send the file back.',
      },
      {
        title: 'Instructions for the reader',
        description: 'Put a note such as "Please sign and return page 4" on the first page.',
      },
    ],
    sections: [
      {
        heading: 'Which tool fits your markup?',
        paragraphs: [
          'Annotate PDF adds one written comment each time you run it. To comment on several pages with different text, download the result, open it here again and add the next comment.',
          'It does not draw, highlight or underline. To put plain text on the page without the yellow box, use Add Text. To place a stamp, logo or picture, use Add Image. To hide something for good, use Redact, because a note on top of text does not remove it.',
        ],
        links: [
          { label: 'Add text to a PDF', href: '/tools/add-text-pdf' },
          { label: 'Add an image or stamp', href: '/tools/add-image-pdf' },
          { label: 'Redact private text', href: '/tools/redact-pdf' },
          { label: 'Sign a PDF', href: '/tools/sign-pdf' },
        ],
      },
    ],
    faqs: [
      {
        question: 'How do I add comments to a PDF for free?',
        answer: 'Open the PDF on this page, choose the page and position, type your comment and click "Add Annotation". Then download the file. There is no account and no watermark.',
      },
      {
        question: 'Will the comment show in Adobe Acrobat?',
        answer: 'Yes. It is saved as a standard PDF comment, so programs that support comments, such as Acrobat Reader, can show it. The yellow note is part of the page and shows in every viewer.',
      },
      {
        question: 'Can I highlight or draw on the PDF?',
        answer: 'Not with this tool. It adds written comments only.',
      },
      {
        question: 'Can I put a comment exactly where I want?',
        answer: 'You can choose from nine positions on the page, such as top left, centre or bottom right. Free placement is not available yet.',
      },
      {
        question: 'Will the comment be printed?',
        answer: 'Yes. The yellow note is part of the page, so it prints with the document.',
      },
      {
        question: 'Which languages can I type in?',
        answer: 'Comments support English and most Western European letters. Other scripts, such as Arabic, Urdu or Chinese, and emoji are not supported yet.',
      },
      {
        question: 'Is my PDF uploaded to a server?',
        answer: 'No. The work is done in your browser on your own device. Your document is not sent to our servers.',
      },
    ],
    relatedToolSlugs: ['add-text-pdf', 'add-image-pdf', 'flatten-pdf', 'redact-pdf'],
    relatedBlogSlug: 'how-to-redact-a-pdf-properly',
  },

  'add-watermark': {
    introHeading: 'Put a text watermark on every page',
    introParagraph:
      'Use this free tool to stamp a word or short line, such as CONFIDENTIAL, DRAFT or a name, diagonally across every page of a PDF. Choose the text and how see-through it is. The words behind it stay readable. The watermark is added in your browser, so your document is never uploaded.',
    howToHeading: 'How to add a watermark to a PDF',
    howToSteps: [
      {
        title: 'Open your PDF',
        description: 'Click "Select PDF File" or drag the document onto the page.',
      },
      {
        title: 'Type the watermark',
        description: 'Enter the text and move the opacity slider. A lower value makes it lighter.',
      },
      {
        title: 'Apply and download',
        description: 'Click "Apply Watermark" and download the marked copy. Your original file is not changed.',
      },
    ],
    useCases: [
      {
        title: 'Drafts',
        description: 'Mark a contract or report DRAFT so nobody signs or publishes the wrong version.',
      },
      {
        title: 'Confidential files',
        description: 'Remind readers that a business plan or price list should not be passed on.',
      },
      {
        title: 'Copies for one person',
        description: 'Stamp the name of the person who receives the file, so it is clear whose copy it is.',
      },
    ],
    sections: [
      {
        heading: 'Choosing the text and opacity',
        paragraphs: [
          'Short words work best. The text is made smaller when it is long, so one or two words stay large and easy to see. For a page full of text, an opacity of about 20 to 30% keeps the document easy to read. For photos and drawings, go higher.',
          'A watermark is a clear notice, not a lock. Someone with PDF editing software can take it out. To limit who can open the file, add a password as well. To use a logo, place it with Add Image and choose all pages.',
        ],
        links: [
          { label: 'Protect the PDF with a password', href: '/tools/protect-pdf' },
          { label: 'Add a logo to every page', href: '/tools/add-image-pdf' },
          { label: 'Add page numbers', href: '/tools/add-page-numbers' },
        ],
      },
    ],
    faqs: [
      {
        question: 'How do I add a watermark to a PDF for free?',
        answer: 'Open the PDF on this page, type the watermark text, set the opacity and click "Apply Watermark". Then download the file. You do not need an account.',
      },
      {
        question: 'Does the watermark go on every page?',
        answer: 'Yes. The same text is placed diagonally across the centre of every page.',
      },
      {
        question: 'Do you add your own watermark or logo?',
        answer: 'No. Only the text you type is added.',
      },
      {
        question: 'Can I use an image or logo as the watermark?',
        answer: 'Not here, because this tool adds text. Use Add Image to PDF with all pages selected to place a logo on every page.',
      },
      {
        question: 'Can I change the colour or angle?',
        answer: 'Not yet. The text is grey and runs at 45 degrees. You can change the words and the opacity.',
      },
      {
        question: 'Can someone remove the watermark?',
        answer: 'Yes, with PDF editing software. It is part of the page, so it cannot simply be hidden like a comment, but it is not a security feature.',
      },
      {
        question: 'Which languages can I type in?',
        answer: 'English and most Western European letters. Other scripts, such as Arabic, Urdu or Chinese, and emoji are not supported yet.',
      },
      {
        question: 'Is my PDF uploaded to a server?',
        answer: 'No. The work is done in your browser on your own device. Your document is not sent to our servers.',
      },
    ],
    relatedToolSlugs: ['protect-pdf', 'add-image-pdf', 'flatten-pdf', 'add-page-numbers'],
    relatedBlogSlug: 'how-to-organize-and-merge-pdf-files-efficiently',
  },

  'crop-pdf': {
    introHeading: 'Trim the margins of a PDF',
    introParagraph:
      'Cut wide white margins or dark scanner edges from a PDF, so the text appears larger on phones, tablets and e-readers. One slider trims the same amount from all four sides of every page. The file is cropped in your browser and is never uploaded.',
    howToHeading: 'How to crop a PDF',
    howToSteps: [
      { title: 'Open your PDF', description: 'Click "Select PDF File" and choose the document.' },
      { title: 'Set the trim', description: 'Move the slider between 10 and 100 points. 72 points are one inch, and 28 points are about one centimetre.' },
      { title: 'Crop and check', description: 'Click "Crop PDF Margins", download the file and make sure no text was cut off.' },
    ],
    useCases: [
      { title: 'Reading on a small screen', description: 'Less white space means larger text on a phone or e-reader.' },
      { title: 'Dark edges in scans', description: 'Trim the shadow around a scanned page.' },
      { title: 'Printer marks', description: 'Hide the crop marks around a print-ready file for a clean preview.' },
    ],
    sections: [
      {
        heading: 'Cropping hides, it does not delete',
        paragraphs: [
          'The trimmed part is no longer shown, but it is still inside the file, and someone with a PDF editor can bring it back. Never crop a page to hide private details. Redact them instead.',
          'For the same reason, cropping does not make the file much smaller. Use Compress PDF for that.',
        ],
        links: [
          { label: 'Redact private details', href: '/tools/redact-pdf' },
          { label: 'Compress the PDF', href: '/tools/compress-pdf' },
          { label: 'Change the page size', href: '/tools/resize-pdf-pages' },
        ],
      },
    ],
    faqs: [
      { question: 'Can I crop only one page?', answer: 'The trim applies to every page. To crop one page, extract it, crop it and merge it back.' },
      { question: 'Can I crop each side by a different amount?', answer: 'No. The same amount is taken from the top, bottom, left and right.' },
      { question: 'Can I undo it?', answer: 'Keep your original file, which is not changed. Start again from it if you trimmed too much.' },
      { question: 'Does cropping reduce the quality?', answer: 'No. Text and images are not changed.' },
      { question: 'How much should I trim?', answer: 'Start with 36 points, half an inch. Many documents have margins of about one inch, or 72 points.' },
      { question: 'Is my file uploaded?', answer: 'No. It is cropped on your own device.' },
    ],
    relatedToolSlugs: ['resize-pdf-pages', 'redact-pdf', 'rotate-pdf', 'compress-pdf'],
    relatedBlogSlug: 'how-to-organize-and-merge-pdf-files-efficiently',
  },

  'flatten-pdf': {
    introParagraph:
      'Flatten interactive form fields, electronic signatures, sticky comments, and annotation layers into immutable, static page content. Prevent form alterations and ensure visual consistency across all PDF viewing software.',
    howToSteps: [
      {
        title: 'Upload Interactive PDF',
        description: 'Select the file containing form fields, signatures, or annotations.',
      },
      {
        title: 'Execute Layer Flattening',
        description: 'The engine burns vector inputs into the underlying static background canvas.',
      },
      {
        title: 'Download Non-Editable PDF',
        description: 'Save your immutable document ready for public archiving and secure distribution.',
      },
    ],
    useCases: [
      {
        title: 'Locking Signed Contracts',
        description: 'Prevent signatories from modifying filled form fields or altering signature placements after execution.',
      },
      {
        title: 'Submitting Government & Court Forms',
        description: 'Comply with judicial mandates requiring all interactive form widgets to be flattened prior to e-filing.',
      },
      {
        title: 'Eliminating Comment Glyphs Before Printing',
        description: 'Ensure sticky notes and annotations print reliably across commercial laser printers.',
      },
    ],
    faqs: [
      {
        question: 'What does flattening a PDF actually do?',
        answer: 'Flattening merges all separate visual layers (form fields, annotations, signatures) into the permanent background page description, removing interactive editability.',
      },
      {
        question: 'Can flattened form fields be edited later?',
        answer: 'No. Once flattened, form fields behave as static text and cannot be edited via standard form tools.',
      },
      {
        question: 'Does flattening reduce file size?',
        answer: 'Yes, by stripping complex interactive widget dictionaries and JavaScript form hooks from the document.',
      },
    ],
    relatedToolSlugs: ['fill-pdf-form', 'sign-pdf', 'pdf-to-pdfa', 'nda-generator'],
    relatedBlogSlug: 'how-to-redact-a-pdf-properly',
  },

  // 6. PDF SECURITY
  'protect-pdf': {
    introHeading: 'Lock a PDF with a password',
    introParagraph:
      'Add a password to a PDF so that only people who know it can open the file. The document is encrypted with AES-256, a standard that current PDF readers support. The encryption runs in your browser, so neither the file nor the password is sent to us. That also means we cannot recover a password you forget.',
    howToHeading: 'How to password protect a PDF',
    howToSteps: [
      { title: 'Open your PDF', description: 'Click "Select PDF File" and choose the document you want to lock.' },
      { title: 'Type a strong password', description: 'Use at least 12 characters. Check your typing, because the password is hidden and you enter it once.' },
      { title: 'Protect and test', description: 'Click "Encrypt & Protect PDF", download the file and open it once with the password before you send it.' },
    ],
    useCases: [
      { title: 'Payslips and tax papers', description: 'Email a document with personal details so that a wrong recipient cannot read it.' },
      { title: 'Contracts and offers', description: 'Share a draft with one person and keep it closed to everyone else.' },
      { title: 'Copies of ID documents', description: 'Lock a passport or ID scan before you store it in a cloud folder.' },
    ],
    sections: [
      {
        heading: 'What a password does and does not do',
        paragraphs: [
          'A password controls who can open the file. Someone who has it can read, print and copy everything, and could share the file with others. If a part must stay secret from the reader, redact it instead.',
          'Send the password another way than the file, for example by phone or text message when the PDF goes by email. Add signatures before you lock the document, because a protected PDF has to be unlocked before it can be signed here.',
        ],
        links: [
          { label: 'Guide: password protect a PDF', href: '/blog/how-to-password-protect-a-pdf' },
          { label: 'Redact private details', href: '/tools/redact-pdf' },
          { label: 'Sign the PDF first', href: '/tools/sign-pdf' },
        ],
      },
    ],
    faqs: [
      { question: 'Which encryption does it use?', answer: 'AES with a 256-bit key. Current versions of Adobe Acrobat Reader, Chrome, Edge and Apple Preview can open such files. Very old readers may not.' },
      { question: 'What if I forget the password?', answer: 'We cannot recover it, because it never reaches us. Keep the original file without a password in a safe place.' },
      { question: 'Can I block printing or copying only?', answer: 'No. This tool sets a password to open the file. There are no separate settings for printing or copying.' },
      { question: 'Is my file uploaded?', answer: 'No. The PDF is encrypted in your browser, on your own device.' },
      { question: 'How do I remove the password later?', answer: 'Open the file in Unlock PDF, enter the password and save an unlocked copy.' },
      { question: 'Can I protect a PDF that has a digital signature?', answer: 'Do not do this. Encrypting saves the file again, and a certificate-based signature will then no longer be valid.' },
    ],
    relatedToolSlugs: ['unlock-pdf', 'redact-pdf', 'sign-pdf', 'edit-pdf-metadata'],
    relatedBlogSlug: 'how-to-password-protect-a-pdf',
  },

  'unlock-pdf': {
    introHeading: 'Remove a password you know from a PDF',
    introParagraph:
      'Tired of typing the same password each time you open a statement or payslip? Enter it once here and save a copy that opens without it. If a PDF opens normally but blocks printing or copying, leave the password empty and try. This tool does not guess or crack passwords. Your file and password stay in your browser and are never sent to us.',
    howToHeading: 'How to unlock a PDF',
    howToSteps: [
      { title: 'Open the PDF', description: 'Click "Select PDF File" and choose the protected document.' },
      { title: 'Enter the password', description: 'Type the password you use to open the file. Leave the box empty if the PDF opens without one but is restricted.' },
      { title: 'Unlock and download', description: 'Click "Unlock PDF" and save the new copy. Your original file keeps its password.' },
    ],
    useCases: [
      { title: 'Bank statements and payslips', description: 'Save copies without a password in your own records, so you can still open them years later.' },
      { title: 'Before you edit or merge', description: 'Most PDF tools cannot work with a protected file. Unlock it first, then merge, sign or compress it.' },
      { title: 'Files with a shared password', description: 'Remove the password when a document no longer needs one.' },
    ],
    sections: [
      {
        heading: 'If the tool cannot open your file',
        paragraphs: [
          'Some PDFs use an encryption type this tool does not support, such as 128-bit AES. You then see a message and no file is made. If you know the password, open the PDF in Chrome or Edge, choose Print and save it as a PDF. The new file has no password, though links and form fields may be lost.',
          'If you forgot the password, ask the person or company that sent the file. Banks often explain the password in the email, for example a part of your date of birth.',
        ],
        links: [
          { label: 'Guide: remove a PDF password', href: '/blog/how-to-remove-password-from-pdf' },
          { label: 'Set a new password', href: '/tools/protect-pdf' },
        ],
      },
    ],
    faqs: [
      { question: 'Can I unlock a PDF without the password?', answer: 'Not if it needs a password to open. If it opens normally and only printing, copying or editing is blocked, try it with the password box empty.' },
      { question: 'Is it legal to unlock a PDF?', answer: 'Removing the password from your own documents is normally fine. Only unlock files that you own or have permission to change.' },
      { question: 'Is my password sent to you?', answer: 'No. The file is unlocked in your browser. Neither the password nor the PDF is uploaded.' },
      { question: 'Does unlocking change the document?', answer: 'The pages stay the same. Only the protection is removed.' },
      { question: 'Why does it say the password is wrong?', answer: 'Check capital letters, spaces and the keyboard language. The same message appears when the file uses an encryption type the tool does not support.' },
      { question: 'Does it work on a phone?', answer: 'Yes, in the browser of an iPhone or Android phone. There is no app to install.' },
    ],
    relatedToolSlugs: ['protect-pdf', 'merge-pdf', 'compress-pdf', 'sign-pdf'],
    relatedBlogSlug: 'how-to-remove-password-from-pdf',
  },

  'redact-pdf': {
    introHeading: 'Black out text so it is really gone',
    introParagraph:
      'Remove names, account numbers and other private details from a PDF before you share it. Search for words or draw boxes over them. Each page is then saved as a new picture with the black boxes in it, so there is no hidden text left to copy. The file is redacted in your browser and is never uploaded.',
    howToHeading: 'How to redact a PDF',
    howToSteps: [
      { title: 'Open your PDF', description: 'Choose a file up to 100 MB. The first page appears on the screen.' },
      { title: 'Mark what must go', description: 'Type words or phrases and click "Find matches", or drag a box over any area with the mouse or your finger.' },
      { title: 'Apply and check', description: 'Click "Apply", wait for the check for leftover text, download the file and look at every page.' },
    ],
    useCases: [
      { title: 'Bank statements', description: 'Hide account numbers and other payments when someone needs proof of one transaction.' },
      { title: 'Contracts and court papers', description: 'Take out addresses, names and prices before a document goes to other people.' },
      { title: 'Customer and staff records', description: 'Share an example without giving away who it is about.' },
    ],
    sections: [
      {
        heading: 'Check these before you share',
        paragraphs: [
          'The search finds exact text only. A name that is written another way, split over two lines or part of a picture is not found, so go through each page and draw boxes by hand where needed. In a scan, always use boxes.',
          'The file name can also give something away. Rename the document if it contains a name or number.',
        ],
        links: [
          { label: 'Guide: redact a PDF properly', href: '/blog/how-to-redact-a-pdf-properly' },
          { label: 'Make the result searchable again', href: '/tools/ocr-pdf' },
        ],
      },
    ],
    faqs: [
      { question: 'Can someone remove the black boxes?', answer: 'No. The boxes are part of the page picture and the content under them is not in the new file.' },
      { question: 'Why can I no longer select text?', answer: 'Every page is saved as a picture, which makes sure nothing hidden remains. Run OCR PDF on the redacted file if you need searchable English text.' },
      { question: 'Does the quality change?', answer: 'Pages are saved at 144 DPI. That is easy to read on screen and prints well, though very small text gets a little softer.' },
      { question: 'Is drawing a black shape in another app enough?', answer: 'Often not. Many apps put the shape on top and leave the text under it, where it can still be copied.' },
      { question: 'Is my document uploaded?', answer: 'No. Searching and redacting both happen in your browser.' },
      { question: 'Can I undo a redaction?', answer: 'Before you apply it, yes: remove the box. Afterwards the new file cannot be changed back, so keep your original.' },
    ],
    relatedToolSlugs: ['protect-pdf', 'ocr-pdf', 'edit-pdf-metadata', 'extract-pages'],
    relatedBlogSlug: 'how-to-redact-a-pdf-properly',
  },

  'validate-signature': {
    introHeading: 'What this check can and cannot tell you',
    introParagraph:
      'This free tool looks inside a PDF and tells you whether it contains a digital signature. It is a quick first check when someone sends you a file that is supposed to be signed. It does not confirm who the signer is or whether the file was changed after signing. For that, open the PDF in Adobe Acrobat Reader, which is free, and follow the steps below.',
    howToHeading: 'How to verify a PDF signature',
    howToSteps: [
      {
        title: 'Check for a signature here',
        description: 'Select the PDF. The report shows whether a digital signature was found and whether the file is encrypted.',
      },
      {
        title: 'Open it in Acrobat Reader',
        description: 'If a signature was found, open the same file in Adobe Acrobat Reader and open the Signatures panel.',
      },
      {
        title: 'Read the result',
        description: 'Acrobat Reader shows who signed, whether it trusts the certificate and whether the document changed after signing.',
      },
    ],
    useCases: [
      {
        title: 'Signed contracts',
        description: 'See whether the signed copy you received has a digital signature or only a picture of one.',
      },
      {
        title: 'Invoices and certificates',
        description: 'Check whether an invoice, diploma or official letter carries a digital signature before you verify it in full.',
      },
      {
        title: 'Before you edit a file',
        description: 'Changing a digitally signed PDF can break its signature, so check first and keep the original.',
      },
    ],
    sections: [
      {
        heading: 'The PDF looks signed, but no signature was found',
        paragraphs: [
          'Then the signature is probably a drawn, typed or scanned mark. This is common and can still be valid for everyday agreements, but the file holds no certificate to check.',
          'To confirm a signature like that, ask the signer directly, using contact details you already have. Compare the text with your own copy too.',
        ],
        links: [
          { label: 'Guide: verify a PDF signature', href: '/blog/how-to-verify-a-pdf-signature' },
          { label: 'Compare two PDF versions', href: '/tools/compare-pdf' },
          { label: 'Sign a PDF', href: '/tools/sign-pdf' },
        ],
      },
    ],
    faqs: [
      {
        question: 'Can I verify a PDF signature online for free?',
        answer: 'You can check here, for free, whether a PDF contains a digital signature. To verify the signer and see whether the file was changed, use a program that checks certificates, such as the free Adobe Acrobat Reader.',
      },
      {
        question: 'What is the difference between an electronic and a digital signature?',
        answer: 'An electronic signature is any mark that shows consent, such as a drawn or typed name. A digital signature uses a certificate, so software can check who signed and whether the file changed afterwards.',
      },
      {
        question: 'Does a missing digital signature mean the document is not valid?',
        answer: 'No. Many valid agreements only have a drawn or typed signature. It means there is no certificate in the file to verify.',
      },
      {
        question: 'How do I validate a signature in Adobe Acrobat Reader?',
        answer: 'Open the PDF in Acrobat Reader and open the Signatures panel. It shows the signer, whether the certificate is trusted and whether the document changed after signing. If the certificate is not trusted, ask the signer how you can confirm it.',
      },
      {
        question: 'Can I check a signature on my phone?',
        answer: 'You can run this check in a current phone browser. For the full check of the signer and certificate, a computer with Acrobat Reader is easier.',
      },
      {
        question: 'Is my signed document uploaded?',
        answer: 'No. The file is read in your browser and is not sent to our servers.',
      },
    ],
    relatedToolSlugs: ['sign-pdf', 'compare-pdf', 'protect-pdf', 'nda-generator'],
    relatedBlogSlug: 'how-to-verify-a-pdf-signature',
  },

  // 7. OTHER PDF TOOLS
  'extract-text': {
    introHeading: 'Turn a PDF into plain text',
    introParagraph:
      'This free tool reads the text in a PDF and gives it to you as plain text. The words from each page appear under a page heading, ready to read, copy or save as a .txt file. Fonts, images and layout are left out. The PDF is read in your browser and is not uploaded.',
    howToHeading: 'How to extract text from a PDF',
    howToSteps: [
      {
        title: 'Open your PDF',
        description: 'Click "Select PDF File" or drag the document onto the page.',
      },
      {
        title: 'Extract the text',
        description: 'Click "Extract Text Now". The text of every page appears in a box on the page.',
      },
      {
        title: 'Copy or download it',
        description: 'Select the part you need and copy it, or download everything as a .txt file.',
      },
    ],
    useCases: [
      {
        title: 'Quotes and notes',
        description: 'Copy passages from a report or paper into your notes without odd line breaks from the page layout.',
      },
      {
        title: 'Search and count',
        description: 'Open the .txt file in any text editor to search it, or paste it into a word counter.',
      },
      {
        title: 'Text for other programs',
        description: 'Plain text works in scripts, translation tools and text-to-speech apps that cannot open a PDF.',
      },
    ],
    sections: [
      {
        heading: 'What the text file looks like',
        paragraphs: [
          'Each page starts with a line such as "=== Page 1 ===". The words on that page follow as one block of running text, so paragraphs and table columns are not kept. That suits searching, quoting and counting.',
          'If you want to keep editing the document, convert it to Word instead. If the numbers in a table matter, convert it to Excel.',
          'When a page shows "No selectable text detected", it is a scan or a picture. Run OCR on the file first to turn the picture into real text.',
        ],
        links: [
          { label: 'OCR a scanned PDF', href: '/tools/ocr-pdf' },
          { label: 'Convert PDF to Word', href: '/tools/pdf-to-word' },
          { label: 'Convert PDF to Excel', href: '/tools/pdf-to-excel' },
          { label: 'Count the words', href: '/text-toolkit' },
        ],
      },
    ],
    faqs: [
      {
        question: 'How do I extract text from a PDF for free?',
        answer: 'Open the PDF on this page and click "Extract Text Now". Copy the text from the box or download the .txt file. It is free and needs no account.',
      },
      {
        question: 'Why does it say no selectable text was detected?',
        answer: 'That page is an image, such as a scan or a photo, so there is no text to read. Use OCR PDF to recognize the words first.',
      },
      {
        question: 'Does it keep the formatting?',
        answer: 'No. You get plain text without fonts, images, paragraphs or table columns. Use PDF to Word if you need a document you can edit.',
      },
      {
        question: 'Can I extract text from one page only?',
        answer: 'The tool reads the whole file, but every page has its own heading, so you can copy just the page you need.',
      },
      {
        question: 'Does it work with other languages?',
        answer: 'It works with any language if the PDF stores its letters properly. Some PDFs use fonts without that information, and their text can come out wrong.',
      },
      {
        question: 'Is my PDF uploaded to a server?',
        answer: 'No. The work is done in your browser on your own device. Your document is not sent to our servers.',
      },
      {
        question: 'Can I extract text from a password-protected PDF?',
        answer: 'Remove the password first with Unlock PDF (you need to know it), then extract the text from the unlocked copy.',
      },
    ],
    relatedToolSlugs: ['ocr-pdf', 'pdf-to-word', 'pdf-to-excel', 'extract-images'],
    relatedBlogSlug: 'how-to-make-scanned-pdf-searchable',
  },

  'extract-images': {
    introParagraph:
      'Extract all embedded raster images, illustrations, photographs, and charts from inside your PDF files at their original native resolution and download them packaged in a neat ZIP archive.',
    howToSteps: [
      {
        title: 'Upload Source PDF',
        description: 'Choose the file containing illustrations, figures, or photos you want to extract.',
      },
      {
        title: 'Scan Embedded Graphic Streams',
        description: 'The tool extracts raw bitmap streams without quality re-compression.',
      },
      {
        title: 'Download Image ZIP Archive',
        description: 'Download a clean ZIP file containing all extracted PNG/JPG graphics organized by page.',
      },
    ],
    useCases: [
      {
        title: 'Extracting Product Photos from Catalogs',
        description: 'Pull supplier product photos from PDF brochures to use on your e-commerce storefront.',
      },
      {
        title: 'Salvaging Lost Artwork from Client Proofs',
        description: 'Recover original high-resolution graphic assets when raw source design files have been misplaced.',
      },
      {
        title: 'Extracting Charts from Research Reports',
        description: 'Extract statistical charts and graphs from whitepapers to insert into your presentation slides.',
      },
    ],
    faqs: [
      {
        question: 'Are extracted images compressed or downsampled?',
        answer: 'No. Images are extracted at their exact native resolution as originally embedded in the PDF.',
      },
      {
        question: 'What file format will the images be saved in?',
        answer: 'Images are saved in their native formats (PNG or JPG) based on how they were encoded in the document.',
      },
      {
        question: 'Can I extract images from large multi-page reports?',
        answer: 'Yes. The extraction engine handles documents with dozens of images and packages them into a single ZIP.',
      },
    ],
    relatedToolSlugs: ['pdf-to-jpg', 'pdf-to-png', 'extract-text', 'compress-pdf'],
    relatedBlogSlug: 'why-client-side-pdf-tools-are-safer',
  },

  'compare-pdf': {
    introParagraph:
      'Check what changed between two versions of a document. The tool reads the text of both PDFs page by page and lists exactly which lines were added or removed, with a downloadable report of every change.',
    howToSteps: [
      {
        title: 'Add the first version',
        description: 'Choose the original or earlier PDF.',
      },
      {
        title: 'Add the second version',
        description: 'Choose the revised PDF.',
      },
      {
        title: 'Review the changes',
        description: 'See which pages changed and which lines were added or removed, then download the full report.',
      },
    ],
    useCases: [
      {
        title: 'Contract revisions',
        description: 'Confirm the other side did not quietly change a clause before you sign.',
      },
      {
        title: 'Report updates',
        description: 'See what changed between draft and final versions.',
      },
      {
        title: 'Proofreading',
        description: 'Check a typeset proof against the approved version.',
      },
    ],
    faqs: [
      {
        question: 'Does it compare images and layout?',
        answer: 'No. It compares the text. A change only in a picture or in spacing will not be listed.',
      },
      {
        question: 'What if pages were added?',
        answer: 'Pages that exist in only one file are listed separately.',
      },
      {
        question: 'Are my files uploaded?',
        answer: 'No. Both files stay in your browser.',
      },
    ],
    relatedToolSlugs: ['extract-text', 'validate-signature', 'sign-pdf', 'merge-pdf'],
    relatedBlogSlug: 'electronic-signature-legality-guide',
  },

  'fill-pdf-form': {
    introHeading: 'Fill in a PDF form without printing it',
    introParagraph:
      'Open a fillable PDF form, type your answers, tick boxes, choose from lists and save the completed form. The tool finds the fields in the file and shows them as a simple list, which is easy to use on a phone. What you type stays in your browser and is never uploaded.',
    howToHeading: 'How to fill out a PDF form',
    howToSteps: [
      { title: 'Open the form', description: 'Click "Select PDF File". The tool lists every field it finds, with the name the author of the form gave it.' },
      { title: 'Type your answers', description: 'Fill in the text, tick the boxes and pick from the lists. Keep the form open in another tab to see where each field belongs.' },
      { title: 'Save and check', description: 'Click "Save & Export Form", download it and look at each page before you send it.' },
    ],
    useCases: [
      { title: 'Applications', description: 'Complete a school, visa or job form so that it is easy to read.' },
      { title: 'New job paperwork', description: 'Fill in tax and bank details without sending them through an online service.' },
      { title: 'Patient and insurance forms', description: 'Prepare the form at home and bring it or email it.' },
    ],
    sections: [
      {
        heading: 'If no fields are found',
        paragraphs: [
          'Many forms are just a printed page saved as a PDF and have no fields to fill. Write on them with Add Text to PDF, or use Sign PDF for a signature, initials and a date.',
          'Some official forms are made only for Adobe Acrobat Reader and may show a "please wait" page here. Fill those in with Acrobat Reader, which is free.',
        ],
        links: [
          { label: 'Write on a PDF', href: '/tools/add-text-pdf' },
          { label: 'Sign the form', href: '/tools/sign-pdf' },
          { label: 'Lock the answers', href: '/tools/flatten-pdf' },
        ],
      },
    ],
    faqs: [
      { question: 'Which fields can I fill in?', answer: 'Text boxes, tick boxes, drop-down lists and single-choice buttons. Signature fields are left as they are.' },
      { question: 'Can I sign the form too?', answer: 'Yes. Save the filled form, then open it in Sign PDF and add your signature.' },
      { question: 'Can the other person change my answers?', answer: 'Yes, the saved form can still be filled in. Use Flatten PDF to turn your answers into fixed text.' },
      { question: 'Why do the field names look strange?', answer: 'They come from the person who made the form, and some use codes such as "Text12". Open the form beside this page to match them.' },
      { question: 'Can I type in any language?', answer: 'Text in Latin letters works. Arabic, Hindi, Chinese, Russian and other scripts cannot be saved here.' },
      { question: 'Is my personal data uploaded?', answer: 'No. The form is filled in and saved on your own device.' },
    ],
    relatedToolSlugs: ['sign-pdf', 'add-text-pdf', 'flatten-pdf', 'protect-pdf'],
    relatedBlogSlug: 'how-to-sign-pdf-on-phone',
  },

  'ocr-pdf': {
    introHeading: 'Make a scanned PDF searchable',
    introParagraph:
      'A scan is a picture of a page, so you cannot search it or copy from it. OCR (text recognition) reads the letters and adds them behind the picture. The page looks the same, but you can now search, select and copy the text. This tool reads English and works on scanned PDFs and on JPG, PNG and WebP images. It runs in your browser and your file is never uploaded.',
    howToHeading: 'How to OCR a PDF',
    howToSteps: [
      { title: 'Choose a scan or photo', description: 'Pick a PDF of up to 200 pages and 100 MB, or an image of up to 50 MB.' },
      { title: 'Run OCR', description: 'Click "Run OCR". The first time, your browser loads about 7 MB. Keep the tab open while it reads the pages.' },
      { title: 'Save the result', description: 'Download the searchable PDF or a text file, or copy the text straight away.' },
    ],
    useCases: [
      { title: 'Finding things in old papers', description: 'Scan letters, contracts and receipts once, then find them later by searching for a word.' },
      { title: 'Copying from a printed page', description: 'Get a paragraph from a book or handout into your notes without typing it.' },
      { title: 'Preparing for Word or Excel', description: 'Give a scan real text first, then convert it with PDF to Word or PDF to Excel.' },
    ],
    sections: [
      {
        heading: 'Get better results',
        paragraphs: [
          'Scan at 300 DPI and lay the paper straight. Dark shadows, folds and tilted pages cause most mistakes. If a page is sideways, rotate it before you run OCR.',
          'Always compare names, dates and amounts with the scan. OCR can mix up characters that look alike, such as 0 and O, or 1 and l. Handwriting usually does not work.',
        ],
        links: [
          { label: 'Rotate sideways pages', href: '/tools/rotate-pdf' },
          { label: 'Convert the text to Word', href: '/tools/pdf-to-word' },
          { label: 'Guide: make a scan searchable', href: '/blog/how-to-make-scanned-pdf-searchable' },
        ],
      },
    ],
    faqs: [
      { question: 'Which languages can it read?', answer: 'English. Other languages in Latin letters are read partly, with mistakes in accented letters. Arabic, Hindi, Chinese and other scripts are not supported.' },
      { question: 'Does it change how my PDF looks?', answer: 'No. The pages keep their look. The recognised text is added as an invisible layer.' },
      { question: 'What if some pages already have text?', answer: 'Those pages are left as they are, and only the scanned pages are read.' },
      { question: 'How long does it take?', answer: 'It depends on your device and the number of pages. Computers are faster than phones. For a long document, extract the pages you need first.' },
      { question: 'Is my scan uploaded?', answer: 'No. The text is recognised on your own device.' },
      { question: 'Can I use a photo from my phone?', answer: 'Yes. Choose a JPG, PNG or WebP photo and you get a searchable PDF and a text file.' },
    ],
    relatedToolSlugs: ['extract-text', 'pdf-to-word', 'pdf-to-excel', 'rotate-pdf'],
    relatedBlogSlug: 'how-to-make-scanned-pdf-searchable',
  },

  'sign-pdf': {
    introHeading: 'Sign a document online without printing it',
    introParagraph:
      'Use this free tool to sign a PDF document online. Open the file, draw, type or upload your signature, and drag it onto the signature line. You can add as many signatures, dates, initials and text boxes as the document needs. Signing happens in your browser, so the PDF itself is never uploaded. There is no watermark and you do not need an account.',
    howToHeading: 'How to sign a PDF online for free',
    howToSteps: [
      {
        title: 'Open your PDF',
        description: 'Click "Select PDF Document" or drag the file onto the page. Files up to 50 MB work.',
      },
      {
        title: 'Add your signature',
        description: 'Draw it with a mouse or finger, type your name, or upload a PNG or JPG picture of it. Then drag it into place.',
      },
      {
        title: 'Finish and download',
        description: 'Add a date, initials or text if needed, click "Sign & Finalize PDF" and download the signed copy.',
      },
    ],
    useCases: [
      {
        title: 'Contracts and offers',
        description: 'Sign a job offer, freelance contract or purchase order and send it back the same day.',
      },
      {
        title: 'Leases and consent forms',
        description: 'Sign rental papers, school forms and waivers on a phone or computer, with no printer or scanner.',
      },
      {
        title: 'Several signatures in one file',
        description: 'Initial each page, sign the last one and add the date, all before you download.',
      },
    ],
    sections: [
      {
        heading: 'Send a PDF for signature for free',
        paragraphs: [
          'To get a signature from someone else, sign your part here, download the PDF and email it to them. They can open it on this page, add their signature and send it back. Neither of you needs an account.',
          'We do not send the document for you, track who has signed or send reminders. If you need that, or a detailed record of each signing step, use a dedicated e-signature service.',
        ],
        links: [
          { label: 'Guide: send a PDF for signature', href: '/blog/how-to-send-a-pdf-for-signature-free' },
          { label: 'Create and sign an NDA', href: '/nda-esign' },
          { label: 'Fill in a PDF form first', href: '/tools/fill-pdf-form' },
        ],
      },
      {
        heading: 'Electronic signature or digital signature?',
        paragraphs: [
          'This tool adds an electronic signature: a visible mark that shows you agree. That is enough for many everyday agreements.',
          'A digital signature is different. It uses a certificate to prove who signed and to show whether the file changed later. This tool does not add one. If you add a visible signature to a PDF that already has a digital signature, the existing one may no longer be valid.',
        ],
        links: [
          { label: 'Check a PDF for a digital signature', href: '/tools/validate-signature' },
          { label: 'Guide: verify a PDF signature', href: '/blog/how-to-verify-a-pdf-signature' },
        ],
      },
    ],
    faqs: [
      {
        question: 'How can I sign a PDF for free?',
        answer: 'Open the PDF on this page, add your signature, drag it into place and click "Sign & Finalize PDF". Then download the signed copy. It is free, with no account and no watermark.',
      },
      {
        question: 'Is my document uploaded?',
        answer: 'No. The PDF is opened and signed in your browser. If you are signed in to an account, we save a history entry with the file name, size, page count and date, but not the document or your signature.',
      },
      {
        question: 'Is a signature made here legally valid?',
        answer: 'In many countries, including the US, the UK and EU members, electronic signatures are generally accepted for ordinary agreements. Some documents, such as wills or property deeds, often need a handwritten or witnessed signature. Rules differ by country, so check if you are unsure.',
      },
      {
        question: 'Can two people sign the same PDF?',
        answer: 'Yes. The first person signs and downloads the PDF, then sends it to the second person, who opens it here and adds their own signature.',
      },
      {
        question: 'Can I sign a PDF on my phone?',
        answer: 'Yes. Open this page in your phone browser, choose the PDF and draw your signature with a finger. There is no app to install.',
      },
      {
        question: 'Can I sign a Word document?',
        answer: 'Convert it with our Word to PDF tool first, then sign the PDF.',
      },
      {
        question: 'Why will my PDF not open?',
        answer: 'It may have a password. Remove it with Unlock PDF (you need to know the password), then sign the unlocked copy.',
      },
    ],
    relatedToolSlugs: ['nda-esign', 'nda-generator', 'fill-pdf-form', 'validate-signature'],
    relatedBlogSlug: 'how-to-send-a-pdf-for-signature-free',
  },

  // PHASE 1 NEW PDF TOOLS
  'edit-pdf-metadata': {
    introParagraph:
      'PDFKitFree PDF Metadata Editor lets you view, update, or completely strip hidden PDF document properties—including Title, Author, Subject, Keywords, Creator, Producer, and timestamps—entirely inside your browser.',
    howToSteps: [
      { title: 'Upload Your PDF', description: 'Select or drop a PDF file to load its existing Info dictionary properties locally.' },
      { title: 'Edit or Strip Fields', description: 'Update Title, Author, Subject, Keywords, or dates—or click "Strip all metadata" to clear every field.' },
      { title: 'Save & Download', description: 'Click "Save Updated PDF" to generate and download your cleaned document.' },
    ],
    useCases: [
      { title: 'Sanitizing Shared Documents', description: 'Remove internal author names, software versions, and creation timestamps before publishing reports.' },
      { title: 'SEO & Archive Organization', description: 'Set accurate Titles, Authors, and Keywords on downloadable whitepapers and manuals.' },
      { title: 'Compliance Hygiene', description: 'Verify and clear hidden document properties without uploading confidential files to third-party servers.' },
    ],
    faqs: [
      { question: 'Does "Strip all metadata" remove dates too?', answer: 'Yes. It clears Title, Author, Subject, Keywords, Creator, Producer, CreationDate, and ModDate from the PDF Info dictionary.' },
      { question: 'Are my files uploaded to a server?', answer: 'No. All metadata inspection and editing runs locally in your browser using pdf-lib.' },
      { question: 'Does editing metadata alter page content?', answer: 'No. Page text, vector graphics, and layout remain untouched.' },
    ],
    relatedToolSlugs: ['inspect-pdf', 'protect-pdf', 'redact-pdf', 'flatten-pdf'],
    relatedBlogSlug: 'how-to-redact-a-pdf-properly',
  },

  'inspect-pdf': {
    introParagraph:
      'PDFKitFree PDF Inspector analyzes the internal structure of any PDF locally in your browser—reporting PDF header version, page dimensions in points/millimeters/inches, rotation, embedded fonts, form fields, attachments, and outlines.',
    howToSteps: [
      { title: 'Select a PDF File', description: 'Drop or upload a PDF document to inspect its structure in memory.' },
      { title: 'Review Structure Report', description: 'Check PDF version, indirect object count, embedded fonts, and per-page dimensions and rotation.' },
      { title: 'Export JSON Report', description: 'Download the full structural inspection as a structured JSON file if needed.' },
    ],
    useCases: [
      { title: 'Print & Prepress Checks', description: 'Verify exact page dimensions in mm/inches and check whether pages are portrait, landscape, or rotated.' },
      { title: 'Font & Form Auditing', description: 'Confirm which fonts are referenced and whether interactive AcroForm fields or attachments exist.' },
      { title: 'Technical Debugging', description: 'Inspect PDF object counts and metadata dictionaries without installing desktop software.' },
    ],
    faqs: [
      { question: 'Can I export the inspection results?', answer: 'Yes. Click "Download JSON Report" to save the complete page and document structure summary.' },
      { question: 'Does PDF Inspector work on encrypted PDFs?', answer: 'It detects and reports encryption status; unlock password-protected PDFs first for full content inspection.' },
      { question: 'Is any file data sent externally?', answer: 'No. Inspection happens 100% locally in your browser.' },
    ],
    relatedToolSlugs: ['edit-pdf-metadata', 'validate-signature', 'extract-pdf-attachments', 'compare-pdf'],
    relatedBlogSlug: 'why-client-side-pdf-tools-are-safer',
  },

  'grayscale-pdf': {
    introParagraph:
      'PDFKitFree Grayscale PDF converts full-color PDF pages into crisp black-and-white monochrome pages locally in your browser using Rec. 709 luminance while preserving original page dimensions.',
    howToSteps: [
      { title: 'Upload Color PDF', description: 'Drop or select the PDF document you want to convert to grayscale.' },
      { title: 'Choose Render Quality', description: 'Pick Compact (108 DPI), Standard (144 DPI), or High (216 DPI) output quality.' },
      { title: 'Convert & Download', description: 'Click "Convert to Grayscale" and download your monochrome PDF.' },
    ],
    useCases: [
      { title: 'Saving Color Printer Ink', description: 'Prepare color slide decks and reports for black-and-white laser printing.' },
      { title: 'Archival & Scanning Consistency', description: 'Standardize mixed color and monochrome pages into uniform grayscale.' },
      { title: 'Reducing Color Complexity', description: 'Flatten colorful graphics into clean grayscale pages for faxing or submission.' },
    ],
    faqs: [
      { question: 'Does Grayscale PDF preserve selectable vector text?', answer: 'Pages are rasterized to grayscale images and re-assembled at original page dimensions, so text becomes part of the grayscale image.' },
      { question: 'Which DPI setting should I choose?', answer: 'Standard (144 DPI) balances clarity and file size; choose High (216 DPI) for fine text or diagrams.' },
      { question: 'Are my documents uploaded?', answer: 'No. Rendering and grayscale conversion happen entirely on your device.' },
    ],
    relatedToolSlugs: ['compress-pdf', 'resize-pdf-pages', 'ocr-pdf', 'flatten-pdf'],
    relatedBlogSlug: 'why-client-side-pdf-tools-are-safer',
  },

  'resize-pdf-pages': {
    introParagraph:
      'PDFKitFree Resize PDF Pages standardizes PDF page dimensions to A4, US Letter, US Legal, A3, A5, or custom millimeter, inch, or point sizes while keeping vector content sharp.',
    howToSteps: [
      { title: 'Upload Your PDF', description: 'Select a PDF document with single or mixed page sizes.' },
      { title: 'Choose Size & Scaling', description: 'Pick a preset (A4, Letter, Legal, A3, A5) or custom dimensions, orientation, and Fit or Stretch mode.' },
      { title: 'Resize & Download', description: 'Click "Resize PDF Pages" and save your standardized PDF.' },
    ],
    useCases: [
      { title: 'Standardizing Mixed Scans', description: 'Normalize documents combining US Letter, A4, and receipt-sized pages into uniform A4 or Letter.' },
      { title: 'Print Preparation', description: 'Scale oversized drawings or slides cleanly onto A4 or Letter sheets without clipping.' },
      { title: 'Custom Form Factors', description: 'Set exact custom dimensions in mm, inches, or points for specialized printing.' },
    ],
    faqs: [
      { question: 'What is the difference between Fit and Stretch?', answer: 'Fit scales pages proportionally and centers them on the target sheet; Stretch fills the exact target width and height.' },
      { question: 'Does resizing keep rotated pages upright?', answer: 'Yes. Source page rotation (0°, 90°, 180°, 270°) is honored during scaling.' },
      { question: 'Is vector text preserved?', answer: 'Yes. Pages are embedded as PDF XObjects rather than rasterized.' },
    ],
    relatedToolSlugs: ['crop-pdf', 'pdf-booklet', 'rotate-pdf', 'organize-pdf'],
    relatedBlogSlug: 'why-client-side-pdf-tools-are-safer',
  },

  'remove-blank-pages': {
    introParagraph:
      'PDFKitFree Remove Blank PDF Pages automatically scans every page for empty text and non-white ink coverage, lets you review and toggle detected blank pages, and removes them cleanly in your browser.',
    howToSteps: [
      { title: 'Scan Your PDF', description: 'Upload a PDF to analyze text content and ink coverage on every page.' },
      { title: 'Adjust Sensitivity & Review', description: 'Switch between Strict, Balanced, or Aggressive thresholds and click any page badge to override selection.' },
      { title: 'Remove & Download', description: 'Click "Remove Blank Page(s)" and download the cleaned PDF.' },
    ],
    useCases: [
      { title: 'Cleaning Duplex Scans', description: 'Automatically strip blank reverse sides produced by double-sided office scanners.' },
      { title: 'Tidying Exported Reports', description: 'Remove accidental trailing or separator blank pages before sharing.' },
      { title: 'Batch Scan Cleanup', description: 'Inspect ink percentage per page so faint-mark pages are not deleted by mistake.' },
    ],
    faqs: [
      { question: 'How does blank detection work?', answer: 'Each page is checked for selectable text and rendered at low resolution to measure non-white pixel percentage.' },
      { question: 'Can I keep a page that was flagged as blank?', answer: 'Yes. Click any page badge in the scan summary to toggle Keep vs. Remove before exporting.' },
      { question: 'Does this re-compress the remaining pages?', answer: 'No. Remaining pages are copied directly with pdf-lib without quality loss.' },
    ],
    relatedToolSlugs: ['remove-pages', 'extract-pages', 'organize-pdf', 'ocr-pdf'],
    relatedBlogSlug: 'why-client-side-pdf-tools-are-safer',
  },

  'bates-numbering-pdf': {
    introParagraph:
      'PDFKitFree Bates Numbering PDF stamps sequential legal and discovery identifiers (such as CONF-000001) across every page of your PDF with customizable prefix, suffix, padding, position, font size, and color.',
    howToSteps: [
      { title: 'Upload Legal or Case PDF', description: 'Select the PDF document you want to Bates-stamp.' },
      { title: 'Configure Bates Format', description: 'Set Prefix, Start Number, Zero-Pad Digits, optional Suffix, Position, font size, and color.' },
      { title: 'Apply & Download', description: 'Verify the live first-page preview, click "Apply Bates Numbering", and download.' },
    ],
    useCases: [
      { title: 'Legal Discovery & Exhibits', description: 'Apply consistent case prefixes and 6-digit sequential numbering to court exhibits.' },
      { title: 'Compliance & Audit Trails', description: 'Number multi-page regulatory filings and vendor packets for unambiguous page references.' },
      { title: 'Confidential Document Tracking', description: 'Stamp recipient or matter codes directly onto every page locally.' },
    ],
    faqs: [
      { question: 'Can I start numbering from a number other than 1?', answer: 'Yes. Set any non-negative Start Number to continue numbering across multi-document productions.' },
      { question: 'Where can Bates numbers be placed?', answer: 'Choose Top or Bottom with Left, Center, or Right alignment.' },
      { question: 'Are legal documents kept private?', answer: 'Yes. Stamping runs 100% locally in your browser with zero uploads.' },
    ],
    relatedToolSlugs: ['add-page-numbers', 'add-watermark', 'redact-pdf', 'protect-pdf'],
    relatedBlogSlug: 'why-client-side-pdf-tools-are-safer',
  },

  'pdf-booklet': {
    introParagraph:
      'PDFKitFree PDF Booklet Maker imposes PDF pages 2-up in saddle-stitch order onto landscape sheets (US Letter, A4, or A3) so you can print double-sided and fold them into a booklet.',
    howToSteps: [
      { title: 'Upload Source PDF', description: 'Select the PDF you want to arrange into a printable booklet.' },
      { title: 'Choose Print Sheet Size', description: 'Pick US Letter Landscape, A4 Landscape, or A3 Landscape.' },
      { title: 'Create & Print Booklet', description: 'Click "Create Booklet PDF", download, and print double-sided (flip on short edge).' },
    ],
    useCases: [
      { title: 'Event Programs & Zines', description: 'Turn multi-page PDFs into folded half-letter or A5 booklets on standard office printers.' },
      { title: 'Training Handouts & Manuals', description: 'Impose guides into compact saddle-stitch booklets with automatic blank-page padding.' },
      { title: 'Church & Community Newsletters', description: 'Prepare print-ready 2-up sheets without desktop publishing software.' },
    ],
    faqs: [
      { question: 'What happens if my PDF page count is not a multiple of 4?', answer: 'Booklet Maker automatically pads the imposition to the next multiple of 4 with blank half-sheets.' },
      { question: 'Which duplex printer setting should I use?', answer: 'Print double-sided with "Flip on Short Edge" so back-side pages align right-side up.' },
      { question: 'Are rotated pages supported?', answer: 'Yes. Source page rotation is respected when placing pages into each half-sheet.' },
    ],
    relatedToolSlugs: ['resize-pdf-pages', 'organize-pdf', 'add-page-numbers', 'merge-pdf'],
    relatedBlogSlug: 'why-client-side-pdf-tools-are-safer',
  },

  'extract-pdf-attachments': {
    introParagraph:
      'PDFKitFree PDF Attachment Extractor inspects PDF portfolios, `/EmbeddedFiles` name trees, and `/FileAttachment` page annotations locally in your browser so you can save individual files or download all attachments as a ZIP.',
    howToSteps: [
      { title: 'Upload PDF Document', description: 'Drop or select a PDF that contains embedded files or attachment annotations.' },
      { title: 'Review Extracted Files', description: 'View each attachment filename, size, and description found in the PDF.' },
      { title: 'Download Files or ZIP', description: 'Download attachments individually or click "Download All as ZIP" when multiple files exist.' },
    ],
    useCases: [
      { title: 'Extracting PDF Portfolio Files', description: 'Pull spreadsheets, XML invoices (e.g., ZUGFeRD/Factur-X), or source files out of container PDFs.' },
      { title: 'Reviewing Annotated Attachments', description: 'Recover files pinned to specific pages via PDF FileAttachment annotations.' },
      { title: 'Safe Local Inspection', description: 'Sanitizes extracted filenames against path traversal without uploading attachments.' },
    ],
    faqs: [
      { question: 'Which types of PDF attachments are supported?', answer: 'Both document-level EmbeddedFiles name trees and page-level FileAttachment annotations are extracted.' },
      { question: 'Can I download all attachments at once?', answer: 'Yes. When 2 or more attachments are found, a "Download All as ZIP" button is generated.' },
      { question: 'Are extracted filenames sanitized?', answer: 'Yes. Directory traversal segments and unsafe characters are stripped automatically.' },
    ],
    relatedToolSlugs: ['inspect-pdf', 'extract-images', 'extract-text', 'edit-pdf-metadata'],
    relatedBlogSlug: 'why-client-side-pdf-tools-are-safer',
  },

  // PHASE 2 IMAGE & VIDEO TOOLS
  'jpg-to-webp': {
    introParagraph:
      'PDFKitFree JPG to WebP Converter transforms JPG and JPEG photos into lightweight WebP images directly in your browser with adjustable output quality and instant size comparison.',
    howToSteps: [
      { title: 'Upload JPG Image', description: 'Drop or select a .jpg or .jpeg photo (up to 50 MB).' },
      { title: 'Adjust WebP Quality', description: 'Use the quality slider (10%–100%, default 85%) to balance file size and detail.' },
      { title: 'Convert & Download', description: 'Click "Convert to WebP" and download your smaller .webp file.' },
    ],
    useCases: [
      { title: 'Faster Website Images', description: 'Convert hero banners and product photos from JPEG to WebP to improve page load speed.' },
      { title: 'Email & CMS Uploads', description: 'Shrink large camera JPEGs before uploading to blogs or content platforms.' },
      { title: 'Private Photo Conversion', description: 'Process personal or client photos locally without sending them to remote servers.' },
    ],
    faqs: [
      { question: 'Does converting JPG to WebP reduce file size?', answer: 'Yes. WebP typically produces 25%–50% smaller files than JPEG at comparable visual quality.' },
      { question: 'What happens if my browser does not support WebP encoding?', answer: 'The tool checks the encoded Blob MIME type and alerts you clearly instead of saving a mislabeled file.' },
      { question: 'Are my photos uploaded?', answer: 'No. Decoding and WebP encoding run locally via HTML5 Canvas.' },
    ],
    relatedToolSlugs: ['png-to-webp', 'image-converter', 'image-to-pdf', 'jpg-to-pdf'],
    relatedBlogSlug: 'how-to-compress-an-image-to-50kb',
  },

  'png-to-webp': {
    introParagraph:
      'PDFKitFree PNG to WebP Converter converts PNG screenshots, logos, and graphics into compact WebP files locally in your browser while preserving full alpha transparency.',
    howToSteps: [
      { title: 'Upload PNG Image', description: 'Drop or select a .png file (up to 50 MB) from your device.' },
      { title: 'Set Output Quality', description: 'Choose your desired WebP quality level from 10% to 100%.' },
      { title: 'Convert & Download', description: 'Click "Convert to WebP" and download your transparent .webp image.' },
    ],
    useCases: [
      { title: 'Web Logos & UI Assets', description: 'Convert transparent PNG icons and illustrations to WebP without losing transparent backgrounds.' },
      { title: 'Smaller Screenshots', description: 'Compress large desktop or mobile PNG screenshots into lightweight WebP files.' },
      { title: 'Client-Side Design Workflow', description: 'Convert unreleased brand assets privately in your browser.' },
    ],
    faqs: [
      { question: 'Does PNG to WebP keep transparent backgrounds?', answer: 'Yes. Unlike JPG, WebP supports full alpha transparency and preserves transparent PNG regions.' },
      { question: 'Is there any watermark or sign-up?', answer: 'No. Conversion is free, instant, and watermark-free.' },
      { question: 'Are PNGs sent to any server?', answer: 'No. Everything runs in your browser memory.' },
    ],
    relatedToolSlugs: ['jpg-to-webp', 'image-converter', 'image-to-pdf', 'png-to-pdf'],
  },

  'image-converter': {
    introParagraph:
      'PDFKitFree Image Format Converter detects your uploaded image format (JPG, PNG, WebP, GIF, BMP, AVIF, or HEIC) and converts it cleanly to JPG, PNG, or WebP in your browser.',
    howToSteps: [
      { title: 'Upload Any Supported Image', description: 'Drop a JPG, PNG, WebP, GIF, BMP, AVIF, or HEIC/HEIF file.' },
      { title: 'Select Output Format', description: 'Pick an available target format (JPG, PNG, or WebP) and adjust quality when applicable.' },
      { title: 'Convert & Download', description: 'Click Convert and download your newly encoded image.' },
    ],
    useCases: [
      { title: 'Cross-Platform Compatibility', description: 'Turn WebP, AVIF, or iPhone HEIC images into universal JPG or PNG files.' },
      { title: 'Web Optimization', description: 'Convert legacy BMP, PNG, or JPG assets into modern WebP.' },
      { title: 'Transparency-Safe Exports', description: 'Keep alpha transparency with PNG/WebP, or flatten cleanly onto white when exporting JPG.' },
    ],
    faqs: [
      { question: 'What happens to transparency when converting to JPG?', answer: 'JPG does not support alpha transparency, so transparent areas are filled with a clean white background.' },
      { question: 'Which input formats are supported?', answer: 'JPG, PNG, WebP, GIF, BMP, AVIF, and HEIC/HEIF (decoded locally in your browser).' },
      { question: 'Are images uploaded?', answer: 'No. All decoding and re-encoding stays on your device.' },
    ],
    relatedToolSlugs: ['jpg-to-webp', 'png-to-webp', 'image-to-pdf', 'jpg-to-pdf'],
    relatedBlogSlug: 'how-to-compress-an-image-to-50kb',
  },

  'image-to-pdf': {
    introHeading: 'Put photos of any format into one PDF',
    introParagraph:
      'Join JPG, PNG, HEIC, WebP, GIF, BMP and AVIF images in a single PDF, one image per page. You can mix formats, so iPhone photos and screenshots fit in the same file. Put the pages in order, choose A4, US Letter, US Legal or a page that matches the image, and set the margin. Your images stay on your device.',
    howToHeading: 'How to convert images to PDF',
    howToSteps: [
      { title: 'Add your images', description: 'Click the box and choose images from your phone or computer, or drag them in.' },
      { title: 'Set order and layout', description: 'Move images with the up and down arrows, then choose the page size, orientation and margin.' },
      { title: 'Create and download', description: 'Click "Create PDF", then "Download PDF".' },
    ],
    useCases: [
      { title: 'iPhone photos of documents', description: 'Turn HEIC photos straight into a PDF without converting them to JPG first.' },
      { title: 'Receipts and handwritten notes', description: 'Collect loose papers in one file that is easy to send and print.' },
      { title: 'Mixed images', description: 'Put photos, screenshots and drawings together in one document.' },
    ],
    sections: [
      {
        heading: 'A clean scan without a scanner',
        paragraphs: [
          'Photograph the paper from straight above, in daylight, and crop the photo to the edges of the page. This tool does not straighten photos or remove shadows, so a good photo makes the difference.',
          'If you need to search the text later, run OCR on the finished PDF. If the file is too big for a form, compress it.',
        ],
        links: [
          { label: 'Guide: photos to PDF on any phone', href: '/blog/how-to-convert-jpg-to-pdf' },
          { label: 'Make the PDF searchable', href: '/tools/ocr-pdf' },
          { label: 'Compress the PDF', href: '/tools/compress-pdf' },
        ],
      },
    ],
    faqs: [
      { question: 'Which image formats can I use?', answer: 'JPG, PNG, HEIC, WebP, GIF, BMP and AVIF. From an animated GIF, only one still picture is used.' },
      { question: 'Do the images lose quality?', answer: 'PNG files and most JPG files go into the PDF unchanged. Other formats are saved as high-quality JPG first, a change you will hardly see.' },
      { question: 'What does the Auto page size do?', answer: 'Each page takes the size of its image, plus the margin you chose. Use A4 or US Letter if you plan to print.' },
      { question: 'Can I change the order of the pages?', answer: 'Yes. Use the up and down arrows next to each image before you create the PDF.' },
      { question: 'Can I put several images on one page?', answer: 'No. Each image gets its own page.' },
      { question: 'Are my photos uploaded?', answer: 'No. The PDF is made in your browser, on your own device.' },
    ],
    relatedToolSlugs: ['jpg-to-pdf', 'png-to-pdf', 'ocr-pdf', 'compress-pdf'],
    relatedBlogSlug: 'how-to-convert-jpg-to-pdf',
  },

  'video-trimmer': {
    introParagraph:
      'PDFKitFree Video Trimmer lets you cut a clip from MP4, WebM, or MOV videos by selecting exact start and end timestamps directly in your browser using Canvas and MediaRecorder.',
    howToSteps: [
      { title: 'Upload Video', description: 'Select or drop a browser-playable video file (MP4, WebM, or MOV, up to 500 MB).' },
      { title: 'Set Start & End Times', description: 'Preview the video and enter start and end timestamps (up to 120 seconds per clip).' },
      { title: 'Trim & Download', description: 'Click "Trim & Export Video" and download the exported clip.' },
    ],
    useCases: [
      { title: 'Shortening Screen Recordings', description: 'Cut dead air from the start or end of product demos and bug reports.' },
      { title: 'Sharing Highlights', description: 'Extract a focused clip for messaging or social sharing without desktop video editors.' },
      { title: 'Private Video Editing', description: 'Trim internal or personal recordings locally with zero server upload.' },
    ],
    faqs: [
      { question: 'What format does Video Trimmer export?', answer: 'It exports in your browser-native MediaRecorder format (WebM or MP4 depending on browser support).' },
      { question: 'Why is trimming capped at 120 seconds?', answer: 'MediaRecorder encodes at real-time playback speed in memory, so capping clips keeps browser memory and wait times predictable.' },
      { question: 'What if my video codec is unsupported?', answer: 'If your browser cannot decode the video codec (such as some HEVC files), an explicit error message is shown.' },
    ],
    relatedToolSlugs: ['video-muter', 'video-rotator', 'video-frame-extractor'],
    relatedBlogSlug: 'how-to-compress-a-video-for-email',
  },

  'video-muter': {
    introParagraph:
      'PDFKitFree Video Muter removes the audio track completely from MP4, WebM, and MOV videos locally in your browser—attaching zero audio tracks to the exported video stream.',
    howToSteps: [
      { title: 'Upload Video', description: 'Select a browser-playable video file (up to 500 MB and 120 seconds).' },
      { title: 'Remove Audio Track', description: 'Click "Remove Audio Track" to re-encode the video stream with zero audio tracks.' },
      { title: 'Download Muted Video', description: 'Verify the "0 audio tracks in output" confirmation and download your silent video.' },
    ],
    useCases: [
      { title: 'Silencing Background Noise', description: 'Strip distracting wind, office chatter, or microphone hum from screen recordings and phone clips.' },
      { title: 'Privacy-Safe Screen Shares', description: 'Ensure no accidental voice or call audio remains in shared product demos.' },
      { title: 'Quick Silent Loops', description: 'Prepare silent video clips for presentations or web embeds.' },
    ],
    faqs: [
      { question: 'Does Video Muter actually remove the audio track?', answer: 'Yes. Only the Canvas video track is passed to MediaRecorder, resulting in 0 audio tracks in the output.' },
      { question: 'Are my videos uploaded to a server?', answer: 'No. All processing happens locally in your browser.' },
      { question: 'Which output container is used?', answer: 'Your browser’s supported MediaRecorder format (typically WebM or MP4).' },
    ],
    relatedToolSlugs: ['video-trimmer', 'video-rotator', 'video-frame-extractor'],
    relatedBlogSlug: 'how-to-compress-a-video-for-email',
  },

  'video-rotator': {
    introParagraph:
      'PDFKitFree Video Rotator fixes sideways or upside-down videos by rotating them 90°, 180°, or 270° clockwise with a live orientation preview and local browser export.',
    howToSteps: [
      { title: 'Upload Video', description: 'Drop or select a browser-playable MP4, WebM, or MOV file (up to 500 MB / 120s).' },
      { title: 'Select Rotation Angle', description: 'Choose 90°, 180°, or 270° clockwise and check the live rotated video preview.' },
      { title: 'Rotate & Export', description: 'Click "Rotate & Export" to render rotated frames and download the corrected video.' },
    ],
    useCases: [
      { title: 'Fixing Sideways Phone Videos', description: 'Rotate vertical or horizontal clips recorded with locked orientation.' },
      { title: 'Correcting Upside-Down Footage', description: 'Flip mounted camera recordings 180° directly in the browser.' },
      { title: 'Private Local Processing', description: 'Fix personal or internal videos without uploading large files.' },
    ],
    faqs: [
      { question: 'Does 90° or 270° rotation swap video width and height?', answer: 'Yes. Output dimensions automatically swap (for example, 1920×1080 becomes 1080×1920) so nothing is cropped.' },
      { question: 'Is the rotation baked into the exported video?', answer: 'Yes. Frames are drawn rotated onto the export canvas so all players display the corrected orientation.' },
      { question: 'Are files sent to a server?', answer: 'No. Rotation runs locally in your browser.' },
    ],
    relatedToolSlugs: ['video-trimmer', 'video-muter', 'video-frame-extractor'],
  },

  'video-frame-extractor': {
    introParagraph:
      'PDFKitFree Video Frame Extractor captures crisp PNG or JPG still frames at any exact video timestamp—or extracts multiple evenly-spaced frames at once with a one-click ZIP download.',
    howToSteps: [
      { title: 'Upload Video', description: 'Select an MP4, WebM, or MOV video file to load locally.' },
      { title: 'Pick Timestamp or Batch Count', description: 'Scrub the video or enter a timestamp in seconds, and choose PNG (lossless) or JPG.' },
      { title: 'Extract & Save', description: 'Extract a single frame or 5/10/15 evenly-spaced frames and download individually or as a ZIP.' },
    ],
    useCases: [
      { title: 'Capturing Video Thumbnails', description: 'Grab full-resolution PNG stills from product demos or tutorials.' },
      { title: 'Storyboard & QA Inspection', description: 'Extract 5, 10, or 15 evenly-spaced frames into a ZIP archive for review.' },
      { title: 'Zero-Upload Frame Capture', description: 'Capture stills from confidential recordings locally in your browser.' },
    ],
    faqs: [
      { question: 'What image formats can I export?', answer: 'Choose between lossless PNG or compact JPG for extracted frames.' },
      { question: 'Can I extract multiple frames at once?', answer: 'Yes. Extract 5, 10, or 15 evenly-spaced frames and download them all in one ZIP file.' },
      { question: 'Are video frames uploaded anywhere?', answer: 'No. Frame seeking and canvas capture happen entirely on your device.' },
    ],
    relatedToolSlugs: ['video-trimmer', 'video-muter', 'video-rotator'],
  },
};

/**
 * Returns customized SEO content for a tool, or provides intelligent defaults.
 */
export function getToolSeoData(slug: string): ToolSeoContent {
  if (TOOL_SEO_DATA[slug]) {
    return TOOL_SEO_DATA[slug];
  }

  // Sensible fallback for unexpected tool slugs
  const titleClean = slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return {
    introParagraph: `Use PDFKitFree ${titleClean} to process your documents securely in your browser. All operations execute locally in client memory with zero server uploads, keeping your private data confidential and eliminating queue times.`,
    howToSteps: [
      {
        title: 'Select File',
        description: `Upload your PDF document to begin working with ${titleClean}.`,
      },
      {
        title: 'Configure Settings',
        description: 'Review the tool workspace options and apply your desired adjustments.',
      },
      {
        title: 'Save & Download',
        description: 'Generate your updated PDF file and download it immediately to your device.',
      },
    ],
    useCases: [
      {
        title: 'Confidential Business Records',
        description: 'Process sensitive contracts, client agreements, and tax declarations with zero cloud retention risk.',
      },
      {
        title: 'Quick Productivity Workflows',
        description: 'Save time with client-side processing that avoids large file upload and download round trips.',
      },
      {
        title: 'Remote Collaboration',
        description: 'Standardize document formats before sharing files with colleagues and external partners.',
      },
    ],
    faqs: [
      {
        question: `How does ${titleClean} protect document confidentiality?`,
        answer: 'PDFKitFree processes documents directly within your web browser sandbox using WebAssembly and JavaScript. Your files are never sent to external servers or cloud storage.',
      },
      {
        question: `Is ${titleClean} free to use?`,
        answer: 'Yes. Core PDF utility operations on PDFKitFree are available for free with no credit card requirement.',
      },
      {
        question: 'Which browsers are supported?',
        answer: 'All modern web browsers are supported, including Chrome, Edge, Safari, Firefox, and mobile browsers on iOS and Android.',
      },
    ],
    relatedToolSlugs: ['merge-pdf', 'sign-pdf', 'compress-pdf', 'organize-pdf'],
    relatedBlogSlug: 'why-client-side-pdf-tools-are-safer',
  };
}
