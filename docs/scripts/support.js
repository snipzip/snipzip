function showAnswer() {
  const item = document.getElementById(location.hash.slice(1));
  if (item?.matches('details')) item.open = true;
}
showAnswer();
window.addEventListener('hashchange', showAnswer);

const videos = document.querySelectorAll('video');
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) entry.target.pause();
  }
});
for (const video of videos) {
  observer.observe(video);
  video.addEventListener('play', () => {
    for (const other of videos) if (other !== video) other.pause();
  });
  const answer = video.closest('details');
  answer.addEventListener('toggle', () => {
    if (!answer.open) video.pause();
  });
}

const search = document.querySelector('#format-search');
if (search) {
  const formats = [...document.querySelectorAll('.format-table tbody tr')];
  const result = search.parentElement.querySelector('[role=status]');
  search.parentElement.hidden = false;
  function filterFormats() {
    const term = search.value.trim().toLowerCase();
    let matches = 0;
    for (const row of formats) {
      const label = row.cells[0].textContent + ' ' + row.cells[1].textContent;
      row.hidden = !label.toLowerCase().includes(term);
      if (!row.hidden) matches++;
    }
    result.textContent = matches ? matches + ' of ' + formats.length : 'No matches';
  }
  search.oninput = filterFormats;
  filterFormats();
}
