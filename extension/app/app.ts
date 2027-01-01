import { compressImage, type CompressLevel, type CompressedImage } from '../../src/lib/image-compress';
import { formatBytes } from '../../src/lib/image-decode';
import { downloadBlob } from '../../src/lib/image-save';
import type { ScanPageSize } from '../../src/lib/phase2-tools';
import { ToolError, imagesToPdf, mergePdfs } from './operations';

interface Item {
  id: number;
  file: File;
  preview?: string;
  result?: CompressedImage;
  error?: string;
}

interface Tool {
  title: string;
  intro: string;
  accept: string;
  /** What the file's type must match. */
  type: RegExp;
  wrongType: string;
  addLabel: string;
  button: string;
  minFiles: number;
  /** Order matters for the PDFs, not for compressing. */
  ordered: boolean;
}

type ToolId = 'merge' | 'images' | 'compress';

const PICTURES = { accept: 'image/jpeg,image/png,image/webp', type: /^image\/(jpeg|png|webp)$/, wrongType: 'This tool takes JPG, PNG and WebP pictures.' };

const TOOLS: Record<ToolId, Tool> = {
  merge: {
    title: 'Merge PDF',
    intro: 'Join PDF files into one, in the order you choose.',
    accept: 'application/pdf',
    type: /^application\/pdf$/,
    wrongType: 'This tool takes PDF files.',
    addLabel: 'Choose PDF files',
    button: 'Merge PDFs',
    minFiles: 2,
    ordered: true,
  },
  images: {
    ...PICTURES,
    title: 'Images to PDF',
    intro: 'Turn pictures into one PDF, with a picture on each page.',
    addLabel: 'Choose pictures',
    button: 'Make PDF',
    minFiles: 1,
    ordered: true,
  },
  compress: {
    ...PICTURES,
    title: 'Compress image',
    intro: 'Make pictures smaller for email, forms and uploads.',
    addLabel: 'Choose pictures',
    button: 'Compress',
    minFiles: 1,
    ordered: false,
  },
};

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const input = $<HTMLInputElement>('files');
const drop = $('drop');
const list = $('list');
const run = $<HTMLButtonElement>('run');
const clear = $<HTMLButtonElement>('clear');
const save = $<HTMLButtonElement>('save');
const status = $('status');
const errorBox = $('error');
const rowTemplate = $<HTMLTemplateElement>('row');

const items: Record<ToolId, Item[]> = { merge: [], images: [], compress: [] };
/** Finished PDF of each tool, until its files or settings change. */
const finished: Partial<Record<ToolId, { blob: Blob; name: string }>> = {};
let current: ToolId = 'merge';
let nextId = 1;
let busy = false;

function show(text: string, error = '') {
  status.textContent = text;
  errorBox.textContent = error;
  errorBox.hidden = !error;
}

function dropResults(tool: ToolId) {
  delete finished[tool];
  for (const item of items[tool]) {
    delete item.result;
    delete item.error;
  }
}

function resultText(item: Item): string {
  if (item.error) return item.error;
  if (!item.result) return formatBytes(item.file.size);
  if (item.result.keptOriginal) return `${formatBytes(item.file.size)}, already as small as it gets`;
  const saved = Math.round((1 - item.result.blob.size / item.file.size) * 100);
  const change = saved >= 0 ? `${saved}% smaller` : `${-saved}% larger`;
  return `${formatBytes(item.file.size)} to ${formatBytes(item.result.blob.size)}, ${change}`;
}

function renderRow(item: Item, index: number): HTMLElement {
  const tool = TOOLS[current];
  const row = rowTemplate.content.firstElementChild!.cloneNode(true) as HTMLElement;
  const part = <T extends HTMLElement>(name: string) => row.querySelector(`[data-part="${name}"]`) as T;
  const picture = part<HTMLImageElement>('preview');
  if (item.preview) picture.src = item.preview;
  else picture.replaceWith(Object.assign(document.createElement('b'), { textContent: String(index + 1) }));
  part('name').textContent = item.file.name;
  part('info').textContent = resultText(item);
  part('info').classList.toggle('bad', Boolean(item.error));

  const action = (name: string, label: string, usable: boolean, visible: boolean, work: () => void) => {
    const button = part<HTMLButtonElement>(name);
    button.hidden = !visible;
    button.disabled = busy || !usable;
    button.title = label;
    button.setAttribute('aria-label', `${label}: ${item.file.name}`);
    button.addEventListener('click', work);
  };
  const move = (by: -1 | 1) => () => {
    const queue = items[current];
    queue.splice(index, 1);
    queue.splice(index + by, 0, item);
    dropResults(current);
    show('');
    render();
    // Keep the keyboard on the file that moved.
    const moved = list.children[index + by];
    const same = moved.querySelector<HTMLButtonElement>(`[data-part="${by < 0 ? 'up' : 'down'}"]`)!;
    (same.disabled ? moved.querySelector<HTMLButtonElement>('button:not(:disabled)')! : same).focus();
  };
  action('up', 'Move up', index > 0, tool.ordered, move(-1));
  action('down', 'Move down', index < items[current].length - 1, tool.ordered, move(1));
  action('download', 'Download', true, Boolean(item.result), () => downloadBlob(item.result!.blob, item.result!.name));
  action('remove', 'Remove', true, true, () => {
    if (item.preview) URL.revokeObjectURL(item.preview);
    items[current].splice(index, 1);
    if (tool.ordered) dropResults(current);
    show('');
    render();
    input.focus();
  });
  return row;
}

