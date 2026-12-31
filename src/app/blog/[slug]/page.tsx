import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { BLOG_POSTS, getBlogPostBySlug } from '@/lib/blog-data';
import { getToolBySlug, getToolPagePath } from '@/lib/platform-tools';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CompareTable } from '@/components/landing/CompareTable';
import { Calendar, Clock, User, ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';

interface ArticlePageProps {
  params: {
    slug: string;
  };
}

function relatedToolHref(slug: string): string {
  const tool = getToolBySlug(slug);
  return tool ? getToolPagePath(tool) : `/tools/${slug}`;
}

function relatedToolLabel(slug: string): string {
  return getToolBySlug(slug)?.navLabel ?? slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({
    slug: post.slug,
  }));
}

export function generateMetadata({ params }: ArticlePageProps): Metadata {
  const post = getBlogPostBySlug(params.slug);
  if (!post) {
    return {
      title: 'Article Not Found',
    };
  }

  const seoTitle = post.seoTitle || `${post.title} | PDFKitFree`;

  return {
    title: { absolute: seoTitle },
    description: post.excerpt,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      title: seoTitle,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.date,
      ...(post.updated ? { modifiedTime: post.updated } : {}),
      authors: [post.author],
      url: `https://www.pdfkitfree.online/blog/${post.slug}`,
    },
  };
}

export default function ArticleTemplatePage({ params }: ArticlePageProps) {
  const post = getBlogPostBySlug(params.slug);

  if (!post) {
    notFound();
  }

  // Schema.org Article structured data
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: {
      '@type': 'Organization',
      name: post.author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'PDFKitFree',
      url: 'https://www.pdfkitfree.online',
    },
  };

  const relatedPosts = (post.relatedPostSlugs ?? []).map((s) => getBlogPostBySlug(s)).filter((p): p is NonNullable<typeof p> => Boolean(p));

  // Schema.org FAQ structured data if present
  const faqJsonLd = post.faqs && post.faqs.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: post.faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  } : null;

  return (
    <div className="py-12 bg-white min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: 'Blog', href: '/blog' },
            { label: post.title },
          ]}
        />

        {/* Article Header */}
        <header className="mb-10 pt-4">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-brand-600 mb-3">
            <span className="rounded-full bg-brand-50 px-3 py-1">
              {post.category}
            </span>
            <span className="text-slate-400">•</span>
            <span className="flex items-center gap-1 text-slate-500 font-normal">
              <Calendar className="h-3.5 w-3.5" />
              {post.updated ? `Updated ${post.updated}` : post.date}
            </span>
            <span className="text-slate-400">•</span>
            <span className="flex items-center gap-1 text-slate-500 font-normal">
              <Clock className="h-3.5 w-3.5" />
              {post.readTime}
            </span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl leading-tight">
            {post.title}
          </h1>

          <div className="mt-6 flex items-center gap-3 border-t border-b border-slate-100 py-3 text-xs text-slate-600">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700">
              <User className="h-4 w-4" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">{post.author}</p>
              <p className="text-slate-500">Security & Document Engineering</p>
            </div>
          </div>
        </header>

        {/* Lead Excerpt */}
        <div className="rounded-xl border border-brand-100 bg-brand-50/50 p-6 mb-10 text-base text-slate-700 leading-relaxed font-medium">
          {post.excerpt}
        </div>

        {/* Intro Paragraphs */}
        <div className="space-y-6 text-base text-slate-800 leading-relaxed">
          {post.content.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        {/* Structured Sections */}
        {post.sections && post.sections.length > 0 && (
          <div className="mt-12 space-y-10">
            {post.sections.map((section, sIdx) => (
              <section key={sIdx} className="space-y-4">
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {section.heading}
                </h2>
                {section.body.map((p, pIdx) => (
                  <p key={pIdx} className="text-base text-slate-700 leading-relaxed">
                    {p}
                  </p>
                ))}
                {section.table && <CompareTable {...section.table} label={section.heading} />}
                {section.links && (
                  <ul className="flex flex-wrap gap-x-6 gap-y-2">
                    {section.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="font-bold text-brand-600 hover:underline">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        )}

        {/* Frequently Asked Questions */}
        {post.faqs && post.faqs.length > 0 && (
          <div className="mt-16 border-t border-slate-200 pt-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {post.faqs.map((faq, fIdx) => (
                <div key={fIdx} className="rounded-xl border border-slate-200 bg-slate-50/60 p-5">
                  <h3 className="font-semibold text-slate-900 text-base">{faq.question}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Contextual Tool CTA */}
        <div className="mt-16 rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50/70 to-teal-50/50 p-8 sm:p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-700 mb-4">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">
            Ready to use {post.primaryToolName}?
          </h3>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
            {post.ctaText ??
              'Process your PDF documents directly inside your browser with complete confidentiality, zero server uploads, and no subscription required.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              href={post.primaryToolHref ?? `/tools/${post.primaryToolSlug}`}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-brand-700 transition"
            >
              <span>Launch {post.primaryToolName}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {post.relatedToolSlugs && post.relatedToolSlugs.length > 0 && (
            <div className="mt-6 pt-6 border-t border-brand-100">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Related tools
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {post.relatedToolSlugs.map((rSlug) => (
                  <Link
                    key={rSlug}
                    href={relatedToolHref(rSlug)}
                    className="inline-block rounded-md bg-white border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-brand-500 hover:text-brand-600 transition"
                  >
                    {relatedToolLabel(rSlug)}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {relatedPosts.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold text-slate-900">Related guides</h2>
            <ul className="mt-4 space-y-2">
              {relatedPosts.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="font-semibold text-brand-600 hover:underline">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Back Link */}
        <div className="mt-10 pt-6 border-t border-slate-200">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to all articles</span>
          </Link>
        </div>
      </article>
    </div>
  );
}
