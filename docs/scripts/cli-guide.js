(() => {
  for (const block of document.querySelectorAll('.terminal-example')) {
    const button = block.querySelector('button');
    const code = block.querySelector('code');
    button.hidden = false;
    let timer;
    button.onclick = async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = 'Copied ✓';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent = 'Press ⌘C';
      }
      timer = setTimeout(() => { button.textContent = 'Copy'; }, 2200);
    };
  }
})();
