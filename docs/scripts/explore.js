// The examples use only the filenames printed on the page.
const filter = document.querySelector('.filter input');
const rows = [...document.querySelectorAll('#files li')];
const extract = document.querySelector('#extract');
const selection = document.querySelector('.sample [role=status]');
const example = document.querySelector('#example');
const empty = document.querySelector('#empty');

function selectedRows() {
  return rows.filter(row => !row.hidden && row.querySelector('input').checked);
}
function refreshSelection() {
  const count = selectedRows().length;
  selection.textContent = count + (count === 1 ? ' file' : ' files') + ' selected';
  extract.disabled = count === 0;
  extract.textContent = 'Simulate extract';
  selection.classList.remove('output');
}
function filterNames() {
  const term = filter.value.trim().toLowerCase();
  rows.forEach(row => {
    const name = row.querySelector('span').textContent;
    row.hidden = !name.toLowerCase().includes(term);
  });
  empty.hidden = rows.some(row => !row.hidden);
  refreshSelection();
}
rows.forEach(row => row.querySelector('input').disabled = false);
example.parentElement.hidden = filter.parentElement.hidden = extract.hidden = false;
example.onclick = () => {
  filter.value = 'banner';
  rows[0].querySelector('input').checked = true;
  filterNames();
  filter.focus({preventScroll:true});
};
filter.oninput = filterNames;
document.querySelector('#files').onchange = refreshSelection;
extract.onclick = () => {
  if (selection.classList.contains('output')) {
    filter.value = '';
    rows.forEach((row, i) => row.querySelector('input').checked = i === 0);
    filterNames();
    return;
  }
  const picked = selectedRows();
  const names = picked.map(row => row.querySelector('span').textContent.trim());
  selection.classList.add('output');
  selection.textContent = 'Sample output — ' + names.join(', ');
  extract.textContent = 'Reset';
};
filterNames();

for (const gallery of document.querySelectorAll('.gallery.automation')) {
  const controls = gallery.querySelector('.choices');
  const views = [...gallery.querySelectorAll('figure')];
  function select(index) {
    views.forEach((view, i) => {
      view.hidden = i !== index;
      controls.children[i].setAttribute('aria-pressed', String(i === index));
    });
  }
  views.forEach((view, i) => {
    const button = document.createElement('button');
    button.textContent = view.dataset.name;
    button.onclick = () => select(i);
    controls.append(button);
  });
  select(0);
  controls.hidden = false;
}

const viewer = document.querySelector('#viewer');
// Each state is a real capture. Keep the previous frame visible during decoding.
function setCaptureImage(img, name, description) {
  const path = 'assets/tour/' + name;
  img.srcset = path + '-800.webp 800w, ' + path + '-1440.webp 1440w, ' + path + '.webp 1864w';
  img.src = path + '.webp';
  img.alt = description;
}
function showCapture(link, name, description) {
  setCaptureImage(link.querySelector('img'), name, description);
  link.href = 'assets/tour/' + name + '.webp';
  link.setAttribute('aria-label', 'Enlarge — ' + description);
}

function tourControls(name, labels, choose) {
  const link = document.querySelector('[data-name="' + name + '"] :is(.capture, .preview-stage)');
  const bar = document.createElement('div');
  bar.className = 'tour-controls';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', name + ' example');
  link.before(bar);
  const buttons = labels.map((label, index) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.setAttribute('aria-pressed', String(index === 0));
    button.onclick = () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      choose(link, index);
    };
    bar.append(button);
    return button;
  });
  return bar;
}

