// Set the palette before the stylesheet loads, including on a local file URL.
(() => {
  const system = matchMedia('(prefers-color-scheme: dark)');
  const key = 'snipzip-appearance';
  let choice = 'system';
  let control;

  function apply(value) {
    choice = ['light', 'dark'].includes(value) ? value : 'system';
    const dark = choice === 'dark' || (choice === 'system' && system.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    if (control) control.querySelector('input[value="' + choice + '"]').checked = true;
  }

  let stored;
  try { stored = localStorage.getItem(key); } catch { /* Storage is optional. */ }
  apply(stored);
  system.addEventListener('change', () => apply(choice));
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(event.newValue);
  });
  document.addEventListener('DOMContentLoaded', () => {
    control = document.querySelector('#appearance');
    apply(choice);
    control.hidden = false;
    control.addEventListener('change', event => {
      apply(event.target.value);
      try { localStorage.setItem(key, choice); } catch { /* Keep this tab's choice. */ }
    });
  });
})();
