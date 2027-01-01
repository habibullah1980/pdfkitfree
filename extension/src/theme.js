// Runs before first paint: the saved choice, otherwise the device setting.
(function () {
  let theme = null;
  try {
    theme = localStorage.getItem('pdfkitfree_theme');
  } catch {
    // Storage can be blocked; fall back to the device setting.
  }
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = theme;
})();
