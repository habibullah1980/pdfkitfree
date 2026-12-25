import { Metadata } from 'next';
import { ShareFilesTool } from '@/components/tools/ShareFilesTool';
import { SizeLanding } from '@/components/landing/SizeLanding';
import { SITE_CONFIG } from '@/lib/site-config';

const PATH = '/share-files';
const title = 'Share Files Between Devices Free, No App | PDFKitFree';
const description =
  'Send files from phone to PC, or to any device, with a short code or QR. Free peer-to-peer transfer in your browser. No app, no sign-up, no upload to our server.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['share files between devices', 'send files from phone to pc', 'p2p file sharing', 'peer to peer file transfer', 'transfer files over wifi', 'send large files free'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function ShareFilesPage() {
  return (
    <SizeLanding
      heading="Share Files Between Devices"
      intro="Send photos, videos, PDFs or any other file from one phone or computer to another. Connect the two with a short code or QR code, and the files go straight from browser to browser."
      path={PATH}
      privacyNote="Files are not uploaded to our server"
      breadcrumbs={[{ label: 'Text & document tools', href: '/text-tools' }, { label: 'Share files' }]}
      steps={[
        ['Choose your files', 'Add them on the device that has them, then press Get a code.'],
        ['Connect the other device', 'Scan the QR code with its camera, or open this page there and type the code.'],
        ['Accept and save', 'The other device sees the file list, accepts it and saves the files. Keep both pages open until it is done.'],
      ]}
      advice={{
        heading: 'When it works best, and when it does not',
        paragraphs: [
          'On the same Wi-Fi, files usually travel inside your own network, so speed depends on your Wi-Fi and not on your internet plan. Over the internet, the slower of the two connections sets the pace. That is often the upload speed of the sender.',
          'Some office, school, hotel and mobile networks block direct connections between devices. We do not pass files through a relay server, so on those networks the two devices may not connect. Using the same Wi-Fi or a phone hotspot usually solves it.',
          'Both pages must stay open, and phones should stay unlocked. If the connection drops, files that already arrived are safe, but an unfinished file has to be sent again from the start.',
        ],
      }}
      faqs={[
        {
          q: 'Are my files uploaded to your server?',
          a: 'No. The files go from one browser to the other over an encrypted connection. Our server only helps the two browsers find each other. For that it holds technical connection details, including the network addresses of both devices, which are deleted once they connect. It never gets your files or their names.',
        },
        {
          q: 'Do both devices need to be on the same Wi-Fi?',
          a: 'No. It also works between different networks and countries, as long as both networks allow direct connections. The same Wi-Fi is the fastest and most reliable option.',
        },
        {
          q: 'Is there a file size limit?',
          a: 'We set no limit on size, but the receiving device needs room. Normally the files are held by the browser until you save them, so files over about 1 GB can fail, most of all on phones. In Chrome and Edge on a computer, "Accept into a folder" writes them straight to disk and suits large files best.',
        },
        {
          q: 'Can I send files from an iPhone to a Windows PC or Android phone?',
          a: 'Yes. It needs a current browser on both devices, such as Safari, Chrome, Edge or Firefox. There is no app to install.',
        },
        {
          q: 'Who can use my code?',
          a: 'A code works once and for one device, and it stops working after 10 minutes if nobody uses it. Whoever enters it first gets connected, so only share it with the person who should get the files.',
        },
        {
          q: 'Can the other person see my IP address?',
          a: 'Technically, yes. A direct connection means the two devices know each other\'s network address, as with many video calls. Public servers run by Cloudflare and Google are asked for that address when you connect, but they do not see your files. Connect only with people you trust.',
        },
        {
          q: 'Can I send a file now and have it downloaded later?',
          a: 'No. Nothing is stored in between, so both devices have to be online at the same time. For later downloads, use a cloud storage service.',
        },
        {
          q: 'Can the other device send files back?',
          a: 'Yes. Once connected, either device can choose files and send them.',
        },
      ]}
      othersTitle="Make files smaller before you send them"
      others={[
        { href: '/video-compressor', label: 'Compress a video' },
        { href: '/compress-image', label: 'Compress images' },
        { href: '/tools/compress-pdf', label: 'Compress a PDF' },
        { href: '/heic-to-jpg', label: 'HEIC to JPG' },
        { href: '/qr-code-generator', label: 'QR code generator' },
      ]}
      ownLevel={{ href: '/all-tools', label: 'All tools' }}
    >
      <ShareFilesTool />
    </SizeLanding>
  );
}
