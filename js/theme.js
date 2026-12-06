(() => {
  const root = document.documentElement;
  const storageKey = 'flowershop-theme';

  let savedTheme;
  try {
    savedTheme = localStorage.getItem(storageKey);
  } catch {
    // The theme can still be switched when storage is unavailable.
  }

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  let theme = savedTheme === 'light' || savedTheme === 'dark'
    ? savedTheme
    : prefersDark ? 'dark' : 'light';
  root.dataset.theme = theme;

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('.theme-toggle');
    if (!toggle) return;

    toggle.setAttribute('aria-pressed', String(theme === 'dark'));
    toggle.hidden = false;
    root.classList.add('theme-ready');

    toggle.addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = theme;
      toggle.setAttribute('aria-pressed', String(theme === 'dark'));

      try {
        localStorage.setItem(storageKey, theme);
      } catch {
        // Keep the selected theme for the current page.
      }
    });
  }, { once: true });
})();
