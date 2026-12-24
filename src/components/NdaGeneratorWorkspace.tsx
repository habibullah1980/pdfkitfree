'use client';

import React, { useState, useMemo } from 'react';
import { agreementToPdf } from '@/lib/nda-files';
import { NDA_ROLES, PERPETUAL, buildNdaText, type NdaKind } from '@/lib/nda-templates';
import { SharedSignerWorkspace } from './SharedSignerWorkspace';
import { 
  Download, 
  ArrowRight, 
  AlertCircle, 
  Edit3, 
  FileCheck2, 
  Building2, 
  Scale, 
  Loader2
} from 'lucide-react';

/** Small grey line at the top of each generated page. */
const PDF_HEADER = 'NDA TEMPLATE • CREATED WITH PDFKITFREE';

const NDA_NAMES: Record<NdaKind, string> = { mutual: 'Mutual', unilateral: 'One-Way', employee: 'Employee' };

/** Sample second party, swapped with the template type while it has not been edited. */
const SAMPLE_COMPANY = {
  receivingCompany: 'Beta Ventures Capital LLC',
  receivingSigner: 'David Miller',
  receivingTitle: 'Managing Partner',
  receivingAddress: '740 Madison Ave, Floor 18, New York, NY 10065',
  purpose: 'Evaluating a potential strategic business relationship, technology integration, and prospective investment opportunity.',
};
const SAMPLE_EMPLOYEE: typeof SAMPLE_COMPANY = {
  receivingCompany: 'Jordan Lee',
  receivingSigner: '',
  receivingTitle: 'Product Designer',
  receivingAddress: '12 Oak Street, Oakland, CA 94607',
  purpose: '',
};

interface NdaFormState {
  ndaType: NdaKind;
  disclosingCompany: string;
  disclosingSigner: string;
  disclosingTitle: string;
  disclosingAddress: string;
  receivingCompany: string;
  receivingSigner: string;
  receivingTitle: string;
  receivingAddress: string;
  effectiveDate: string;
  duration: string;
  purpose: string;
  jurisdiction: string;
  includeNonSolicitation: boolean;
  includeInjunctiveRelief: boolean;
}

function withType(form: NdaFormState, ndaType: NdaKind): NdaFormState {
  if (ndaType === form.ndaType) return form;
  const [from, to] = ndaType === 'employee' ? [SAMPLE_COMPANY, SAMPLE_EMPLOYEE] : [SAMPLE_EMPLOYEE, SAMPLE_COMPANY];
  const next = { ...form, ndaType };
  for (const key of Object.keys(from) as (keyof typeof SAMPLE_COMPANY)[]) {
    if (next[key] === from[key]) next[key] = to[key];
  }
  // Many places limit this clause for employees, so it has to be chosen on purpose.
  if (ndaType === 'employee') next.includeNonSolicitation = false;
  return next;
}

