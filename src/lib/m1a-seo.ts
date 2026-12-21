/**
 * Search content for the 15 tools added in M1-A (SEO spec B2 and B4).
 * Every claim here must be true of the tool as built. The FAQ text is shown
 * on the page and repeated word for word in the FAQPage JSON-LD.
 */

export interface ToolFaqItem {
  question: string;
  answer: string;
}

export interface M1AToolSeo {
  /** <title>, at most 60 characters including the brand. */
  title: string;
  /** Meta description, 140-155 characters. */
  description: string;
  h1: string;
  /** Optional technical name shown under the H1. */
  subtitle?: string;
  /** 2-3 sentences, primary keyword once in the first sentence. */
  intro: string;
  howTo: [string, string, string];
  faqs: ToolFaqItem[];
  applicationCategory: 'DeveloperApplication' | 'UtilitiesApplication' | 'BusinessApplication';
}

const PRIVACY_FAQ = (what: string): ToolFaqItem => ({
  question: 'Is my data uploaded?',
  answer: `No. The ${what} runs in your browser, so your data stays on your device and is never sent to our servers.`,
});

const FREE_FAQ = (what: string): ToolFaqItem => ({
  question: 'Is it free?',
  answer: `Yes. The ${what} is free to use with no sign-up and no watermark.`,
});