const searchBar = tourControls('Search', ['“banner” · 1 match', 'All files'], (link, all) => {
  if (all) showCapture(link, 'checksum-verified', 'All items in new_project.zip.');
  else showCapture(link, 'filteronefile', 'Filtering for banner finds Banner.png in assets.');
});
function setupPreview(stage) {
  const hero = stage.classList.contains('product-shot');
  const magnify = stage.querySelector('.magnify');
  const floating = stage.querySelector('.file-window');
  const close = floating.querySelector('button');
  const zoom = floating.querySelector('.file-zoom');
  const toggle = stage.querySelector('.hero-toggle') || document.createElement('button');
  let file = 'screenshot-dark.png';
  let bar;
  if (!hero) {
    bar = tourControls('Preview', ['Image', 'Code'], (_, code) => {
      const path = code ? 'preview-code' : 'preview-image';
      file = code ? 'tsconfig.json' : 'screenshot-dark.png';
      setCaptureImage(stage.querySelector('img'), path + '-small', file + ' selected in SnipZip with an inline preview.');
      showCapture(zoom, path + '-magnify', file + ' in its own preview window.');
      updateLabels();
    });
    bar.append(toggle);
  }
  toggle.setAttribute('aria-controls', floating.id);
  toggle.hidden = magnify.hidden = close.hidden = false;
  function updateLabels() {
    const open = !floating.inert;
    magnify.setAttribute('aria-expanded', String(open));
    magnify.setAttribute('aria-label', (open ? 'Close' : 'Open') + ' preview of ' + file);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close preview' : 'Open preview ↗';
  }
  function display(open) {
    const focusInside = floating.contains(document.activeElement);
    const fromThumbnail = document.activeElement === magnify;
    stage.classList.toggle('opened', open);
    floating.inert = !open;
    updateLabels();
    if (focusInside && !open) magnify.focus({preventScroll:true});
    if (open && !hero) {
      const bounds = stage.getBoundingClientRect();
      if (bounds.top < 74 || bounds.bottom > innerHeight) stage.scrollIntoView({block:'center'});
      if (fromThumbnail) close.focus({preventScroll:true});
    }
  }
  updateLabels();
  magnify.onclick = toggle.onclick = () => display(floating.inert);
  close.onclick = () => display(false);
  document.addEventListener('click', event => {
    if (floating.inert || event.target.closest('dialog') || bar?.contains(event.target) ||
        [zoom, close, magnify, toggle].some(control => control.contains(event.target))) return;
    if (hero && !stage.contains(event.target) && stage.getBoundingClientRect().bottom < 74) return;
    display(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || viewer.open || floating.inert) return;
    const rect = stage.getBoundingClientRect();
    if (rect.bottom < 74 || rect.top > innerHeight) return;
    event.preventDefault();
    display(false);
  });
}
document.querySelectorAll('.product-shot, .preview-stage').forEach(setupPreview);

const edits = [
  ['edit-noedits', 'Original archive'],
  ['edit-remove', 'Remove app-icon-84.webp'],
  ['renaming', 'Rename app-icon.png'],
  ['edit-remove-rename', 'Save the name app-icon-64.png'],
  ['edit-remove-rename-new', 'Add new-app-icon.png']
];
const editView = document.querySelector('[data-name="Edit"]');
const editLink = editView.querySelector('.capture');
// Row positions are percentages of the original 1864 × 1624 frames.
const editFrame = document.createElement('span');
editFrame.className = 'edit-frame';
editFrame.append(editLink.querySelector('img'));
editLink.append(editFrame);
const transport = document.createElement('div');
transport.className = 'tour-controls transport';
transport.innerHTML = '<button aria-label="Previous edit">‹</button><span role="status"></span><button aria-label="Next edit">›</button><button>Play edits</button>';
editLink.before(transport);
const [back, next, play] = transport.querySelectorAll('button');
let step = 0;
function setEdit(index) {
  step = index;
  const [name, description] = edits[step];
  showCapture(editLink, name, description);
  editFrame.style.setProperty('--row', [49, 49, 51.8, 54.6, 54.6][step] + '%');
  editFrame.classList.toggle('highlight', step > 0);
  transport.querySelector('span').textContent = (step + 1) + ' / ' + edits.length + ' · ' + description;
  back.disabled = step === 0;
  next.disabled = step === edits.length - 1;
}
back.onclick = () => setEdit(step - 1);
next.onclick = () => setEdit(step + 1);
setEdit(0);

function recording(bar, button, file, label, description) {
  const view = bar.closest('figure');
  const capture = view.querySelector('.capture');
  const player = document.createElement('div');
  player.className = 'recording';
  player.hidden = true;
  const video = document.createElement('video');
  video.controls = video.playsInline = video.muted = true;
  video.preload = 'none';
  video.setAttribute('aria-label', description);
  player.append(video);
  capture.after(player);
  function close() {
    video.pause();
    player.hidden = true;
    bar.classList.remove('watching');
    capture.hidden = false;
    button.textContent = label;
    button.setAttribute('aria-expanded', 'false');
  }
  close();
  button.classList.add('watch');
  button.onclick = () => {
    if (!player.hidden) return close();
    if (!video.src) video.src = 'assets/tour/' + file + '.mp4?v=2';
    capture.hidden = true;
    player.hidden = false;
    bar.classList.add('watching');
    button.textContent = 'Close video';
    button.setAttribute('aria-expanded', 'true');
    video.play().catch(error => {
      if (error.name === 'NotSupportedError') {
        close();
        button.hidden = true;
      }
    });
    const bounds = player.getBoundingClientRect();
    if (bounds.bottom > innerHeight || bounds.top < 74) player.scrollIntoView({block:'center'});
  };
  bar.addEventListener('click', event => {
    if (event.target.closest('button') && event.target !== button) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !player.hidden && !document.fullscreenElement) {
      close();
      button.focus({preventScroll:true});
    }
  });
  new MutationObserver(close).observe(view, {attributes:true, attributeFilter:['hidden']});
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
    }).observe(view);
  }
}
const watchFilter = document.createElement('button');
searchBar.append(watchFilter);
recording(searchBar, watchFilter, 'Filter', '▶ Filter', 'Filter filenames to find Banner.png in assets.');
recording(transport, play, 'edit', '▶ Play edits', 'Edit a ZIP by removing, renaming and adding files.');
