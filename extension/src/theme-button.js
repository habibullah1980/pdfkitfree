// The light/dark switch in the popup and on the tools page.
(function () {
  const button = document.getElementById('theme');
  const root = document.documentElement;
  function label() {
    const text = root.dataset.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    button.setAttribute('aria-label', text);
    button.title = text;
  }
  button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem('pdfkitfree_theme', root.dataset.theme);
    } catch {
      // Storage can be blocked; the switch still works while the page is open.
    }
    label();
  });
  label();
})();
