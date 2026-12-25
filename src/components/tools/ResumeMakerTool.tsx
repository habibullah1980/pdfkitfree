'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Camera, Download, Loader2, Plus, Trash2 } from 'lucide-react';
import { canvasToBlob, decodeImage } from '@/lib/image-decode';
import { IMAGE_ACCEPT, downloadBlob, looksLikeImage } from '@/lib/image-save';
import { missingMessage, type FlowResult, type Paper } from '@/lib/pdf-flow';
import {
  EXAMPLE_RESUME,
  RESUME_COLORS,
  RESUME_STYLES,
  emptyEntry,
  emptyResume,
  restoreResume,
  resumeHasText,
  resumeToPdf,
  type ResumeData,
  type ResumeEntry,
  type ResumeStyle,
} from '@/lib/resume';
import { PdfPreview } from '@/components/tools/PdfPreview';
import { Notice, card, chip, field, label, primaryButton, secondaryButton } from '@/components/tools/ToolUi';

const DRAFT_KEY = 'pdfkitfree-resume-draft';
const PHOTO_SIDE = 480;

/** The middle of the picture as a square JPG. Portraits keep more of the top, where the face is. */
async function squarePhoto(file: File): Promise<Uint8Array> {
  const img = await decodeImage(file);
  try {
    const side = Math.min(img.width, img.height);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = PHOTO_SIDE;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Your browser blocked image editing.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, PHOTO_SIDE, PHOTO_SIDE);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img.source, (img.width - side) / 2, (img.height - side) / 4, side, side, 0, 0, PHOTO_SIDE, PHOTO_SIDE);
    return new Uint8Array(await (await canvasToBlob(canvas, 'image/jpeg', 0.9)).arrayBuffer());
  } finally {
    img.close();
  }
}

interface TextProps {
  id: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
}

