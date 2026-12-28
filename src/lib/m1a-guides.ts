/**
 * Longer, tool-specific advice shown under the steps on each M1-A tool page.
 * Every claim must be true of the tool as built (see src/lib/m1a), and every
 * worked example must match what the tool really returns: tests/seo-indexing
 * runs the examples it can.
 */

export interface ToolGuideSection {
  heading: string;
  paragraphs: string[];
  /** Two-column reference table: header first, then rows. */
  table?: {
    head: [string, string];
    rows: [string, string][];
    /** Columns that hold code, shown in a fixed-width font. */
    code?: 'first' | 'both';
  };
  links?: { href: string; label: string }[];
}

export const M1A_GUIDES: Record<string, ToolGuideSection[]> = {
  'json-toolkit': [
    {
      heading: 'Common JSON errors and how to fix them',
      paragraphs: [
        'JSON looks like JavaScript but is much stricter, so text copied from code or a log file often fails. The formatter stops at the first problem it finds. Fix that one, format again, and repeat until the output appears.',
      ],
      table: {
        head: ['What you pasted', 'What to change'],
        code: 'first',
        rows: [
          ['{"a": 1,}', 'Remove the comma after the last item.'],
          ["{'a': 1}", 'Use double quotes around names and text.'],
          ['{a: 1}', 'Put the name in double quotes: {"a": 1}.'],
          ['{"a": undefined}', 'Use null. JSON has no undefined or NaN.'],
          ['{"a": 1} // note', 'Delete comments. JSON does not allow them.'],
        ],
      },
    },
    {
      heading: 'Format, sort or minify?',
      paragraphs: [
        'Format adds line breaks and two-space indents, which is best for reading an API response. Sort keys does the same and also puts the names in every object in alphabetical order. Sort both files before you compare them, so only real differences show up. The order of items in lists never changes, because in JSON that order has meaning.',
        'Minify removes every space that is not inside text. Use it for data you send or store, not for files people edit.',
        'One thing to watch: whole numbers with more than about 15 digits, such as some database IDs, can be rounded because browsers read JSON numbers that way. Keep long IDs in quotes.',
      ],
      links: [
        { href: '/diff-toolkit', label: 'Compare two JSON files' },
        { href: '/format-converter', label: 'Convert JSON to YAML or XML' },
      ],
    },
  ],
  'format-converter': [
    {
      heading: 'What changes when you convert',
      paragraphs: [
        'JSON and YAML describe the same kind of data, so going from one to the other keeps your names, lists and values. YAML comments are the exception. They are not data, so they are gone after converting.',
        'XML works differently. It has attributes as well as tags, so an attribute becomes a name that starts with @_ in JSON and YAML. Keep that prefix if you want to turn the result back into XML and get the attribute again.',
      ],
      table: {
        head: ['XML', 'JSON'],
        code: 'both',
        rows: [
          ['<user id="7"><name>Ada</name></user>', '{"user": {"name": "Ada", "@_id": "7"}}'],
          ['<list><item>a</item><item>b</item></list>', '{"list": {"item": ["a", "b"]}}'],
        ],
      },
    },
    {
      heading: 'Avoid surprises in YAML and XML',
      paragraphs: [
        'In YAML the indent decides what belongs to what, and it must be made of spaces. A tab gives an error. Put quotes around values such as version numbers: 1.10 without quotes is read as the number 1.1.',
        'An XML list with a single item looks the same as a plain value, so it becomes one value in JSON and not a list. If your program expects a list, check that case. XML files also need one outer tag, so wrap your JSON in one named object before you convert it to XML.',
      ],
      links: [
        { href: '/json-toolkit', label: 'Check and format JSON first' },
        { href: '/csv-toolkit', label: 'Turn a CSV file into JSON' },
      ],
    },
  ],
  'csv-toolkit': [
    {
      heading: 'How your CSV becomes JSON',
      paragraphs: [
        'The first row is used as the column names, and each row after it becomes one JSON object. Plain numbers turn into JSON numbers. Values that would be damaged by that, such as 007 or a number with more than 15 digits, stay as text, so postcodes and long IDs survive.',
        'If a column has no name, it is called col_ and its position, counting from zero. If two columns share a name, only the last one is kept in the JSON, so rename one of them first.',
      ],
      table: {
        head: ['CSV value', 'JSON value'],
        code: 'both',
        rows: [
          ['42', '42'],
          ['3.50', '3.5'],
          ['007', '"007"'],
          ['(empty)', '""'],
        ],
      },
    },
    {
      heading: 'Filter first, then export',
      paragraphs: [
        'The filter looks for your text in every column and ignores capital letters. The table shows the first 100 matching rows to stay quick, but the export contains all of them. Clear the filter to export the whole file.',
        'Leave the formula protection on when someone else will open the CSV in Excel or Google Sheets. Turn it off if another program will read the file and you need every value exactly as it was.',
      ],
      links: [
        { href: '/json-toolkit', label: 'Format the exported JSON' },
        { href: '/tools/pdf-to-excel', label: 'Get a table out of a PDF' },
      ],
    },
  ],
  'unit-converter': [
    {
      heading: 'Conversions people look up most',
      paragraphs: [
        'These are handy to remember. For any other value, type it into the converter above.',
      ],
      table: {
        head: ['From', 'To'],
        rows: [
          ['1 mile', '1.609344 kilometres'],
          ['1 inch', '2.54 centimetres'],
          ['1 pound', '0.45359237 kilograms'],
          ['1 ounce', '28.349523125 grams'],
          ['100 °C', '212 °F'],
          ['1 GiB', '1.073741824 GB'],
          ['255 in decimal', 'FF in hexadecimal'],
        ],
      },
    },
    {
      heading: 'Why a 1 TB drive shows as 931 GB',
      paragraphs: [
        'Drive makers count in steps of 1,000, so 1 TB is 1,000,000,000,000 bytes. Windows counts in steps of 1,024 but still writes GB. The exact names for those bigger steps are KiB, MiB, GiB and TiB. Convert 1 TB to GiB here and you get about 931, which is the number Windows shows. Nothing is missing from the drive.',
        'The weight list has metric tonnes (t), which are 1,000 kg. The US ton is 2,000 pounds, so convert pounds if that is the one you need.',
      ],
    },
    {
      heading: 'Working with number bases',
      paragraphs: [
        'You can paste values with their usual prefix: 0b for binary, 0o for octal and 0x for hexadecimal. Negative whole numbers work too. Fractions such as 10.5 do not, because the base converter only handles whole numbers.',
      ],
    },
  ],
  'code-formatter': [
    {
      heading: 'What formatting changes, and what it leaves alone',
      paragraphs: [
        'Prettier rewrites the layout of your code: indents, line breaks, spaces, quotes and semicolons. It does not rename anything, remove unused code or fix mistakes in the logic. Your comments stay.',
        'The formatter here uses the standard Prettier settings: two spaces, lines of about 80 characters, double quotes and semicolons. If your project has its own Prettier settings, run Prettier in the project so the style matches the other files.',
      ],
      table: {
        head: ['Before', 'After'],
        code: 'both',
        rows: [
          ["const a=['x','y']", 'const a = ["x", "y"];'],
          ['if(ok)run()', 'if (ok) run();'],
          ['a{color:red}', 'a {\n  color: red;\n}'],
        ],
      },
    },
    {
      heading: 'If you get an error',
      paragraphs: [
        'Check the language first. TypeScript code fails when JavaScript is selected, because type notes are not valid JavaScript. Next, look at the line and column in the message. The real mistake is often just before it, usually a bracket or quote that was never closed.',
        'Paste complete code. Half a function or a loose closing tag cannot be read, so it cannot be formatted.',
      ],
      links: [
        { href: '/json-toolkit', label: 'Sort or minify JSON' },
        { href: '/diff-toolkit', label: 'See what changed between two versions' },
      ],
    },
  ],
  'diff-toolkit': [
    {
      heading: 'How to read the result',
      paragraphs: [
        'Red lines are only in the original text. Green lines are only in the changed text. Lines without a colour are the same in both. The check works on whole lines, so if one word changes, you see the old line in red and the new line in green right after it.',
        'Spaces count. If two lines look the same but are still marked, one of them probably has a space at the end or a tab in place of spaces.',
      ],
    },
    {
      heading: 'Get a cleaner comparison',
      paragraphs: [
        'Tidy both texts the same way before you compare them. For JSON, format both with sorted keys. For code, run both through the code formatter. For a list where order does not matter, sort the lines of both. What is left is then a real change.',
        'To compare contracts or articles, copy the text out of each document first. If both are PDFs, the Compare PDF tool saves you that step.',
      ],
      links: [
        { href: '/tools/compare-pdf', label: 'Compare two PDF files' },
        { href: '/json-toolkit', label: 'Sort JSON keys' },
        { href: '/text-toolkit', label: 'Sort lines of text' },
      ],
    },
  ],
  'jwt-decoder': [
    {
      heading: 'What is inside a JWT',
      paragraphs: [
        'A JSON Web Token has three parts with dots between them: a header, a payload and a signature. The first two are only encoded, not encrypted. Anyone who has the token can read them, so never put a password or other secret in the payload.',
        'These are the names you will meet most often in the payload. Times are in seconds since 1 January 1970, UTC.',
      ],
      table: {
        head: ['Name', 'Meaning'],
        code: 'first',
        rows: [
          ['iss', 'Who issued the token'],
          ['sub', 'Who the token is about, often a user ID'],
          ['aud', 'Which app or API the token is for'],
          ['exp', 'When it stops being valid'],
          ['nbf', 'The time before which it must not be used'],
          ['iat', 'When it was issued'],
        ],
      },
    },
    {
      heading: 'When the signature does not match',
      paragraphs: [
        'First check that you copied the whole token and the exact secret, without a space or line break at the end. Some services give you a secret that is Base64 encoded. This tool uses the secret as plain text, so decode it before you paste it.',
        'If the header says RS256 or ES256, the token was signed with a private key. You can still read it here, but checking it needs the public key, which this tool does not support. A correct signature also does not mean the token is still valid, so look at exp as well.',
      ],
    },
  ],
  'uuid-generator': [
    {
      heading: 'Which kind of ID should you use?',
      paragraphs: [
        'If a form or program just asks for a UUID or GUID, choose v4. If the ID will be a database key, v7 is usually better, because new rows are added in order and the index stays compact.',
      ],
      table: {
        head: ['Type', 'Good for'],
        rows: [
          ['UUID v4', 'General use. Fully random, 36 characters with hyphens.'],
          ['UUID v7', 'Database keys. Same length, sorts by creation time.'],
          ['Nano ID', 'Short links and file names. 21 characters, safe in a web address.'],
          ['256-bit hex token', 'API keys and secrets. 64 characters.'],
        ],
      },
    },
    {
      heading: 'Can two UUIDs ever be the same?',
      paragraphs: [
        'In practice, no. A v4 UUID has 122 random bits. You would need to create about 2.7 quintillion of them before the chance of a single repeat reached 50 percent.',
        'A v7 UUID gives away when it was made, to the millisecond. If that matters, for example in a public link to a private record, use v4. For anything that works like a password, use the 256-bit token.',
      ],
    },
  ],
  'file-hash': [
    {
      heading: 'Check that a download is intact',
      paragraphs: [
        'Many projects print a SHA-256 value next to the download button. Choose the downloaded file here and compare the two values. If they match, you have exactly the file the project published. If even one character differs, delete the file and download it again. Capital and small letters do not matter.',
        'A matching hash only proves the file is the same as the one the website describes. Take the published value from the official site and not from the place that gave you the file.',
      ],
    },
    {
      heading: 'SHA-256, SHA-512, MD5 or CRC32',
      paragraphs: ['You get all four at once, so use whichever one the other side published.'],
      table: {
        head: ['Hash', 'Length and use'],
        rows: [
          ['SHA-256', '64 characters. The usual choice today.'],
          ['SHA-512', '128 characters. Just as safe, only longer.'],
          ['MD5', '32 characters. Finds damage, but can be faked on purpose.'],
          ['CRC32', '8 characters. A quick check used inside ZIP files.'],
        ],
      },
    },
    {
      heading: 'Find out if two files are the same',
      paragraphs: [
        'Hash both files and compare the SHA-256 values. The name and date of a file are not part of the hash, so a renamed copy gives the same result. This is a quick way to spot duplicate photos or documents.',
      ],
    },
  ],
  'cron-explainer': [
    {
      heading: 'Cron examples you can copy',
      paragraphs: ['Paste any of these into the box above to see the next five run times in your time zone.'],
      table: {
        head: ['Expression', 'When it runs'],
        code: 'first',
        rows: [
          ['*/5 * * * *', 'Every 5 minutes'],
          ['0 * * * *', 'Every hour, on the hour'],
          ['0 9 * * 1-5', '09:00, Monday to Friday'],
          ['30 2 * * 0', '02:30 every Sunday'],
          ['0 0 1 * *', 'Midnight on the first day of the month'],
          ['0 0 1 1 *', 'Midnight on 1 January'],
        ],
      },
    },
    {
      heading: 'What the five fields mean',
      paragraphs: [
        'From left to right they are minute (0 to 59), hour (0 to 23), day of the month (1 to 31), month (1 to 12) and day of the week (0 to 6, where 0 is Sunday). A star means every value, a comma makes a list, a hyphen makes a range, and */15 means every 15.',
      ],
    },
    {
      heading: 'Mistakes that are easy to make',
      paragraphs: [
        'If you fill in both the day of the month and the day of the week, cron runs when either one matches. So 0 0 13 * 5 runs on every 13th and also on every Friday, not only on Friday the 13th.',
        'A star in the minute field is another classic. * 9 * * * runs 60 times between 09:00 and 09:59. Write 0 9 * * * to run once. And a job set for 02:30 can be skipped or run twice on the night the clocks change, so pick another hour for important jobs or keep the server on UTC.',
      ],
    },
  ],
  'text-toolkit': [
    {
      heading: 'How words and characters are counted',
      paragraphs: [
        'A word is anything between spaces or line breaks, so well-known counts as one word. Languages that are written without spaces, such as Chinese, Japanese and Thai, will show far too few words. Use the character count for those.',
        'Characters are counted with and without spaces. Some emoji count as two or more, which is also how many websites count them.',
      ],
      table: {
        head: ['Where', 'Usual limit'],
        rows: [
          ['Page title in Google results', 'About 60 characters'],
          ['Description in Google results', 'About 155 characters'],
          ['One SMS message', '160 characters, or 70 with emoji'],
          ['Post on X (free account)', '280 characters'],
        ],
      },
    },
    {
      heading: 'Clean up a list',
      paragraphs: [
        'Paste a list with one item on each line, such as email addresses or product codes. Remove duplicates keeps the first copy of each line and leaves the order alone. Lines must match exactly, so press lowercase first if some copies use capital letters.',
        'Sorting goes from A to Z and treats capital letters as coming before small ones. Numbers are sorted as text, so 10 comes before 9.',
      ],
      links: [
        { href: '/diff-toolkit', label: 'Compare two lists' },
        { href: '/tools/extract-text', label: 'Get the text out of a PDF' },
      ],
    },
  ],
  'markdown-toolkit': [
    {
      heading: 'Markdown cheat sheet',
      paragraphs: ['These cover most of what you need. Type one on the left to see it in the preview.'],
      table: {
        head: ['You type', 'You get'],
        code: 'first',
        rows: [
          ['# Title', 'A main heading. Use ## for the next level.'],
          ['**bold** and *italic*', 'Bold and italic text'],
          ['- item', 'A bullet list'],
          ['1. item', 'A numbered list'],
          ['[text](https://example.com)', 'A link'],
          ['> quote', 'A quotation'],
          ['`code`', 'Code inside a sentence'],
          ['| A | B |', 'A table row. Put |---|---| under the first row.'],
        ],
      },
    },
    {
      heading: 'Save your work',
      paragraphs: [
        'The editor does not store your text, so closing the tab clears it. Copy the Markdown into a file that ends in .md to keep it. The HTML download is a plain page without styling, ready to paste into a website or email tool.',
        'If your lines run together in the preview, leave an empty line between them. One line break is not enough to start a new paragraph in Markdown. You can also mix in simple HTML tags, but scripts are removed for safety.',
      ],
      links: [
        { href: '/markdown-to-word', label: 'Turn Markdown into a Word file' },
        { href: '/html-to-markdown', label: 'Turn HTML into Markdown' },
      ],
    },
  ],
  'html-to-markdown': [
    {
      heading: 'What each tag becomes',
      paragraphs: [
        'Styling such as colours, fonts and column layouts has no Markdown version, so it is dropped and the text stays.',
      ],
      table: {
        head: ['HTML', 'Markdown'],
        code: 'both',
        rows: [
          ['<h2>Plan</h2>', '## Plan'],
          ['<strong>now</strong>', '**now**'],
          ['<em>maybe</em>', '_maybe_'],
          ['<a href="https://example.com">site</a>', '[site](https://example.com)'],
          ['<code>npm test</code>', '`npm test`'],
        ],
      },
    },
    {
      heading: 'Get clean Markdown from a web page',
      paragraphs: [
        'Copy only the part you need. In Chrome or Edge, right-click the article, choose Inspect, right-click the element that holds the text and pick Copy, then Copy outerHTML. Paste that here. If you copy the whole page, you also get its menus and footer.',
        'Tables need a header row made with th cells. A table without one has no Markdown version and stays as HTML. Links that start with a slash also stay as they are, so add the website address in front if the text will live somewhere else.',
      ],
      links: [
        { href: '/markdown-toolkit', label: 'Preview the Markdown' },
        { href: '/markdown-to-word', label: 'Turn the Markdown into Word' },
      ],
    },
  ],
  'markdown-to-word': [
    {
      heading: 'What you get in Word',
      paragraphs: [
        'Headings use the real Word heading styles. That means you can restyle all of them at once, move around with the Navigation pane, and add a table of contents from the References tab.',
      ],
      table: {
        head: ['Markdown', 'In the Word file'],
        code: 'first',
        rows: [
          ['# to ######', 'Heading 1 to Heading 6'],
          ['**bold**, *italic*, ~~struck~~', 'The same text formatting'],
          ['- and 1. lists', 'Word bullets and numbering, also nested'],
          ['Tables', 'Word tables with a shaded header row'],
          ['Code blocks', 'Courier New on a grey background'],
          ['> quotes', 'Indented italic text'],
        ],
      },
    },
    {
      heading: 'Good to know before you convert',
      paragraphs: [
        'Pictures are not added to the Word file. Only their description appears, so insert the pictures in Word afterwards. Task list boxes and footnotes are not turned into Word features either.',
        'This works well for text from ChatGPT, Claude and other assistants, which often answer in Markdown. Copy the answer with its copy button, so the # and ** signs come along, then paste it here.',
      ],
      links: [
        { href: '/tools/word-to-pdf', label: 'Turn the Word file into a PDF' },
        { href: '/markdown-toolkit', label: 'Check your Markdown first' },
      ],
    },
  ],
  'invoice-generator': [
    {
      heading: 'What to put on an invoice',
      paragraphs: [
        'Rules differ by country, but most invoices need the same basics. If you charge VAT, GST or sales tax, you usually have to show your tax number too. Put it in the notes. Ask a local accountant if you are not sure what the law asks for.',
      ],
      table: {
        head: ['Part', 'Tip'],
        rows: [
          ['Invoice number', 'Never use the same one twice. Count up, such as 2027-001.'],
          ['Date', 'The day you send the invoice.'],
          ['From and Bill To', 'Full legal names, with addresses if you need them.'],
          ['Line items', 'Say what you did, how many, and the price for one.'],
          ['Notes', 'Due date, bank details and tax number.'],
        ],
      },
    },
    {
      heading: 'How the total is worked out',
      paragraphs: [
        'Each line is the quantity times the unit price. The lines add up to the subtotal, and the tax percentage is applied to all of it. For example, 2 days at 150 with 20% tax gives a subtotal of 300, tax of 60 and a total of 360. If some items have a different tax rate, make a separate invoice for them.',
        'The PDF is A4, and a long list continues on a new page. It supports Latin letters only, so names in Arabic, Urdu, Chinese or Cyrillic come out as question marks. The page warns you when that happens.',
      ],
    },
    {
      heading: 'Before you send it',
      paragraphs: [
        'Your details are not saved, so keep a copy of each PDF for your records. You can merge an invoice with receipts into one file, or add a password if it shows your bank details.',
      ],
      links: [
        { href: '/tools/merge-pdf', label: 'Merge an invoice with receipts' },
        { href: '/tools/protect-pdf', label: 'Add a password' },
      ],
    },
  ],
};
