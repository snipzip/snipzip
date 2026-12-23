(() => {
  const viewer = document.createElement('dialog');
  viewer.id = 'viewer';
  viewer.setAttribute('aria-label', 'Full-size screenshot');
  viewer.innerHTML = '<button autofocus>Close</button><img alt="">';
  document.body.append(viewer);
  const image = viewer.querySelector('img');
  function screenshotLink(target) {
    return target.closest('a[href$=".webp"],a[href$=".png"],a[href$=".jpg"]');
  }
  document.addEventListener('click', event => {
    const link = screenshotLink(event.target);
    if (!link) return;
    event.preventDefault();
    image.alt = link.querySelector('img')?.alt || link.getAttribute('aria-label') ||
      (link.matches('.expand') && document.querySelector('#preview img')?.alt) || link.textContent.trim();
    image.src = link.href;
    viewer.showModal();
  });
  document.addEventListener('auxclick', event => {
    if (event.button === 1 && screenshotLink(event.target)) event.preventDefault();
  });
  viewer.onclick = event => {
    if (event.target !== image) viewer.close();
  };
})();
