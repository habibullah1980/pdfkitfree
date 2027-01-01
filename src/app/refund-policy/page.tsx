import { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { REFUND_DAYS, SELLER_DESCRIPTION, SUPPORT_EMAIL } from '@/lib/legal';

const title = 'Refund Policy | PDFKitFree';
const description = `PDFKitFree Pro comes with a ${REFUND_DAYS}-day full refund, no reason needed. How to ask for your money back and how to cancel your plan.`;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/refund-policy' },
  openGraph: { title, description, url: 'https://www.pdfkitfree.online/refund-policy', type: 'website' },
};

const link = 'font-medium text-brand-600 hover:underline';
const heading = 'border-b pb-2 text-xl font-bold text-slate-900';

export default function RefundPolicyPage() {
  return (
    <div className="bg-white py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Refund Policy' }]} />
        <h1 className="mt-6 text-3xl font-extrabold text-slate-900">Refund Policy</h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: January 2027</p>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-700">
          <p className="text-base">
            You can get a full refund of any PDFKitFree Pro payment within {REFUND_DAYS} days of paying. You do not have to give a reason.
          </p>

          <section className="space-y-3">
            <h2 className={heading}>How to ask for a refund</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Go to{' '}
                <a href="https://paddle.net" target="_blank" rel="noopener noreferrer" className={link}>
                  paddle.net
                </a>
                , find your payment with the email address you paid with, and ask for a refund there.
              </li>
              <li>
                Or write to{' '}
                <a href={`mailto:${SUPPORT_EMAIL}`} className={link}>
                  {SUPPORT_EMAIL}
                </a>{' '}
                from that email address, and we will pass it on to Paddle.
              </li>
            </ul>
            <p>The money goes back to the payment method you used. Your bank decides how many days it takes to appear.</p>
          </section>

          <section className="space-y-3">
            <h2 className={heading}>Who handles your payment</h2>
            <p>
              Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders. Paddle
              provides all customer service inquiries and handles returns. The service itself is provided by {SELLER_DESCRIPTION}.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className={heading}>Cancelling your plan</h2>
            <p>
              Cancelling stops the next payment. You can do it at any time in{' '}
              <Link href="/settings?tab=billing" className={link}>
                Settings, under Billing
              </Link>
              , and you keep Pro until the end of the period you paid for.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className={heading}>Your legal rights</h2>
            <p>This policy is in addition to the rights the law in your country gives you. It does not take any of them away.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
