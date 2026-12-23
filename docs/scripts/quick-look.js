const scene = document.querySelector('#quick-look');
const space = document.querySelector('#space');
const preview = document.querySelector('#preview');
const image = preview.querySelector('img');
const dismiss = document.querySelector('#close');
const compact = matchMedia('(max-width:760px)');
const finder = scene.querySelector('.finder');
const items = [...finder.querySelectorAll('button')];
let folder = finder.querySelector('[aria-pressed="true"]')?.dataset.item === 'folder';
function selectItem(button) {
  folder = button.dataset.item === 'folder';
  items.forEach(item => {
    item.classList.toggle('selected', item === button);
    item.setAttribute('aria-pressed', String(item === button));
  });
  const path = (scene.dataset.root || '') + 'assets/tour/quicklook' + button.dataset.item;
  image.alt = folder ? 'Quick Look lists 17 items in the new_project folder.' :
    'Quick Look in new_project.zip with styles.css.zip expanded.';
  image.srcset = path + '-800.webp 800w, ' + path + '-1440.webp 1440w, ' + path + '.webp 1884w';
  image.src = scene.querySelector('.expand').href = path + '.webp';
  updateCopy();
}
const isOpen = () => space.getAttribute('aria-expanded') === 'true';

function updateCopy() {
  const title = scene.querySelector('h2');
  const hint = scene.querySelector('.hint');
  if (space.hidden) {
    title.textContent = 'Quick Look';
    hint.textContent = 'Choose a sample in Finder.';
    return;
  }
  title.textContent = isOpen() ? (folder ? 'Inside the folder' : 'Inside the archive') :
    compact.matches ? 'Try Quick Look' : 'Just press Space.';
  hint.textContent = isOpen() ? (folder ? '17 items in new_project.' : '10 files, 7 folders. Pro reveals nested archives.') :
    compact.matches ? 'Tap the archive or folder to look inside.' : 'Use ← and → to select the folder or archive.';
  const action = isOpen() ? 'Close preview' : 'Quick Look';
  const label = compact.matches ? action : 'Space — ' + (isOpen() ? 'Close' : 'Open') + ' Quick Look';
  space.setAttribute('aria-label', label + ' for new_project' + (folder ? ' folder' : '.zip'));
  space.querySelector('.mobile').textContent = action;
}

function render(open) {
  scene.classList.toggle('ready', !open);
  preview.setAttribute('aria-hidden', String(!open));
  preview.inert = !open;
  finder.inert = open;
  space.setAttribute('aria-expanded', String(open));
  updateCopy();
}
function toggle() {
  render(!isOpen());
  space.focus({preventScroll:true});
}
space.onclick = dismiss.onclick = toggle;
for (const item of items) {
  item.onclick = () => {
    selectItem(item);
    toggle();
  };
}

// The Quick Look capture includes transparent margins around its window shadow.
document.addEventListener('click', event => {
  if (space.hidden || !isOpen() || event.target.closest('dialog, #space, #close, .files, .expand')) return;
  if (event.target === image) {
    const rect = image.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    if (x >= .06 && x <= .94 && y >= .05 && y <= .90) return;
  }
  render(false);
});
for (const button of [space, ...items, dismiss]) {
  button.onkeydown = event => {
    if (['Enter',' '].includes(event.key) &&
        (event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)) {
      event.preventDefault();
    }
  };
}
document.addEventListener('keydown', event => {
  if (space.hidden || event.defaultPrevented || document.querySelector('dialog[open]')) return;
  const arrow = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
  if (arrow || event.key === ' ') {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        menu.getAttribute('aria-expanded') === 'true' || event.target.isContentEditable) return;
    // Keep Space native for buttons and leave unrelated controls alone.
    const control = event.target.closest('button, input, select, textarea, a, summary, [role="button"]');
    if (control && !(arrow && scene.contains(control))) return;
    const bounds = scene.querySelector('.desktop').getBoundingClientRect();
    const top = nav.getBoundingClientRect().bottom;
    const visible = Math.min(innerHeight, bounds.bottom) - Math.max(top, bounds.top);
    if (visible < Math.min(120, bounds.height / 3)) return;
    event.preventDefault();
    if (event.repeat) return;
    if (arrow) {
      const item = items[event.key === 'ArrowLeft' ? 0 : 1];
      selectItem(item);
      if (items.includes(control)) item.focus({preventScroll:true});
    } else {
      render(!isOpen());
    }
    if (isOpen() && (bounds.bottom > innerHeight || bounds.top < top)) {
      scene.scrollIntoView({block:'start'});
    }
    return;
  }
  if (event.key === 'Escape' && !event.defaultPrevented && !event.repeat &&
      !space.hidden && isOpen() && !document.querySelector('dialog[open]')) {
    render(false);
    if (scene.contains(document.activeElement)) space.focus({preventScroll:true});
  }
});
compact.addEventListener('change', updateCopy);
document.querySelectorAll('a[href="#quick-look"]').forEach(link => {
  link.onclick = () => {
    showMenu(false);
    requestAnimationFrame(() => (space.hidden ? scene : space).focus({preventScroll:true}));
  };
});

function enable() {
  if (!space.hidden) return;
  space.hidden = dismiss.hidden = preview.hidden = false;
  scene.querySelector('.expand').hidden = false;
  items.forEach(item => item.disabled = false);
  render(location.hash === '#preview' || scene.hasAttribute('data-open'));
}
function unavailable() {
  space.hidden = dismiss.hidden = preview.hidden = true;
  items.forEach(item => item.disabled = true);
  scene.querySelector('.expand').hidden = true;
  scene.classList.add('ready');
  updateCopy();
}
image.addEventListener('load', enable);
image.addEventListener('error', unavailable);
if (image.complete) image.naturalWidth ? enable() : unavailable();
