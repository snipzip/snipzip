for (const gallery of document.querySelectorAll('.option-guide')) {
  const tabs = gallery.querySelectorAll('.option-tabs button');
  if (!tabs.length) continue;
  const frames = gallery.querySelectorAll('.option-frame');
  const trigger = gallery.querySelector('.option-trigger');
  function select(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-pressed', String(i === index));
      frames[i].hidden = i !== index;
    });
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => select(i);
    tab.onkeydown = event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      select(1-i);
      tabs[1-i].focus({preventScroll:true});
    };
  });
  if (trigger) trigger.onclick = () => {
    select(1);
    tabs[1].focus({preventScroll:true});
  };
  select(0);
  if (trigger) trigger.hidden = false;
  gallery.querySelector('.option-tabs').hidden = false;
}
