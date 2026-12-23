(() => {
  const directory = document.querySelector('.guide-directory');
  const controls = document.querySelector('.view-choice');
  const buttons = [...controls.querySelectorAll('button')];
  function display(mode) {
    directory.dataset.view = mode;
    buttons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.view === mode)));
  }
  let mode = 'gallery';
  try {
    if (localStorage.getItem('snipzip-guide-view') === 'table') mode = 'table';
  } catch {}
  display(mode);
  for (const button of buttons) button.onclick = () => {
    display(button.dataset.view);
    try { localStorage.setItem('snipzip-guide-view',button.dataset.view); } catch {}
  };
  controls.hidden = false;
})();
