const themeKey = 'mastering-neuroscience-theme';
let savedTheme: string | null = null;
try {
  savedTheme = localStorage.getItem(themeKey);
} catch {
  // The system theme still applies when storage is unavailable.
}
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
document.documentElement.dataset.theme = savedTheme === 'dark' || savedTheme === 'light'
  ? savedTheme
  : systemTheme.matches ? 'dark' : 'light';

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector<HTMLButtonElement>('#theme-toggle');
  if (!toggle) return;

  function updateLabel() {
    const dark = document.documentElement.dataset.theme === 'dark';
    toggle!.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    toggle!.setAttribute('aria-pressed', String(dark));
  }

  updateLabel();
  toggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    savedTheme = next;
    try {
      localStorage.setItem(themeKey, next);
    } catch {
      // The selection remains active for the current page.
    }
    updateLabel();
  });
  systemTheme.addEventListener('change', ({ matches }) => {
    if (savedTheme === 'dark' || savedTheme === 'light') return;
    document.documentElement.dataset.theme = matches ? 'dark' : 'light';
    updateLabel();
  });
});
