import { Metadata } from 'next';
import { ShareFilesTool } from '@/components/tools/ShareFilesTool';
import { SizeLanding } from '@/components/landing/SizeLanding';
import { SITE_CONFIG } from '@/lib/site-config';

const PATH = '/share-files';
const title = 'Share Files Free: Peer to Peer File Sharing | PDFKitFree';
const description =
  'Free peer to peer file sharing. Sharing files takes 3 easy steps: choose, scan a QR code or type a code, save. Phone to PC, no app, no upload to our server.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['share file', 'share files', 'sharing files', 'file sharing', 'peer to peer file sharing', 'share files between devices', 'send files from phone to pc', 'p2p file sharing', 'share files without uploading', 'transfer files over wifi', 'send large files free'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function ShareFilesPage() {
  return (
    <SizeLanding
      heading="File Sharing Between Devices, Peer to Peer"
      intro="Share a file, or up to 100 files at a time, without an app. Send photos, videos, PDFs or any other file from phone to PC, or between any two devices, in three easy steps. Connect them with a short code or QR code, and the files go straight from browser to browser."
      path={PATH}
      privacyNote="Files are not uploaded to our server"
      breadcrumbs={[{ label: 'All tools', href: '/all-tools' }, { label: 'File sharing' }]}
      shareNote="free, and files go straight from one device to the other"
      stepsTitle="Sharing files in 3 easy steps"
      steps={[
        ['Choose your files', 'Add them on the device that has them, then press Get a code.'],
        ['Connect the other device', 'Scan the QR code with its camera, or open this page there and type the code.'],
        ['Accept and save', 'The other device sees the file list, accepts it and saves the files. Keep both pages open until it is done.'],
      ]}
      advice={[
        {
          heading: 'What peer to peer file sharing means',
          paragraphs: [
            'With email, chat apps and cloud drives, your file is first copied to a company\'s server, and the other person downloads it from there. Peer to peer skips that copy: the two devices connect to each other and the file goes directly from one to the other.',
            'This is not a torrent site. Nothing is listed or made public, and there is nothing to search. A transfer happens only between two devices that were connected with your code, and the person receiving has to accept the files first.',
            'Files arrive exactly as they were sent. Photos and videos are not compressed on the way, as many chat apps do.',
          ],
        },
        {
          heading: 'Sharing files between phone, PC and other people',
          paragraphs: [
            'Phone to PC: open this page on the phone, choose your photos or documents and get a code. Then open the same page on the computer and type the code.',
            'PC to phone: choose the files on the computer and scan the QR code with the phone camera. The page opens and connects by itself.',
            'PC to PC, or to someone in another place: send them the link with the code, or read the code out on a call. Both of you need to be online at the same moment.',
          ],
        },
        {
          heading: 'When it works best, and when it does not',
          paragraphs: [
            'On the same Wi-Fi, files usually travel inside your own network, so speed depends on your Wi-Fi and not on your internet plan. Over the internet, the slower of the two connections sets the pace. That is often the upload speed of the sender.',
            'Some office, school, hotel and mobile networks block direct connections between devices. We do not pass files through a relay server, so on those networks the two devices may not connect. Using the same Wi-Fi or a phone hotspot usually solves it.',
            'Both pages must stay open, and phones should stay unlocked. If the connection drops, files that already arrived are safe, but an unfinished file has to be sent again from the start.',
          ],
        },
      ]}
      faqs={[
        {
          q: 'How do I share a file without an app?',
          a: 'Open this page on both devices. On the first one, choose your files and press Get a code. On the second one, scan the QR code or type the code, then accept the files and save them. Keep both pages open until it is done.',
        },
        {
          q: 'Is this file sharing tool free?',
          a: 'Yes, and you do not need an account. You can send up to 100 files at a time.',
        },
        {
          q: 'Is sharing files here private, or are they uploaded to your server?',
          a: 'They are not uploaded. The files go from one browser to the other over an encrypted connection. Our server only helps the two browsers find each other. For that it holds technical connection details, including the network addresses of both devices, which are deleted once they connect. It never gets your files or their names.',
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
          a: 'It is built for that, and there is no app to install. So far we have tested it with the browser engine used by Chrome and Edge, so choose one of those where you can. On an iPhone, or in Safari or Firefox, send one small file first to check that it works for you.',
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
      guide={[
        { href: '/blog/how-to-send-files-from-phone-to-pc-without-cable', label: 'How to send files from phone to PC without a cable' },
        { href: '/blog/airdrop-alternative-for-android-and-windows', label: 'AirDrop alternatives for Android and Windows' },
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
