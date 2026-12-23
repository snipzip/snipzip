(() => {
  const gallery = document.querySelector('.edit-guide');
  const controls = gallery.querySelector('.edit-controls');
  const [prev,next,toggle] = controls.querySelectorAll('button');
  const frame = gallery.querySelector('.edit-frame');
  const image = frame.querySelector('img');
  const video = gallery.querySelector('video');
  const steps = [
    ['edit-noedits','Open the assets folder',49],
    ['edit-remove','Remove app-icon-84.webp',49],
    ['renaming','Edit the filename',51.8],
    ['edit-remove-rename','Confirm app-icon-64.png',54.6],
    ['edit-remove-rename-new','Add new-app-icon.png',54.6]
  ];
  let index = 0;
  function show(i) {
    index = Math.max(0, Math.min(i, steps.length - 1));
    const [file,label,row] = steps[index];
    video.pause();
    video.hidden = true;
    frame.hidden = false;
    frame.href = '../../assets/tour/' + file + '.webp';
    image.alt = label + ' in new_project.zip. Open full screenshot.';
    image.src = frame.href;
    frame.style.setProperty('--row', row + '%');
    frame.classList.toggle('highlight', index > 0);
    controls.querySelector('span').textContent = (index+1) + ' / ' + steps.length + ' · ' + label;
    prev.disabled = !index;
    next.disabled = index === steps.length - 1;
    toggle.textContent = '▶ Watch video';
  }
  prev.onclick = () => show(index-1);
  next.onclick = () => show(index+1);
  controls.onkeydown = event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(index + (event.key === 'ArrowLeft' ? -1 : 1));
    if (event.target.disabled) (prev.disabled ? next : prev).focus();
  };
  toggle.onclick = () => {
    if (!video.hidden) return show(index);
    frame.hidden = true;
    video.hidden = false;
    prev.disabled = next.disabled = false;
    controls.querySelector('span').textContent = 'Editing new_project.zip';
    toggle.textContent = 'Show steps';
    video.play().catch(() => {});
  };
  show(0);
  controls.hidden = false;
})();
