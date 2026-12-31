import { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ToolJsonLd } from '@/components/landing/ToolJsonLd';
import { VideoCompressorTool } from '@/components/VideoCompressorTool';
import { VIDEO_SIZE_TARGETS } from '@/lib/size-targets';
import { VIDEO_UPLOAD_ANSWER } from '@/lib/video-privacy';
import { 
  ShieldCheck, 
  Cpu, 
  Lock, 
  Zap, 
  HelpCircle, 
  ArrowRight, 
  FileCheck, 
  CheckCircle2 
} from 'lucide-react';

export const metadata: Metadata = {
  title: { absolute: 'Video Compressor – Compress Video Online Free | PDFKitFree' },
  description:
    'Compress video online for free, with no watermark or sign-up. Make MP4, MOV and WebM files smaller for email and chat. Most videos stay on your device.',
  alternates: {
    canonical: '/video-compressor',
  },
  openGraph: {
    title: 'Video Compressor – Compress Video Online Free | PDFKitFree',
    description:
      'Shrink MP4, MOV and WebM videos with no watermark. Most videos are compressed in your browser.',
    url: 'https://www.pdfkitfree.online/video-compressor',
    type: 'website',
  },
};

export default function VideoCompressorPage() {
  const faqs = [
    {
      q: 'Is my video uploaded?',
      a: VIDEO_UPLOAD_ANSWER,
    },
    {
      q: 'How do I compress a video for free?',
      a: 'Choose your video on this page, pick Small File, Balanced or High Quality, and press "Compress Video Now". Then download the smaller file. There is no watermark and no account.',
    },
    {
      q: 'Can I compress a video without losing quality?',
      a: 'All normal video compression removes some detail, but the loss can be hard to see. Start with High Quality at the original resolution. If the file is still too big, go down one resolution step before you choose a lower preset.',
    },
    {
      q: 'How long does it take?',
      a: 'About as long as the video plays, because your browser records a smaller copy while it runs. A three minute clip takes about three minutes. Keep the tab open and in front until it is done.',
    },
    {
      q: 'Which video formats work?',
      a: 'MP4, MOV and WebM files work in most browsers. MKV, AVI, WMV and some HEVC videos often cannot be opened by a browser, so those are converted on our server and must be 4 MB or smaller.',
    },
    {
      q: 'Will I get an MP4 file?',
      a: 'Usually, if you choose MP4. Some browsers, such as Firefox, may not be able to record MP4 and will save a WebM file instead. If you need MP4, use a current version of Chrome, Edge or Safari.',
    },
    {
      q: 'Is there a file size limit?',
      a: 'We do not set a limit for videos that your browser can open. Very long or 4K videos depend on the memory and speed of your device, so trim them first if your browser struggles.',
    },
    {
      q: 'Why did my video not get smaller?',
      a: 'It was probably compressed well already, which is common for videos saved from chat apps. Choose a lower resolution or the Small File preset, or keep the original.',
    },
  ];

  return (
    <div className="py-12 bg-white min-h-screen">
      <ToolJsonLd
        name="Video Compressor"
        path="/video-compressor"
        description="Free online video compressor for MP4, MOV and WebM files, with no watermark."
        applicationCategory="MultimediaApplication"
        faqs={faqs}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Video Compressor' }]} />

        {/* Hero Section */}
        <div className="max-w-4xl mx-auto text-center pt-2 pb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-800 mb-4 shadow-sm">
            <ShieldCheck className="h-4 w-4 text-teal-600" />
            <span>Most videos are compressed on your device</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Free Online <span className="text-brand-600">Video Compressor</span>
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Compress video online for free and make MP4, MOV and WebM files small enough for email, chat apps and uploads. No watermark and no sign-up.
          </p>
        </div>

        <nav aria-label="Compress to a size" className="mb-6 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold text-slate-600">Need an exact size?</span>
          {VIDEO_SIZE_TARGETS.filter((t) => ['8mb', '10mb', '20mb', '25mb', '50mb'].includes(t.slug)).map((t) => (
            <Link key={t.slug} href={`/compress-video-to/${t.slug}`} className="rounded-full bg-brand-50 px-3 py-1.5 font-bold text-brand-700 hover:bg-brand-100">
              Under {t.label}
            </Link>
          ))}
        </nav>

        {/* Interactive Video Compressor Component */}
        <div className="mb-16">
          <VideoCompressorTool />
        </div>

        {/* Value Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-12 border-t border-b border-slate-200 my-12">
          <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600 mb-4">
              <Lock className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Private for Most Videos</h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              Videos your browser can open stay on your device. Small files it cannot open, up to 4 MB, are converted on our server and deleted right after.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 mb-4">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">No Watermark, No Account</h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              Your video is saved without a logo or added frames. You do not have to sign up or install an app to use it.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600 mb-4">
              <Cpu className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Choose Quality and Resolution</h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              Pick Small File, Balanced or High Quality, and keep the resolution or lower it to 1080p, 720p, 480p or 360p. You see an estimated size first.
            </p>
          </div>
        </div>

        {/* Step-by-Step Instructions */}
        <section className="py-12">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              How to Compress a Video Online for Free
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Three steps, with nothing to install.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white font-bold text-sm mb-4">
                1
              </span>
              <h4 className="font-bold text-slate-900 text-sm">Select Your Video</h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Drag and drop your MP4, MOV, or WebM clip into the upload box. Review original resolution, duration, and file size.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white font-bold text-sm mb-4">
                2
              </span>
              <h4 className="font-bold text-slate-900 text-sm">Choose Compression Settings</h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Pick a preset (Small File, Balanced, or High Quality) and adjust target resolution (such as 720p HD or 480p SD).
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white font-bold text-sm mb-4">
                3
              </span>
              <h4 className="font-bold text-slate-900 text-sm">Process & Download</h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Click &quot;Compress Video Now&quot;. Once processing completes, inspect the preview and download your reduced video file.
              </p>
            </div>
          </div>
        </section>

        {/* What stays on the device, and when it does not */}
        <section className="mx-auto max-w-4xl py-8">
          <h2 className="text-2xl font-bold text-slate-900">Can I compress a video without uploading it?</h2>
          <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-700">
            <p>
              Yes, if your browser can play it. That covers most MP4, MOV and WebM files from phones, cameras and screen
              recorders. The browser plays the video and records a smaller copy on your own device, so there is no upload
              to wait for.
            </p>
            <p>
              There is one exception. If your browser cannot open or finish a video, and the file is 4 MB or smaller, it is
              sent to our server, converted and deleted right after. A file over 4 MB is never sent.
            </p>
            <p>
              The price of staying on your device is time: a five minute video takes about five minutes. For a long
              recording, trim it first.
            </p>
          </div>
        </section>

        {/* Which settings to use, with links to related tools */}
        <section className="mx-auto max-w-4xl py-8">
          <h2 className="text-2xl font-bold text-slate-900">Which settings should I choose?</h2>
          <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-700">
            <p>
              <strong>Email and chat:</strong> choose Small File at 720p. One minute comes to about 7 MB. If there is a
              fixed limit, use an exact size page above, which works out the settings for you.
            </p>
            <p>
              <strong>Websites and sharing:</strong> Balanced at 1080p comes to about 21 MB per minute, or about 12 MB at
              720p.
            </p>
            <p>
              <strong>Slides and screen recordings:</strong> choose High Quality and keep the original resolution, so small
              text stays readable. One minute at 1080p comes to about 34 MB.
            </p>
            <p>
              Size grows with length, so cut the parts you do not need first. The result has up to 30 frames per second.
            </p>
          </div>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {[
              { href: '/tools/video-trimmer', label: 'Trim a video' },
              { href: '/tools/video-muter', label: 'Remove the sound' },
              { href: '/video-to-gif', label: 'Turn a clip into a GIF' },
              { href: '/share-files', label: 'Send the full video without uploading it' },
              { href: '/blog/how-to-compress-video-without-losing-quality', label: 'Guide: keep the quality' },
              { href: '/blog/how-to-compress-video-for-whatsapp', label: 'Guide: videos for WhatsApp' },
              { href: '/blog/how-to-compress-a-video-for-email', label: 'Guide: send a video by email' },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="font-bold text-brand-600 hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* FAQs Section */}
        <section className="py-12 border-t border-slate-100 max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 mb-2">
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Frequently Asked Questions</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              Video Compressor Q&amp;A
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-600 flex-shrink-0" />
                  <span>{faq.q}</span>
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 pl-6 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Related Free Tools Cross-Links */}
        <section className="my-12 rounded-2xl border border-brand-200 bg-gradient-to-r from-brand-50/70 to-teal-50/70 p-8 sm:p-10">
          <div className="max-w-3xl">
            <span className="inline-block rounded-md bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-800 mb-3">
              Explore More Free Utilities
            </span>
            <h3 className="text-2xl font-bold text-slate-900">
              Need to compress or sign PDF documents too?
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Our PDF tools are free too, and most of them work without an account.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/tools/compress-pdf"
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-brand-700"
              >
                <span>Compress PDF</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/tools/merge-pdf"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <span>Merge PDFs</span>
              </Link>
              <Link
                href="/nda-esign"
                className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300 bg-teal-50 px-4 py-2.5 text-xs font-semibold text-teal-900 hover:bg-teal-100"
              >
                <FileCheck className="h-3.5 w-3.5 text-teal-700" />
                <span>NDA &amp; eSign Hub</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