function render() {
  const tool = TOOLS[current];
  const queue = items[current];
  const done = finished[current];
  document.title = `${tool.title} | PDFKitFree`;
  $('title').textContent = tool.title;
  $('intro').textContent = tool.intro;
  $('add-label').textContent = queue.length ? 'Add more files' : tool.addLabel;
  input.accept = tool.accept;
  input.disabled = busy;
  drop.classList.toggle('small', queue.length > 0);
  list.replaceChildren(...queue.map(renderRow));
  $('page-size').hidden = current !== 'images';
  $('level').hidden = current !== 'compress';
  document.querySelectorAll<HTMLSelectElement>('select').forEach((select) => (select.disabled = busy));
  $('actions').hidden = queue.length === 0;
  run.textContent = tool.button;
  run.disabled = busy || queue.length < tool.minFiles;
  run.hidden = Boolean(done);
  clear.disabled = busy;
  save.hidden = !done;
  if (done) save.textContent = `Download ${done.name}`;
  document.querySelectorAll<HTMLAnchorElement>('nav a').forEach((link) => {
    if (link.hash === `#${current}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function add(files: File[]) {
  if (busy || files.length === 0) return;
  const tool = TOOLS[current];
  const good = files.filter((file) => tool.type.test(file.type));
  for (const file of good) {
    items[current].push({ id: nextId++, file, preview: tool.type.test('image/png') ? URL.createObjectURL(file) : undefined });
  }
  if (tool.ordered && good.length) dropResults(current);
  show(
    current === 'merge' && items.merge.length === 1 ? 'Add at least one more PDF.' : '',
    good.length < files.length ? `${tool.wrongType} ${files.length - good.length === 1 ? 'One file was' : 'Some files were'} skipped.` : ''
  );
  render();
}

async function work() {
  const tool = current;
  const queue = items[tool];
  const files = queue.map((item) => item.file);
  const progress = (text: string) => show(text);
  dropResults(tool);
  busy = true;
  show('Working…');
  render();
  try {
    if (tool === 'merge') {
      finished.merge = { blob: await mergePdfs(files, progress), name: 'merged.pdf' };
    } else if (tool === 'images') {
      const size = $<HTMLSelectElement>('page-size-value').value as ScanPageSize;
      finished.images = { blob: await imagesToPdf(files, size, progress), name: 'images.pdf' };
    } else {
      const level = $<HTMLSelectElement>('level-value').value as CompressLevel;
      for (const [index, item] of Array.from(queue.entries())) {
        progress(`Compressing ${index + 1} of ${queue.length}…`);
        try {
          item.result = await compressImage(item.file, { level, format: 'same', maxSide: null });
        } catch {
          item.error = 'This picture could not be opened. It may be damaged.';
        }
      }
    }
    const made = finished[tool];
    const results = queue.filter((item) => item.result).length;
    show(made ? `Done. Your PDF is ${formatBytes(made.blob.size)}.` : results ? 'Done. Download each picture from the list.' : '');
  } catch (error) {
    show('', error instanceof ToolError ? error.message : 'Something went wrong. The files may be too large for this browser.');
  } finally {
    busy = false;
    render();
    (save.hidden ? list.querySelector<HTMLElement>('[data-part="download"]:not([hidden])') : save)?.focus();
  }
}

function openTool() {
  if (busy) {
    // Files are still being worked on; stay on that tool.
    location.hash = current;
    return;
  }
  const wanted = location.hash.slice(1);
  current = wanted in TOOLS ? (wanted as ToolId) : 'merge';
  show('');
  render();
}

input.addEventListener('change', () => {
  add(Array.from(input.files ?? []));
  input.value = '';
});
run.addEventListener('click', work);
save.addEventListener('click', () => {
  const done = finished[current];
  if (done) downloadBlob(done.blob, done.name);
});
clear.addEventListener('click', () => {
  items[current].forEach((item) => item.preview && URL.revokeObjectURL(item.preview));
  items[current] = [];
  dropResults(current);
  show('');
  render();
  input.focus();
});
document.querySelectorAll('select').forEach((select) =>
  select.addEventListener('change', () => {
    dropResults(current);
    show('');
    render();
  })
);
// Files can be dropped anywhere on the page.
document.addEventListener('dragover', (event) => {
  event.preventDefault();
  drop.classList.add('over');
});
document.addEventListener('dragleave', (event) => {
  if (!event.relatedTarget) drop.classList.remove('over');
});
document.addEventListener('drop', (event) => {
  event.preventDefault();
  drop.classList.remove('over');
  add(Array.from(event.dataTransfer?.files ?? []));
});
window.addEventListener('hashchange', openTool);
openTool();