export function NdaGeneratorWorkspace({ initialType = 'mutual' }: { initialType?: NdaKind }) {
  const [form, setForm] = useState<NdaFormState>(() =>
    withType(
      {
        ndaType: 'mutual',
        disclosingCompany: 'Acme Software Solutions Inc.',
        disclosingSigner: 'Alex Mercer',
        disclosingTitle: 'Chief Executive Officer',
        disclosingAddress: '500 Tech Blvd, Suite 300, San Francisco, CA 94105',
        ...SAMPLE_COMPANY,
        effectiveDate: new Date().toISOString().split('T')[0],
        duration: '2 Years',
        jurisdiction: 'State of Delaware',
        includeNonSolicitation: true,
        includeInjunctiveRelief: true,
      },
      initialType
    )
  );
  const roles = NDA_ROLES[form.ndaType];
  const isEmployee = form.ndaType === 'employee';

  // Custom editable text override
  const [isCustomEditing, setIsCustomEditing] = useState<boolean>(false);
  const [customAgreementText, setCustomAgreementText] = useState<string>('');

  // Transition to Signing workflow
  const [generatedPdfBuffer, setGeneratedPdfBuffer] = useState<ArrayBuffer | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [isPreparingSign, setIsPreparingSign] = useState<boolean>(false);

  // Generate agreement text
  const defaultAgreementText = useMemo(
    () =>
      buildNdaText(form.ndaType, {
        first: { name: form.disclosingCompany, address: form.disclosingAddress, signer: form.disclosingSigner, title: form.disclosingTitle },
        second: { name: form.receivingCompany, address: form.receivingAddress, signer: form.receivingSigner, title: form.receivingTitle },
        date: form.effectiveDate,
        purpose: form.purpose,
        duration: form.duration,
        law: form.jurisdiction.replace(/^(State|Province) of/, 'the $&'),
        nonSolicitation: form.includeNonSolicitation,
        injunctiveRelief: form.includeInjunctiveRelief,
      }),
    [form]
  );

  const activeText = isCustomEditing ? customAgreementText : defaultAgreementText;

  const createPdfDocument = () => agreementToPdf(activeText, 'letter', PDF_HEADER);

  // Direct Download PDF
  const handleExportPdf = async () => {
    setIsExporting(true);
    try {
      const pdfBytes = await createPdfDocument();
      const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${form.ndaType}-nda-${form.disclosingCompany.replace(/\s+/g, '-').toLowerCase()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error generating PDF:', err);
      alert('Failed to generate PDF agreement.');
    } finally {
      setIsExporting(false);
    }
  };

  // Transition to Signing Workflow
  const handleProceedToSign = async () => {
    setIsPreparingSign(true);
    try {
      const pdfBytes = await createPdfDocument();
      setGeneratedPdfBuffer(pdfBytes.buffer as ArrayBuffer);
    } catch (err) {
      console.error('Error preparing PDF for sign:', err);
      alert('Failed to prepare document for signing.');
    } finally {
      setIsPreparingSign(false);
    }
  };

  if (generatedPdfBuffer) {
    return (
      <SharedSignerWorkspace
        pdfArrayBuffer={generatedPdfBuffer}
        documentTitle={`${NDA_NAMES[form.ndaType]} NDA — ${form.disclosingCompany}`}
        fileName={`${form.ndaType}-nda.pdf`}
        documentType="generated"
        disclosingParty={form.disclosingCompany}
        receivingParty={form.receivingCompany}
        onReset={() => setGeneratedPdfBuffer(null)}
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Template Type Selector */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-slate-50">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Choose NDA Template Type</h3>
          <p className="text-xs text-slate-500">
            One side shares, both sides share, or an employee agreement.
          </p>
        </div>

        <div className="flex flex-wrap rounded-lg border border-slate-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setForm((prev) => withType(prev, 'mutual'))}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition ${
              form.ndaType === 'mutual'
                ? 'bg-brand-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Mutual NDA (Bilateral)
          </button>
          <button
            type="button"
            onClick={() => setForm((prev) => withType(prev, 'unilateral'))}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition ${
              form.ndaType === 'unilateral'
                ? 'bg-brand-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            One-Way NDA (Unilateral)
          </button>
          <button
            type="button"
            onClick={() => setForm((prev) => withType(prev, 'employee'))}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition ${
              form.ndaType === 'employee'
                ? 'bg-brand-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Employee NDA
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Controls Column */}
        <div className="lg:col-span-5 space-y-5">
          {/* Disclosing Party Section */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <Building2 className="h-4 w-4 text-brand-600" />
              <span>{roles.first}</span>
            </h4>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                Company / Entity Name
              </label>
              <input
                type="text"
                value={form.disclosingCompany}
                onChange={(e) => setForm({ ...form, disclosingCompany: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                  Representative Name
                </label>
                <input
                  type="text"
                  value={form.disclosingSigner}
                  onChange={(e) => setForm({ ...form, disclosingSigner: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                  Representative Title
                </label>
                <input
                  type="text"
                  value={form.disclosingTitle}
                  onChange={(e) => setForm({ ...form, disclosingTitle: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                Street Address &amp; Jurisdiction
              </label>
              <input
                type="text"
                value={form.disclosingAddress}
                onChange={(e) => setForm({ ...form, disclosingAddress: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Receiving Party Section */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <Building2 className="h-4 w-4 text-teal-600" />
              <span>{roles.second}</span>
            </h4>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                {isEmployee ? 'Full Name' : 'Company / Entity Name'}
              </label>
              <input
                type="text"
                value={form.receivingCompany}
                onChange={(e) => setForm({ ...form, receivingCompany: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div className={isEmployee ? '' : 'grid grid-cols-2 gap-2'}>
              <div className={isEmployee ? 'hidden' : ''}>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                  Representative Name
                </label>
                <input
                  type="text"
                  value={form.receivingSigner}
                  onChange={(e) => setForm({ ...form, receivingSigner: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                  {isEmployee ? 'Job Title' : 'Representative Title'}
                </label>
                <input
                  type="text"
                  value={form.receivingTitle}
                  onChange={(e) => setForm({ ...form, receivingTitle: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                Street Address &amp; Jurisdiction
              </label>
              <input
                type="text"
                value={form.receivingAddress}
                onChange={(e) => setForm({ ...form, receivingAddress: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Agreement Terms */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <Scale className="h-4 w-4 text-brand-600" />
              <span>Agreement Terms &amp; Jurisdiction</span>
            </h4>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                  Effective Date
                </label>
                <input
                  type="date"
                  value={form.effectiveDate}
                  onChange={(e) => setForm({ ...form, effectiveDate: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                  Confidentiality Term
                </label>
                <select
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none"
                >
                  <option value="1 Year">1 Year</option>
                  <option value="2 Years">2 Years</option>
                  <option value="3 Years">3 Years</option>
                  <option value="5 Years">5 Years</option>
                  <option value={PERPETUAL}>Perpetual</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                Governing Law / Jurisdiction
              </label>
              <select
                value={form.jurisdiction}
                onChange={(e) => setForm({ ...form, jurisdiction: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs text-slate-900 focus:border-brand-500 focus:outline-none"
              >
                <option value="State of Delaware">State of Delaware</option>
                <option value="State of California">State of California</option>
                <option value="State of New York">State of New York</option>
                <option value="State of Texas">State of Texas</option>
                <option value="England and Wales">England and Wales</option>
                <option value="Province of Ontario, Canada">Ontario, Canada</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                {isEmployee ? 'What the Employee Will Have Access To (optional)' : 'Purpose of Disclosure'}
              </label>
              <textarea
                rows={2}
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                className="w-full rounded-md border border-slate-300 p-2 text-xs text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div className="pt-1 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={form.includeNonSolicitation}
                  onChange={(e) => setForm({ ...form, includeNonSolicitation: e.target.checked })}
                  className="rounded text-brand-600 focus:ring-brand-500"
                />
                <span>Include Non-Solicitation Clause (12 Months)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={form.includeInjunctiveRelief}
                  onChange={(e) => setForm({ ...form, includeInjunctiveRelief: e.target.checked })}
                  className="rounded text-brand-600 focus:ring-brand-500"
                />
                <span>Include Injunctive Relief Clause</span>
              </label>
            </div>
          </div>
        </div>

        {/* Agreement Preview & Actions Column */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <FileCheck2 className="h-4 w-4 text-brand-600" />
              <span>Agreement Preview &amp; Editor</span>
            </h4>

            <button
              type="button"
              onClick={() => {
                if (!isCustomEditing) {
                  setCustomAgreementText(defaultAgreementText);
                }
                setIsCustomEditing(!isCustomEditing);
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>{isCustomEditing ? 'Switch to Form View' : 'Edit Agreement Text Directly'}</span>
            </button>
          </div>

          {/* Legal Disclaimer Alert */}
          <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-[11px] text-amber-900 flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <p>
              <strong>Legal Disclaimer:</strong> This agreement template is provided for general business informational and preparation purposes only and does not constitute formal legal advice. Contract requirements and enforceability vary across jurisdictions. You should consult a licensed attorney for custom legal counsel.
            </p>
          </div>

          {/* Text preview box */}
          <div className="rounded-xl border border-slate-300 bg-white p-5 shadow-sm max-h-[500px] overflow-y-auto">
            {isCustomEditing ? (
              <textarea
                rows={22}
                value={customAgreementText}
                onChange={(e) => setCustomAgreementText(e.target.value)}
                className="w-full font-mono text-xs text-slate-800 bg-slate-50/70 p-3 rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500 leading-relaxed"
              />
            ) : (
              <pre className="font-serif text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                {defaultAgreementText}
              </pre>
            )}
          </div>

          {/* Actions Bar */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={isExporting}
              onClick={handleExportPdf}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-xs transition disabled:opacity-50"
            >
              {isExporting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Exporting PDF...</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Export Agreement as PDF</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isPreparingSign}
              onClick={handleProceedToSign}
              className="inline-flex items-center gap-2 rounded-full bg-teal-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow hover:bg-teal-700 transition disabled:opacity-50"
            >
              {isPreparingSign ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Loading Signer...</span>
                </>
              ) : (
                <>
                  <span>Continue to eSign Document</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
