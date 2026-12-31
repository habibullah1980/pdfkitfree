import type { BlogPost } from '@/lib/blog-data';

/**
 * Guides that lead to /share-files. Limits of other services were read on their
 * own help pages on 2026-12-31: WeTransfer (plan-limits, send-large-files),
 * Google (storage and upload limits), Apple 102538 and android.com/quick-share.
 */
const SHARED = {
  date: '2026-12-31',
  author: 'PDFKitFree Editorial Team',
  primaryToolSlug: 'share-files',
  primaryToolName: 'File Sharing',
  primaryToolHref: '/share-files',
  ctaText: 'Free, no app and no account. Files go straight from one device to the other and are not uploaded to our server.',
} as const;

export const SHARE_GUIDES: BlogPost[] = [
  {
    ...SHARED,
    slug: 'how-to-send-large-files-without-uploading',
    title: 'How to Send Large Files Without Uploading Them',
    seoTitle: 'Send Large Files Without Uploading Them | PDFKitFree',
    excerpt: 'Send big videos and folders of photos without uploading them to a cloud first. How direct transfer works, how long it takes and when a cloud link is better.',
    readTime: '4 min read',
    category: 'Tutorials',
    relatedToolSlugs: ['share-files', 'video-compressor', 'compress-image', 'compress-pdf'],
    relatedPostSlugs: ['wetransfer-alternative-without-uploading', 'is-peer-to-peer-file-sharing-safe', 'how-to-compress-a-video-for-email'],
    content: [
      'The usual way to send a large file has two waits. First you upload it to a website, then the other person downloads it. A direct transfer has one: the file leaves your device and arrives on theirs.',
      'You need two things for that. Both of you must be online at the same time, and both must keep a page open until the file has arrived.',
    ],
    sections: [
      {
        heading: 'Send the file in three steps',
        body: [
          'Open File Sharing and choose your files, up to 100 at a time. Press Get a code.',
          'Send the link to the other person, or read them the six letters and numbers. The code works once and stops working after 10 minutes if nobody uses it.',
          'They open the page, enter the code and accept the files. Keep both pages open until the progress bar is full.',
        ],
        links: [{ label: 'Share files without uploading', href: '/share-files' }],
      },
      {
        heading: 'For files over 1 GB',
        body: [
          'Ask the person who receives the file to use Chrome or Edge on a computer and to choose "Accept into a folder". The file is then written to the disk while it arrives.',
          'In other browsers and on phones, the file is held in memory until it is saved. Files over about 1 GB can fail there.',
          'An interrupted file starts again from the beginning. Plug in laptops, keep phones unlocked, and send several smaller files instead of one ZIP if you can. Files that have already arrived are safe if the connection drops.',
        ],
      },
      {
        heading: 'How long will it take?',
        body: [
          'On the same Wi-Fi, the files usually stay inside your own network, so your internet plan does not matter.',
          'Over the internet, the slower side sets the pace, and that is often the upload speed of the sender. As a rough guide, 1 GB takes about 7 minutes at 20 Mbit/s and about 1.5 minutes at 100 Mbit/s.',
        ],
      },
      {
        heading: 'When a cloud link is the better choice',
        body: [
          'Use a cloud drive or a transfer service if the other person is asleep, if many people need the file, or if your network blocks direct connections. Some office, school, hotel and mobile networks do.',
          'If the file is only a little too big for email, make it smaller instead. A video often shrinks a lot without looking much different.',
        ],
        links: [
          { label: 'Compress a video', href: '/video-compressor' },
          { label: 'Compress a PDF', href: '/tools/compress-pdf' },
        ],
      },
    ],
    faqs: [
      { question: 'What is the largest file I can send?', answer: 'We set no limit. In practice, files over about 1 GB can fail unless the receiving computer uses Chrome or Edge and saves straight into a folder. The receiving device also needs enough free space.' },
      { question: 'Can I close the page after I send the link?', answer: 'No. The file comes from your device, so your page has to stay open until the transfer is finished.' },
      { question: 'Does the other person need an account?', answer: 'No. Neither of you needs an account or an app, only a browser.' },
      { question: 'Can I send a whole folder?', answer: 'Choose the files inside the folder, up to 100 at a time, or make a ZIP of the folder first and send that.' },
    ],
  },
  {
    ...SHARED,
    slug: 'wetransfer-alternative-without-uploading',
    title: 'A WeTransfer Alternative Without Uploading',
    seoTitle: 'WeTransfer Alternative Without Uploading | PDFKitFree',
    excerpt: 'WeTransfer keeps your files online for a few days. Direct sharing sends them straight to the other device. Compare limits, privacy and speed, and pick one.',
    readTime: '4 min read',
    category: 'Comparisons',
    relatedToolSlugs: ['share-files', 'video-compressor', 'compress-image'],
    relatedPostSlugs: ['google-drive-vs-peer-to-peer-file-sharing', 'how-to-send-large-files-without-uploading'],
    content: [
      'WeTransfer and direct sharing solve the same problem in opposite ways. WeTransfer stores a copy of your file and gives you a link. Direct sharing stores nothing and connects the two devices.',
      'Neither is better every time. It depends on whether you are both online now.',
    ],
    sections: [
      {
        heading: 'WeTransfer and direct sharing compared',
        body: ['The WeTransfer limits are for its free plan, as listed on its own help pages in December 2026. They can change.'],
        table: {
          head: ['', 'File Sharing (PDFKitFree)', 'WeTransfer, free plan'],
          rows: [
            ['Where the file goes', 'Straight to the other device', 'To WeTransfer\'s servers, then to the other person'],
            ['Limits', 'None set by us, 100 files at a time. Over about 1 GB, use Chrome or Edge and save into a folder', '3 GB and 10 transfers in 30 days'],
            ['How long it is available', 'Only while both pages are open', '3 days'],
            ['Account to send', 'No', 'Yes, a free one'],
            ['Account to receive', 'No', 'No'],
            ['Both online at once', 'Yes', 'No'],
            ['Several recipients', 'One device per code', 'Yes, with one link'],
          ],
        },
        links: [{ label: 'Share files without uploading', href: '/share-files' }],
      },
      {
        heading: 'Choose direct sharing when',
        body: [
          'You are both online, for example on a call or in the same room.',
          'You do not want a copy of the file on a company\'s server.',
          'You move files between your own phone and computer and do not want to upload them just to download them again.',
          'You have already used up the free 3 GB for this month.',
        ],
      },
      {
        heading: 'Choose WeTransfer when',
        body: [
          'The other person will download the file later, or lives in a very different time zone.',
          'Several people need the same file.',
          'One of you is on a strict office or school network. Direct connections can be blocked there, and we do not pass files through a relay server.',
        ],
      },
    ],
    faqs: [
      { question: 'Is there a free WeTransfer alternative without a sign-up?', answer: 'Yes. Our File Sharing page needs no account on either side. Both people have to be online at the same time.' },
      { question: 'Is direct sharing faster than WeTransfer?', answer: 'Often, because the file moves once instead of being uploaded and then downloaded. On the same Wi-Fi the difference is largest. Over the internet, the upload speed of the sender is usually the limit for both.' },
      { question: 'Are my files stored anywhere?', answer: 'Not by us. They go from browser to browser over an encrypted connection. Our server only helps the two browsers find each other.' },
      { question: 'Is PDFKitFree connected to WeTransfer?', answer: 'No. WeTransfer is a separate company and its name belongs to its owner. We mention it only to compare.' },
    ],
  },
  {
    ...SHARED,
    slug: 'google-drive-vs-peer-to-peer-file-sharing',
    title: 'Google Drive or Peer to Peer: Which Should You Use to Send a File?',
    seoTitle: 'Google Drive vs Peer to Peer File Sharing | PDFKitFree',
    excerpt: 'Google Drive stores your file online, peer to peer sends it straight to the other device. Compare storage, privacy and speed, and when to use each.',
    readTime: '4 min read',
    category: 'Comparisons',
    relatedToolSlugs: ['share-files', 'compress-pdf', 'compress-image', 'video-compressor'],
    relatedPostSlugs: ['wetransfer-alternative-without-uploading', 'is-peer-to-peer-file-sharing-safe'],
    content: [
      'Google Drive is made for keeping files and working on them together. Many people also use it to hand over a single file, and for that it can be the long way round: upload, set the permission, copy the link, download, and later remember to delete it.',
      'Peer to peer sharing only does the handing over. Nothing is left online afterwards.',
    ],
    sections: [
      {
        heading: 'The differences at a glance',
        body: ['Google\'s numbers are for a free personal account, as listed on its help pages in December 2026.'],
        table: {
          head: ['', 'File Sharing (PDFKitFree)', 'Google Drive, free'],
          rows: [
            ['Where the file goes', 'Straight to the other device', 'To Google\'s servers, where it stays until you delete it'],
            ['Storage', 'Uses none', 'Up to 15 GB, shared with Gmail and Google Photos'],
            ['Account to send', 'No', 'Yes, a Google Account'],
            ['Both online at once', 'Yes', 'No'],
            ['Download it again later', 'No', 'Yes'],
            ['Edit together', 'No', 'Yes'],
            ['Stop sharing', 'Close the page', 'Change the permission or delete the file'],
          ],
        },
      },
      {
        heading: 'Send it peer to peer when',
        body: [
          'Your Drive is nearly full. A long phone video can take up a good part of the free 15 GB.',
          'It is a one-time handover, such as holiday photos for a friend or a contract for a colleague on the same call.',
          'You are moving something from your phone to a computer where you do not want to sign in.',
        ],
        links: [{ label: 'Send files without uploading', href: '/share-files' }],
      },
      {
        heading: 'Keep using Google Drive when',
        body: [
          'You want a backup, or people need the file for weeks.',
          'You are not online at the same time.',
          'A group needs the newest version. A file sent peer to peer is a copy, so later changes do not reach the other person.',
        ],
      },
      {
        heading: 'A tip for shared links',
        body: [
          'If you do share a file from Drive, check the access setting. "Anyone with the link" means that everybody who gets the link can open the file, including people it was forwarded to. For private papers, add the person by email address instead.',
        ],
      },
    ],
    faqs: [
      { question: 'Can I send files without Google Drive storage?', answer: 'Yes. A direct transfer uses no online storage at all. The receiving device needs enough free space for the files.' },
      { question: 'Does the other person need a Google Account?', answer: 'Not for our page, only a browser. For Google Drive it depends on how you share the file.' },
      { question: 'Is peer to peer more private than Google Drive?', answer: 'No company stores a copy of the file, which removes one risk. On the other hand, the two devices can see each other\'s network address. Both methods encrypt the file while it travels.' },
    ],
  },
  {
    ...SHARED,
    slug: 'how-to-send-files-from-android-to-iphone',
    title: 'How to Send Files from Android to iPhone',
    seoTitle: 'How to Send Files from Android to iPhone | PDFKitFree',
    excerpt: 'Four free ways to send photos, videos and documents from Android to iPhone or back: Quick Share with AirDrop, the browser, a cloud link and chat apps.',
    readTime: '4 min read',
    category: 'Tutorials',
    relatedToolSlugs: ['share-files', 'heic-to-jpg', 'video-compressor', 'compress-image'],
    relatedPostSlugs: ['airdrop-alternative-for-android-and-windows', 'how-to-send-files-from-phone-to-pc-without-cable', 'how-to-convert-heic-to-jpg'],
    content: [
      'For years there was no easy way between the two. That has changed for newer Android phones, which can now send straight to AirDrop. For all others there are still simple free ways.',
    ],
    sections: [
      {
        heading: '1. Quick Share to AirDrop, on supported phones',
        body: [
          'Google lists the phones that can do this. In December 2026 they include recent Pixel and Samsung Galaxy S and Z models, and some phones from other makers. It depends on the country too.',
          'On the iPhone, open Control Center, hold the AirDrop icon and choose "Everyone for 10 Minutes". On the Android phone, select the files, open Quick Share and pick the iPhone. On a Samsung phone, first turn on "Share with Apple devices" in the Quick Share settings.',
          'Both phones must be close to each other, with Bluetooth and Wi-Fi on. If your phone supports it, this is the easiest way.',
        ],
      },
      {
        heading: '2. In the browser, without an app',
        body: [
          'Open File Sharing on the phone that has the files, choose them and get a code. Scan the QR code with the other phone, accept the files and save them.',
          'The phones do not have to be near each other, and the files are not uploaded to our server. Keep both screens unlocked and both pages open.',
          'So far we have tested the page with the browser engine used by Chrome and Edge, not with Safari on an iPhone. Send one small photo first to see if it works for you.',
        ],
        links: [{ label: 'Share files between two phones', href: '/share-files' }],
      },
      {
        heading: '3. A cloud link',
        body: [
          'Upload the files to Google Drive, OneDrive or a similar service and send the link. It is slower and uses your storage, but it works on every phone and the other person can download the files later.',
        ],
      },
      {
        heading: '4. Chat apps, for a few pictures',
        body: [
          'WhatsApp, Telegram and others work on both phones. Many of them make photos and videos smaller. If you want the original quality, attach the picture as a document or file.',
        ],
      },
      {
        heading: 'Sending from iPhone to Android',
        body: [
          'All four ways work in this direction as well. iPhones often save photos as HEIC, which some older Android phones and Windows PCs cannot open. Convert those to JPG.',
        ],
        links: [{ label: 'HEIC to JPG', href: '/heic-to-jpg' }],
      },
    ],
    faqs: [
      { question: 'Can Android use AirDrop?', answer: 'Some newer Android phones can send to and receive from AirDrop through Quick Share. Look for the setting in Quick Share, or check Google\'s list of supported phones.' },
      { question: 'How do I send a large video from Android to iPhone?', answer: 'Use Quick Share with AirDrop if your phone supports it. If not, use a cloud link for videos over about 1 GB, because phone browsers can run out of memory with files that big.' },
      { question: 'Will the photos lose quality?', answer: 'Not with Quick Share, AirDrop or our page. The other phone gets the same file. Chat apps often compress pictures.' },
    ],
  },
  {
    ...SHARED,
    slug: 'how-to-transfer-files-from-pc-to-pc',
    title: 'How to Transfer Files from PC to PC Without a USB Stick',
    seoTitle: 'Transfer Files from PC to PC Without USB | PDFKitFree',
    excerpt: 'Move files between two computers over Wi-Fi or the internet, without a USB stick, cable or program. Steps for Windows, Mac and Linux in the browser.',
    readTime: '3 min read',
    category: 'Tutorials',
    relatedToolSlugs: ['share-files', 'compress-pdf', 'file-hash'],
    relatedPostSlugs: ['how-to-send-files-from-phone-to-pc-without-cable', 'how-to-send-large-files-without-uploading'],
    content: [
      'Two computers next to each other, and no USB stick in the drawer. If both are online and have a browser, you can move the files directly.',
      'The page works the same on every system, so it does not matter if one is a Windows PC and the other a Mac or a Linux laptop.',
    ],
    sections: [
      {
        heading: 'Transfer the files',
        body: [
          'On the computer that has the files, open File Sharing, drag the files onto the page and press Get a code.',
          'On the other computer, open the same page and type the code. It works once and lasts 10 minutes if nobody uses it.',
          'Accept the files. In Chrome and Edge, choose "Accept into a folder" so that they are written straight to the disk. This is the safest choice for large files.',
        ],
        links: [{ label: 'Open File Sharing', href: '/share-files' }],
      },
      {
        heading: 'Make it as fast as possible',
        body: [
          'Connect both computers to the same router. The files then usually stay inside your own network and your internet speed does not matter.',
          'A network cable is faster and steadier than Wi-Fi. If you only have Wi-Fi, move closer to the router and stop other downloads.',
          'Turn off sleep mode for the time of the transfer, because a sleeping computer drops the connection.',
        ],
      },
      {
        heading: 'Moving to a new computer?',
        body: [
          'For a whole user account with thousands of files, use an external drive or the backup of your system. Our page sends up to 100 files at a time and does not keep folders, so it suits documents, photos and single large files better.',
        ],
      },
      {
        heading: 'Did the file arrive complete?',
        body: [
          'Open it once before you delete the original. If you want to be certain, calculate the SHA-256 checksum on both computers. If the two values are the same, the files are identical.',
        ],
        links: [{ label: 'Check a file hash', href: '/file-hash' }],
      },
    ],
    faqs: [
      { question: 'Do both computers have to be on the same Wi-Fi?', answer: 'No, but it is the fastest and most reliable option. Over the internet it works as long as both networks allow direct connections.' },
      { question: 'Do I have to install a program?', answer: 'No. A browser on both computers is enough.' },
      { question: 'The computers do not connect. What can I do?', answer: 'Turn off any VPN, put both on the same network and get a new code. Office and school networks sometimes block direct connections. A phone hotspot for both computers usually helps.' },
    ],
  },
  {
    ...SHARED,
    slug: 'is-peer-to-peer-file-sharing-safe',
    title: 'Is Peer to Peer File Sharing Safe?',
    seoTitle: 'Is Peer to Peer File Sharing Safe? | PDFKitFree',
    excerpt: 'Peer to peer has a bad name because of torrents. What a direct browser transfer really does, who can see your file, and five habits that keep you safe.',
    readTime: '4 min read',
    category: 'Security',
    relatedToolSlugs: ['share-files', 'protect-pdf', 'file-hash'],
    relatedPostSlugs: ['how-to-send-large-files-without-uploading', 'google-drive-vs-peer-to-peer-file-sharing'],
    content: [
      'Peer to peer means only one thing: two devices talk to each other without a server in the middle holding the data. Whether that is safe depends on who is at the other end.',
    ],
    sections: [
      {
        heading: 'Not the same as torrents',
        body: [
          'In a torrent network, a file is offered to everybody, and strangers download pieces of it from each other. Your address is visible to all of them, and nobody checks what the file contains.',
          'A direct transfer has exactly two sides, connected by a code that one person gave to the other. Nothing is listed, and nobody can search for your files.',
        ],
      },
      {
        heading: 'Who can see what',
        body: [
          'The file: only the two devices. Browsers encrypt this kind of connection (WebRTC) by default, so your Wi-Fi provider sees that data is moving, but not what it is.',
          'Our server: it introduces the two browsers. For that it holds technical connection details, including network addresses, which are deleted once the devices connect. It does not get your files or their names.',
          'The other person: technically, they can find out your IP address, as in many video calls. Public servers run by Cloudflare and Google are asked for that address as well, but they do not see your files.',
        ],
        links: [{ label: 'Share files from device to device', href: '/share-files' }],
      },
      {
        heading: 'Five safe habits',
        body: [
          'Give the code only to the person who should have the files. Whoever enters it first is connected.',
          'Accept files only from people you know, and read the list of names before you accept.',
          'Be careful with programs and scripts, such as .exe, .msi or .bat files. A direct transfer does not scan for viruses, so let your own antivirus check them.',
          'Put a password on a sensitive PDF before you send it, and tell the other person the password in a different way.',
          'If you are using someone else\'s computer, delete the files from its download folder when you are done.',
        ],
        links: [{ label: 'Protect a PDF with a password', href: '/tools/protect-pdf' }],
      },
    ],
    faqs: [
      { question: 'Is peer to peer file sharing legal?', answer: 'The technology is legal in most countries. What matters is what you send. Your own photos and documents are fine, copies of films or music that you have no right to share are not.' },
      { question: 'Can someone guess my code?', answer: 'It is very unlikely. The code has six letters and numbers, works once, and stops working after 10 minutes if nobody uses it. The number of tries from one network is limited too.' },
      { question: 'Can a file I receive contain a virus?', answer: 'Yes, as with any other way of getting a file. Accept files only from people you trust and scan programs before you open them.' },
      { question: 'Does a VPN help?', answer: 'It can hide your home address from the other device, but it can also stop the two devices from connecting. If a transfer does not start, try without the VPN.' },
    ],
  },
];
