/* global chrome, TOOLS, searchTools */
const input = document.getElementById('q');
const browse = document.getElementById('browse');
const results = document.getElementById('results');
const list = document.getElementById('result-list');
const status = document.getElementById('status');
const themeButton = document.getElementById('theme');

function toolRow(tool) {
  // Every tool already has a row in the browse list; reuse its markup.
  const row = browse.querySelector(`.group a[data-id="${tool.id}"]`).cloneNode(true);
  const item = document.createElement('li');
  item.append(row);
  return item;
}

function render() {
  const query = input.value.trim();
  browse.hidden = query !== '';
  results.hidden = query === '';
  if (!query) {
    status.textContent = '';
    return;
  }
  const found = searchTools(TOOLS, query);
  list.replaceChildren(...found.map(toolRow));
  status.textContent =
    found.length === 0 ? `No tool matches “${query}”. Try a shorter word, such as “compress”.` : found.length === 1 ? '1 tool' : `${found.length} tools`;
  document.querySelector('main').scrollTop = 0;
}

function open(url, background) {
  chrome.tabs.create({ url, active: !background });
  if (!background) window.close();
}

input.addEventListener('input', render);

document.getElementById('search').addEventListener('submit', (event) => {
  event.preventDefault();
  const first = results.hidden ? null : list.querySelector('a');
  if (first) open(first.href, false);
});

// Down and up arrows move between the search box and the visible tools.
document.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  const stops = [input, ...document.querySelectorAll('main a, main summary')].filter((el) => el === input || el.checkVisibility());
  const at = stops.indexOf(document.activeElement);
  if (at === -1) return;
  const next = stops[at + (event.key === 'ArrowDown' ? 1 : -1)];
  if (!next) return;
  event.preventDefault();
  next.focus();
});

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="https:"]');
  if (!link) return;
  event.preventDefault();
  open(link.href, event.ctrlKey || event.metaKey);
});

function labelThemeButton() {
  const label = document.documentElement.dataset.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
  themeButton.setAttribute('aria-label', label);
  themeButton.title = label;
}

themeButton.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem('pdfkitfree_theme', next);
  } catch {
    // Storage can be blocked; the switch still works while the popup is open.
  }
  labelThemeButton();
});

labelThemeButton();
input.focus();