function Text({ id, name, value, onChange, rows, placeholder, type = 'text', autoComplete }: TextProps) {
  return (
    <div>
      <label htmlFor={id} className={label}>{name}</label>
      {rows ? (
        <textarea id={id} rows={rows} className={`${field} resize-y`} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} type={type} autoComplete={autoComplete} className={field} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-2xl border-[1.5px] border-[#ECEBF8] p-4 sm:p-5">
      <legend className="px-2 text-lg font-bold text-ink">{title}</legend>
      <div className="space-y-4">{children}</div>
    </fieldset>
  );
}

interface EntriesProps {
  id: 'jobs' | 'education';
  names: { title: string; place: string; details: string; add: string; detailsHint: string };
  list: ResumeEntry[];
  onChange: (list: ResumeEntry[]) => void;
}

function Entries({ id, names, list, onChange }: EntriesProps) {
  const set = (i: number, part: Partial<ResumeEntry>) => onChange(list.map((e, n) => (n === i ? { ...e, ...part } : e)));
  return (
    <>
      {list.map((e, i) => (
        <div key={i} className="space-y-4 border-b border-slate-100 pb-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Text id={`${id}-${i}-title`} name={names.title} value={e.title} onChange={(title) => set(i, { title })} />
            <Text id={`${id}-${i}-place`} name={names.place} value={e.place} onChange={(place) => set(i, { place })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Text id={`${id}-${i}-start`} name="From" placeholder="Mar 2022" value={e.start} onChange={(start) => set(i, { start })} />
            <Text id={`${id}-${i}-end`} name="To" placeholder="Present" value={e.end} onChange={(end) => set(i, { end })} />
            <Text id={`${id}-${i}-location`} name="City" value={e.location} onChange={(location) => set(i, { location })} />
          </div>
          <Text id={`${id}-${i}-details`} name={names.details} rows={3} placeholder={names.detailsHint} value={e.details} onChange={(details) => set(i, { details })} />
          <button type="button" onClick={() => onChange(list.filter((_, n) => n !== i))} className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-red-700 hover:underline">
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove this one
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...list, emptyEntry()])} className={secondaryButton}>
        <Plus className="h-4 w-4" aria-hidden="true" /> {names.add}
      </button>
    </>
  );
}

export function ResumeMakerTool() {
  const photoRef = useRef<HTMLInputElement>(null);
  const [data, setData] = useState<ResumeData>(emptyResume);
  const [loaded, setLoaded] = useState(false);
  const [example, setExample] = useState(false);
  const [style, setStyle] = useState<ResumeStyle>('modern');
  const [color, setColor] = useState(RESUME_COLORS[0]);
  const [paper, setPaper] = useState<Paper>('a4');
  const [photo, setPhoto] = useState<Uint8Array | null>(null);
  const [result, setResult] = useState<FlowResult | null>(null);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  // The draft stays in this browser, so a closed tab does not lose the work.
  useEffect(() => {
    try {
      const saved = restoreResume(JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null'));
      if (saved) setData(saved);
    } catch {
      // No storage, for example in a private window: the form simply starts empty.
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded || example) return;
    try {
      if (resumeHasText(data)) localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
      else localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Same as above.
    }
  }, [data, loaded, example]);

  const shown = example ? EXAMPLE_RESUME : data;
  const hasName = Boolean(shown.name.trim());

  // The preview is the real PDF, made again shortly after the last change.
  useEffect(() => {
    if (!hasName) {
      setResult(null);
      setError(null);
      return;
    }
    let stale = false;
    setWorking(true);
    const timer = setTimeout(async () => {
      try {
        const next = await resumeToPdf(shown, { style, color, paper, photo });
        if (stale) return;
        setResult(next);
        setError(null);
      } catch (e) {
        if (stale) return;
        setResult(null);
        setError((e as Error).message);
      }
      setWorking(false);
    }, 600);
    return () => {
      stale = true;
      clearTimeout(timer);
      setWorking(false);
    };
  }, [shown, hasName, style, color, paper, photo]);

  const set = (part: Partial<ResumeData>) => setData((d) => ({ ...d, ...part }));

  const choosePhoto = async (f: File | undefined) => {
    if (photoRef.current) photoRef.current.value = '';
    if (!f) return;
    try {
      if (!looksLikeImage(f)) throw new Error('This is not a picture. Choose a JPG, PNG, WebP or HEIC file.');
      setPhoto(await squarePhoto(f));
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const clearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 4000);
      return;
    }
    setData(emptyResume());
    setPhoto(null);
    setConfirmClear(false);
  };

  const warning = result && missingMessage(result.missing);
  const fileName = `${shown.name.trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '-') || 'my'}-resume.pdf`;

  return (
    <div className={card}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          {example ? (
            <div className="rounded-2xl bg-brand-50 p-5">
              <p className="font-bold text-ink">This is an example with made-up details.</p>
              <p className="mt-1 text-sm text-ink-soft">What you typed yourself is still here.</p>
              <button type="button" onClick={() => setExample(false)} className={`${primaryButton} mt-4`}>Back to my resume</button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-ink-muted">Only your name is required. Empty parts are left out.</p>
                <button type="button" onClick={() => setExample(true)} className={secondaryButton}>See an example</button>
              </div>
              <Section title="About you">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Text id="rm-name" name="Full name" autoComplete="name" value={data.name} onChange={(name) => set({ name })} />
                  <Text id="rm-headline" name="Job title you want" value={data.headline} onChange={(headline) => set({ headline })} />
                  <Text id="rm-email" name="Email" type="email" autoComplete="email" value={data.email} onChange={(email) => set({ email })} />
                  <Text id="rm-phone" name="Phone" type="tel" autoComplete="tel" value={data.phone} onChange={(phone) => set({ phone })} />
                </div>
                <Text id="rm-location" name="City and country" value={data.location} onChange={(location) => set({ location })} />
                <Text id="rm-links" name="Links, one per line" rows={2} placeholder="linkedin.com/in/yourname" value={data.links} onChange={(links) => set({ links })} />
                <Text id="rm-summary" name="Short profile" rows={4} placeholder="Two or three sentences: what you do, your experience and what you are looking for." value={data.summary} onChange={(summary) => set({ summary })} />
                <div className="flex flex-wrap items-center gap-3">
                  <button type="button" onClick={() => photoRef.current?.click()} className={secondaryButton}>
                    <Camera className="h-4 w-4" aria-hidden="true" /> {photo ? 'Change photo' : 'Add a photo (optional)'}
                  </button>
                  {photo && <button type="button" onClick={() => setPhoto(null)} className="min-h-[44px] text-sm font-bold text-red-700 hover:underline">Remove photo</button>}
                  <input ref={photoRef} type="file" accept={IMAGE_ACCEPT} className="sr-only" tabIndex={-1} aria-label="Choose a photo" onChange={(e) => void choosePhoto(e.target.files?.[0])} />
                </div>
              </Section>
              <Section title="Experience">
                <Entries
                  id="jobs"
                  list={data.jobs}
                  onChange={(jobs) => set({ jobs })}
                  names={{ title: 'Job title', place: 'Company', details: 'What you did, one point per line', add: 'Add a job', detailsHint: 'Raised sales by 15% in one year' }}
                />
              </Section>
              <Section title="Education">
                <Entries
                  id="education"
                  list={data.education}
                  onChange={(education) => set({ education })}
                  names={{ title: 'Degree or course', place: 'School', details: 'Details, one point per line (optional)', add: 'Add a school', detailsHint: 'Final grade, thesis or main subjects' }}
                />
              </Section>
              <Section title="Skills and languages">
                <Text id="rm-skills" name="Skills, separated by commas" rows={3} placeholder="Excel, Project planning, First aid" value={data.skills} onChange={(skills) => set({ skills })} />
                <Text id="rm-languages" name="Languages" placeholder="English (fluent), Urdu (native)" value={data.languages} onChange={(languages) => set({ languages })} />
              </Section>
              <Section title="Anything else">
                {data.extra.map((s, i) => (
                  <div key={i} className="space-y-4 border-b border-slate-100 pb-5">
                    <Text id={`extra-${i}-title`} name="Heading" placeholder="Certificates, Projects, Volunteering…" value={s.title} onChange={(title) => set({ extra: data.extra.map((x, n) => (n === i ? { ...x, title } : x)) })} />
                    <Text id={`extra-${i}-body`} name="Items, one per line" rows={3} value={s.body} onChange={(body) => set({ extra: data.extra.map((x, n) => (n === i ? { ...x, body } : x)) })} />
                    <button type="button" onClick={() => set({ extra: data.extra.filter((_, n) => n !== i) })} className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-red-700 hover:underline">
                      <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove this one
                    </button>
                  </div>
                ))}
                <button type="button" onClick={() => set({ extra: [...data.extra, { title: '', body: '' }] })} className={secondaryButton}>
                  <Plus className="h-4 w-4" aria-hidden="true" /> Add a section
                </button>
              </Section>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" onClick={clearAll} className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-red-700 hover:underline">
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> {confirmClear ? 'Press again to delete everything' : 'Clear the form'}
                </button>
                <p className="text-sm text-ink-muted">Your text is kept in this browser only. Clear it on a shared computer.</p>
              </div>
            </>
          )}
        </div>

        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="space-y-4">
            <fieldset>
              <legend className="mb-2 text-sm font-bold text-ink">Design</legend>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(RESUME_STYLES) as ResumeStyle[]).map((id) => (
                  <button key={id} type="button" aria-pressed={style === id} title={RESUME_STYLES[id].hint} onClick={() => setStyle(id)} className={chip(style === id)}>
                    {RESUME_STYLES[id].label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-sm text-ink-muted">{RESUME_STYLES[style].hint}</p>
            </fieldset>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <fieldset>
                <legend className="mb-2 text-sm font-bold text-ink">Colour</legend>
                <div className="flex gap-1">
                  {RESUME_COLORS.map((c, i) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={['Indigo', 'Teal', 'Red', 'Brown', 'Black'][i]}
                      aria-pressed={color === c}
                      onClick={() => setColor(c)}
                      className={`flex h-11 w-11 items-center justify-center rounded-full border-2 ${color === c ? 'border-brand-600' : 'border-transparent'}`}
                    >
                      <span className="h-7 w-7 rounded-full" style={{ backgroundColor: c }} />
                    </button>
                  ))}
                </div>
              </fieldset>
              <div>
                <label htmlFor="rm-paper" className={label}>Paper</label>
                <select id="rm-paper" className={field} value={paper} onChange={(e) => setPaper(e.target.value as Paper)}>
                  <option value="a4">A4</option>
                  <option value="letter">US Letter</option>
                </select>
              </div>
            </div>
          </div>

          {error && <Notice>{error}</Notice>}
          {warning && <Notice warning>{warning}</Notice>}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!result || working}
              onClick={() => result && downloadBlob(new Blob([result.bytes as BlobPart], { type: 'application/pdf' }), fileName)}
              className={primaryButton}
            >
              {working ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Download className="h-5 w-5" aria-hidden="true" />} Download PDF
            </button>
            <p className="text-sm font-semibold text-ink-soft" role="status">
              {result && !working ? `${result.pages} ${result.pages === 1 ? 'page' : 'pages'}` : ''}
            </p>
          </div>
          <div className="mt-5 rounded-2xl bg-slate-50 p-4">
            {result ? <PdfPreview bytes={result.bytes} /> : <p className="px-6 py-20 text-center text-sm text-ink-muted">Type your name and your resume shows here.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