export const M1A_SEO: Record<string, M1AToolSeo> = {
  'json-toolkit': {
    title: 'JSON Formatter & Validator Online Free | PDFKitFree',
    description:
      'Free JSON formatter and validator. Pretty print, minify and sort JSON keys in your browser, with clear error messages. No sign-up and nothing is uploaded.',
    h1: 'JSON Formatter & Validator',
    intro:
      'This JSON formatter makes messy JSON readable in one click. Paste your data to pretty print it, minify it for production, sort the keys alphabetically, or find out exactly why it is not valid JSON.',
    howTo: [
      'Paste your JSON into the input box on the left.',
      'Choose Format, Format and sort keys, or Minify.',
      'Copy the result, or fix the error shown under the box and try again.',
    ],
    faqs: [
      PRIVACY_FAQ('JSON formatter'),
      FREE_FAQ('JSON formatter'),
      {
        question: 'Why is my JSON invalid?',
        answer:
          'The most common causes are a trailing comma, single quotes instead of double quotes, or keys without quotes. The error message tells you what the parser expected.',
      },
      {
        question: 'Can I sort keys?',
        answer: 'Yes. Use the sort option to order the keys of every object alphabetically while formatting.',
      },
    ],
    applicationCategory: 'DeveloperApplication',
  },
  'format-converter': {
    title: 'JSON to YAML & XML Converter Online | PDFKitFree',
    description:
      'Convert JSON to YAML, YAML to JSON, JSON to XML and XML to JSON for free. The converter checks your input as it goes and runs entirely in your web browser.',
    h1: 'JSON, YAML & XML Converter',
    intro:
      'Convert JSON to YAML, YAML to JSON, or either format to and from XML. The converter validates your input first, so you see a clear error instead of broken output.',
    howTo: [
      'Pick the input format and the format you want.',
      'Paste your JSON, YAML or XML into the input box.',
      'Convert, then copy the result.',
    ],
    faqs: [
      PRIVACY_FAQ('converter'),
      FREE_FAQ('converter'),
      {
        question: 'Is XML with external entities safe to paste?',
        answer: 'Yes. External entities are not loaded, so an XML file cannot make the converter fetch other files or addresses.',
      },
      {
        question: 'How large a file can I convert?',
        answer: 'Up to 10 MB of text. Larger inputs are stopped with a message so your browser tab stays responsive.',
      },
    ],
    applicationCategory: 'DeveloperApplication',
  },
  'csv-toolkit': {
    title: 'CSV Viewer & CSV to JSON Converter | PDFKitFree',
    description:
      'Open a CSV file online, filter its rows and export it as JSON or clean CSV. A free CSV viewer that runs in your browser, so the file is never uploaded.',
    h1: 'CSV Viewer & CSV to JSON',
    intro:
      'This CSV viewer opens large CSV files as a table you can read and filter. Export the rows you need as JSON or as a clean CSV that is safe to open in a spreadsheet.',
    howTo: [
      'Choose a CSV file from your computer.',
      'Read the table and type in the filter box to narrow the rows.',
      'Export the result as JSON or CSV.',
    ],
    faqs: [
      PRIVACY_FAQ('CSV viewer'),
      FREE_FAQ('CSV viewer'),
      {
        question: 'How big can the CSV file be?',
        answer: 'Up to 50 MB. The file is read in parts, and you can cancel at any time.',
      },
      {
        question: 'What is formula-injection protection?',
        answer:
          'Cells that start with characters such as = or + can run as formulas in Excel. The CSV export makes those cells plain text so they are safe to open.',
      },
    ],
    applicationCategory: 'DeveloperApplication',
  },
  'unit-converter': {
    title: 'Unit Converter & Number Base Converter | PDFKitFree',
    description:
      'Free unit converter for length, weight, temperature and data sizes, plus a number base converter for binary, octal, decimal and hex. Instant results.',
    h1: 'Unit & Number Base Converter',
    intro:
      'Use this unit converter for length, weight, temperature and data sizes. The number base converter turns binary, octal, decimal and hexadecimal into each other, even for very large numbers.',
    howTo: [
      'Pick units or number bases.',
      'Type the value you want to convert.',
      'Read the result and copy it.',
    ],
    faqs: [
      PRIVACY_FAQ('converter'),
      FREE_FAQ('converter'),
      {
        question: 'Can it convert very large binary or hex numbers?',
        answer: 'Yes. Number bases are converted with whole-number arithmetic of any length, so long values are not rounded.',
      },
      {
        question: 'Which data size units are included?',
        answer: 'Bytes and the common larger units, so you can convert values such as megabytes to gigabytes.',
      },
    ],
    applicationCategory: 'UtilitiesApplication',
  },
  'code-formatter': {
    title: 'Code Formatter & Beautifier Online | PDFKitFree',
    description:
      'Format JavaScript, TypeScript, HTML, CSS, JSON and Markdown with Prettier for free. An online code beautifier that formats your code in your browser.',
    h1: 'Code Formatter (Prettier)',
    intro:
      'This code formatter uses Prettier to tidy JavaScript, TypeScript, HTML, CSS, JSON and Markdown. Paste code, pick the language and get consistently formatted output.',
    howTo: [
      'Choose the language of your code.',
      'Paste the code into the input box.',
      'Format it, then copy the formatted code.',
    ],
    faqs: [
      PRIVACY_FAQ('code formatter'),
      FREE_FAQ('code formatter'),
      {
        question: 'Which languages are supported?',
        answer: 'JavaScript, TypeScript, HTML, CSS, JSON and Markdown.',
      },
      {
        question: 'Why does formatting fail?',
        answer: 'Prettier needs code that parses. If there is a syntax error, the message shows where it is so you can fix it.',
      },
    ],
    applicationCategory: 'DeveloperApplication',
  },
  'diff-toolkit': {
    title: 'Diff Checker – Compare Text Online Free | PDFKitFree',
    description:
      'Compare two texts and see every added and removed line with this free diff checker. Paste the old and new versions; the comparison runs in your browser.',
    h1: 'Diff Checker',
    intro:
      'Use this diff checker to compare text side by side. Paste the original and the changed version to see each added and removed line highlighted.',
    howTo: [
      'Paste the original text on the left.',
      'Paste the changed text on the right.',
      'Read the highlighted differences.',
    ],
    faqs: [
      PRIVACY_FAQ('diff checker'),
      FREE_FAQ('diff checker'),
      {
        question: 'Can I compare code or JSON?',
        answer: 'Yes. Any plain text works, including code, JSON and configuration files.',
      },
      {
        question: 'How long can each text be?',
        answer: 'Up to 5 MB on each side.',
      },
    ],
    applicationCategory: 'DeveloperApplication',
  },
  'jwt-decoder': {
    title: 'JWT Decoder Online – Decode & Verify JWT | PDFKitFree',
    description:
      'Decode a JWT to read its header and claims, and verify HS256, HS384 or HS512 signatures with your secret. Free, and the token stays in your browser.',
    h1: 'JWT Decoder',
    subtitle: 'Decode claims and verify HMAC signatures',
    intro:
      'This JWT decoder shows the header and payload of a JSON Web Token as readable JSON. You can also check an HS256, HS384 or HS512 signature with your secret.',
    howTo: [
      'Paste the JWT into the token box.',
      'Read the decoded header and claims.',
      'Optionally enter the secret to verify the signature.',
    ],
    faqs: [
      PRIVACY_FAQ('JWT decoder'),
      FREE_FAQ('JWT decoder'),
      {
        question: 'Does decoding prove a token is valid?',
        answer: 'No. Anyone can decode a JWT. Only a signature check with the right secret shows the token was not changed.',
      },
      {
        question: 'Which algorithms can it verify?',
        answer: 'HS256, HS384 and HS512, using the Web Crypto API built into your browser.',
      },
    ],
    applicationCategory: 'DeveloperApplication',
  },
  'uuid-generator': {
    title: 'UUID Generator Online – v4, v7 & GUID | PDFKitFree',
    description:
      'Generate random UUID v4 and time-ordered UUID v7 values, Nano IDs and hex tokens for free. Create up to 10,000 at once with secure random numbers.',
    h1: 'UUID Generator',
    intro:
      'This UUID generator creates random UUID v4 (also called GUID) and time-ordered UUID v7 values. It can also make Nano IDs and 256-bit hex tokens.',
    howTo: [
      'Choose UUID v4, UUID v7, Nano ID or hex token.',
      'Enter how many you need.',
      'Generate, then copy the list.',
    ],
    faqs: [
      PRIVACY_FAQ('UUID generator'),
      FREE_FAQ('UUID generator'),
      {
        question: 'What is the difference between UUID v4 and v7?',
        answer: 'UUID v4 is fully random. UUID v7 starts with a timestamp, so new values sort in the order they were created, which suits database keys.',
      },
      {
        question: 'Is a GUID the same as a UUID?',
        answer: 'Yes. GUID is the name Microsoft uses for the same 128-bit identifier.',
      },
    ],
    applicationCategory: 'DeveloperApplication',
  },
  'file-hash': {
    title: 'File Hash Checker – SHA-256 & MD5 Online | PDFKitFree',
    description:
      'Check a file checksum online for free. Get the SHA-256, SHA-512, MD5 or CRC32 hash of any file without uploading it and compare it with the published one.',
    h1: 'File Hash & Checksum Checker',
    intro:
      'This hash checker computes the SHA-256, SHA-512, MD5 and CRC32 checksum of a file. Compare the result with the checksum a download page publishes to make sure the file is intact.',
    howTo: [
      'Choose a file from your computer.',
      'Wait while the file is read in chunks.',
      'Compare the hashes with the published checksum.',
    ],
    faqs: [
      PRIVACY_FAQ('hash checker'),
      FREE_FAQ('hash checker'),
      {
        question: 'Can it hash large files?',
        answer: 'Yes. The file is read in 4 MB pieces in a background worker, so large files do not freeze the page, and you can cancel.',
      },
      {
        question: 'Which hash should I use?',
        answer: 'Use SHA-256 when you can. MD5 and CRC32 are fine for spotting accidental damage but not for security.',
      },
    ],
    applicationCategory: 'DeveloperApplication',
  },
  'cron-explainer': {
    title: 'Cron Expression Explainer – Next Run Times | PDFKitFree',
    description:
      'Paste a cron expression to read it in plain English and see its next run times in your time zone. A free crontab explainer for 5 and 6 field schedules.',
    h1: 'Cron Expression Explainer',
    intro:
      'This cron expression explainer turns a crontab schedule into plain English. It also lists the next run times in the time zone you choose.',
    howTo: [
      'Paste a 5-field or 6-field cron expression.',
      'Pick your time zone.',
      'Read the description and the upcoming run times.',
    ],
    faqs: [
      PRIVACY_FAQ('cron explainer'),
      FREE_FAQ('cron explainer'),
      {
        question: 'What does a 6-field cron expression mean?',
        answer: 'The extra first field is seconds. A 5-field expression starts with minutes.',
      },
      {
        question: 'Why are the next run times different from my server?',
        answer: 'Cron runs in the server time zone. Choose that time zone here to see the same times.',
      },
    ],
    applicationCategory: 'DeveloperApplication',
  },
  'text-toolkit': {
    title: 'Word Counter & Character Counter Online | PDFKitFree',
    description:
      'Count words, characters and lines with this free word counter. Change text to upper or lower case, sort lines and remove duplicates in one click.',
    h1: 'Word Counter & Text Tools',
    intro:
      'This word counter shows the number of words, characters and lines as you type. It can also change case, sort lines and remove duplicate lines.',
    howTo: [
      'Paste or type your text.',
      'Read the word, character and line counts.',
      'Use a button to change case, sort or remove duplicates.',
    ],
    faqs: [
      PRIVACY_FAQ('word counter'),
      FREE_FAQ('word counter'),
      {
        question: 'Does the character count include spaces?',
        answer: 'The counter shows characters with spaces and without spaces, so you can use whichever a form asks for.',
      },
      {
        question: 'How much text can I paste?',
        answer: 'Up to 20 MB of text.',
      },
    ],
    applicationCategory: 'UtilitiesApplication',
  },
  'markdown-toolkit': {
    title: 'Online Markdown Editor with Live Preview | PDFKitFree',
    description:
      'Write Markdown with a live preview, then download it as HTML or print it to PDF. A free online Markdown editor that runs in your browser, nothing uploaded.',
    h1: 'Markdown Editor',
    intro:
      'This online Markdown editor shows a live preview as you write. When you are done, download the result as an HTML file or print it.',
    howTo: [
      'Write or paste Markdown on the left.',
      'Check the live preview on the right.',
      'Download HTML or print the page.',
    ],
    faqs: [
      PRIVACY_FAQ('Markdown editor'),
      FREE_FAQ('Markdown editor'),
      {
        question: 'Is the HTML preview safe?',
        answer: 'Yes. The preview is cleaned with DOMPurify, so scripts inside the Markdown do not run.',
      },
      {
        question: 'Can I save it as a PDF?',
        answer: 'Use Print and choose Save as PDF in your browser print dialog.',
      },
    ],
    applicationCategory: 'UtilitiesApplication',
  },
  'html-to-markdown': {
    title: 'HTML to Markdown Converter Online Free | PDFKitFree',
    description:
      'Convert HTML to clean GitHub-flavoured Markdown for free, including tables and code blocks. Paste HTML and copy the Markdown; it all runs in your browser.',
    h1: 'HTML to Markdown Converter',
    intro:
      'This HTML to Markdown converter turns web page markup into clean GitHub-flavoured Markdown. Tables, lists, links and code blocks are kept.',
    howTo: [
      'Paste your HTML into the input box.',
      'Convert it.',
      'Copy the Markdown.',
    ],
    faqs: [
      PRIVACY_FAQ('converter'),
      FREE_FAQ('converter'),
      {
        question: 'Are tables converted?',
        answer: 'Yes. HTML tables become Markdown tables using the GitHub-flavoured format.',
      },
      {
        question: 'Can I convert several snippets?',
        answer: 'Yes. Replace the HTML and convert again as often as you like. There is no daily limit.',
      },
    ],
    applicationCategory: 'UtilitiesApplication',
  },
  'markdown-to-word': {
    title: 'Markdown to Word (DOCX) Converter Online | PDFKitFree',
    description:
      'Convert Markdown to a Word DOCX file for free. Headings, lists, code blocks and tables are kept. The file is built in your browser, so nothing is uploaded.',
    h1: 'Markdown to Word Converter',
    intro:
      'This Markdown to Word converter turns your Markdown into a .docx file you can open in Word or Google Docs. Headings, lists, code blocks and tables keep their structure.',
    howTo: [
      'Paste your Markdown.',
      'Convert it to Word.',
      'Download the .docx file.',
    ],
    faqs: [
      PRIVACY_FAQ('converter'),
      FREE_FAQ('converter'),
      {
        question: 'Does it work with Google Docs?',
        answer: 'Yes. Upload the .docx file to Google Drive and open it with Google Docs.',
      },
      {
        question: 'Is there a size limit?',
        answer: 'Very large documents may be slow because the file is built on your device. Typical notes and READMEs convert in a second.',
      },
    ],
    applicationCategory: 'UtilitiesApplication',
  },
  'invoice-generator': {
    title: 'Free Invoice Generator – Create PDF Invoices | PDFKitFree',
    description:
      'Create a professional PDF invoice for free. Add line items, tax, notes and your logo, then download it. The invoice is built in your browser, not uploaded.',
    h1: 'Free Invoice Generator',
    intro:
      'This free invoice generator creates a clean PDF invoice in minutes. Add your details, line items, tax and an optional logo, then download the PDF.',
    howTo: [
      'Fill in your details and your client details.',
      'Add line items, tax and notes, and optionally a logo.',
      'Download the PDF invoice.',
    ],
    faqs: [
      PRIVACY_FAQ('invoice generator'),
      FREE_FAQ('invoice generator'),
      {
        question: 'Can I add my logo?',
        answer: 'Yes. Add a PNG or JPG logo up to 5 MB and it is placed on the invoice.',
      },
      {
        question: 'Which currencies work?',
        answer: 'Type any currency code or symbol, for example USD, EUR or €. It is printed next to the amounts.',
      },
    ],
    applicationCategory: 'BusinessApplication',
  },
};

export function getM1ASeo(slug: string): M1AToolSeo {
  const seo = M1A_SEO[slug];
  if (!seo) throw new Error(`No SEO content for ${slug}`);
  return seo;
}
