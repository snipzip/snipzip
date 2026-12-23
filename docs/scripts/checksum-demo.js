(() => {
  const root = new URL('../assets/tour/', document.currentScript.src);
  const digest = '330cb1e195c843314474cf3592cfa0d35c09ed7713a563d4cc0e6e86b9ed296e';
  const demo = document.querySelector('.checksum-demo');
  const get = name => demo.querySelector('.cd-' + name);
  demo.innerHTML = `
    <div class="cd-options" role="group" aria-label="Sample archive">
      <button class="cd-manual">No file detected</button>
      <button class="cd-found">File detected</button>
    </div>
    <div class="cd-stage">
      <img class="cd-app" width="1864" height="1624" loading="lazy" alt="SnipZip browsing new_project.zip">
      <button class="cd-open"></button>
      <div class="cd-window" role="dialog" aria-label="Archive Checksum example" hidden>
        <div class="cd-head"><img src="${root}checksum-window.webp" loading="lazy" alt="Archive Checksum for new_project.zip, SHA-256 selected">
          <button class="cd-close" aria-label="Close checksum window"></button>
        </div>
        <div class="cd-body">
          <b>Verify checksum</b>
          <output class="cd-value"></output>
          <div class="cd-load"><button class="cd-paste">Paste sample</button><button class="cd-file">Choose sample file…</button></div>
          <div class="cd-reference">new_project.zip.sha256</div>
          <div class="cd-result" role="status"></div>
        </div>
        <div class="cd-actions"><button class="cd-verify">Verify checksum</button><button class="cd-done">Done</button></div>
      </div>
    </div>
    <div class="cd-hint" aria-live="polite"></div>
    <button class="cd-reset">Reset sample</button>`;
  let detected, verified;
  const panel = get('window'), open = get('open'), hint = get('hint');
  function reset(found, success = false) {
    detected = found;
    verified = success;
    get('found').setAttribute('aria-pressed', String(found));
    get('manual').setAttribute('aria-pressed', String(!found));
    panel.hidden = true;
    open.hidden = false;
    open.classList.toggle('success', success);
    open.classList.toggle('plain', !found && !success);
    open.textContent = success ? '✓ Checksum verified' : found ? 'Verify checksum' : '# Checksum';
    get('app').src = root + (success ? 'checksum-verified' : found ? 'verify' : 'checksum-manual') + '.webp';
    hint.textContent = success ? 'The sample matches. Look for the green badge below the archive name.' :
      'Try the sample. Click ' + open.textContent + ' below the archive name.';
    get('reset').hidden = !success;
  }
  function load(source) {
    verified = false;
    get('result').textContent = '';
    get('value').textContent = source ? digest : 'Paste expected SHA-256 checksum…';
    get('reference').hidden = source !== 'file';
    get('load').hidden = !!source;
    get('verify').disabled = !source;
    hint.textContent = !source ? 'Try pasting a sample value or choosing a sample file.' :
      source === 'file' ? 'The sample file is loaded. Click Verify checksum.' : 'The sample value is pasted. Click Verify checksum.';
  }
  function close() {
    reset(detected, verified);
    open.focus({preventScroll:true});
  }
  get('manual').onclick = () => reset(false);
  get('found').onclick = () => reset(true);
  get('reset').onclick = () => { reset(detected); open.focus({preventScroll:true}); };
  open.onclick = () => {
    const previous = verified;
    open.hidden = true;
    get('reset').hidden = true;
    panel.hidden = false;
    load(detected ? 'file' : previous ? 'paste' : '');
    if (previous) get('verify').click();
    else get(detected ? 'verify' : 'paste').focus({preventScroll:true});
    const bounds = panel.getBoundingClientRect();
    if (bounds.bottom > innerHeight || bounds.top < 80) panel.scrollIntoView({block:'center'});
  };
  for (const source of ['paste','file']) get(source).onclick = () => {
    load(source);
    get('verify').focus({preventScroll:true});
  };
  get('verify').onclick = () => {
    verified = true;
    get('result').textContent = '✓ Checksum verified';
    get('verify').disabled = true;
    hint.textContent = 'The values match. Click Done to return to the archive.';
    get('done').focus({preventScroll:true});
  };
  get('done').onclick = get('close').onclick = close;
  if (demo.hasAttribute('data-gallery')) {
    const stage = get('stage');
    stage.insertAdjacentHTML('beforebegin', `
      <div class="cd-gallery">
        <button class="cd-prev" aria-label="Previous step">‹</button>
        <span class="cd-step" aria-live="polite"></span>
        <button class="cd-next" aria-label="Next step">›</button>
      </div>`);
    let index = 0;
    let method = 'file';
    function show(i) {
      const steps = detected ? ['start','loaded','match','done'] : ['start','empty','loaded','match','done'];
      index = Math.max(0, Math.min(i, steps.length - 1));
      const step = steps[index];
      const titles = {start:'Open the checksum window', empty:'Add a reference', loaded:'Verify the checksum', match:'Review the match', done:'Check the green badge'};
      reset(detected, step === 'done');
      get('step').textContent = `${index+1} / ${steps.length} · ${titles[step]}`;
      get('prev').disabled = index === 0;
      get('next').disabled = step === 'done';
      if (step === 'start' || step === 'done') return;
      open.hidden = true;
      panel.hidden = false;
      load(step === 'empty' ? '' : method);
      if (step === 'match') {
        get('result').textContent = '✓ Checksum verified';
        get('verify').disabled = true;
        hint.textContent = 'The values match. Click Done to see the green badge in Browse.';
      }
    }
    function choose(found) {
      detected = found;
      method = found ? 'file' : 'paste';
      show(0);
    }
    get('manual').onclick = () => choose(false);
    get('found').onclick = () => choose(true);
    get('prev').onclick = () => show(index - 1);
    get('next').onclick = () => show(index + 1);
    get('reset').onclick = () => choose(detected);
    open.onclick = () => show(index ? index - 1 : 1);
    for (const source of ['paste','file']) get(source).onclick = () => {
      method = source;
      show(index + 1);
    };
    get('verify').onclick = () => show(index + 1);
    get('done').onclick = get('close').onclick = () => show(get('verify').disabled && get('load').hidden ? index + 1 : 0);
    demo.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        show(index + (e.key === 'ArrowRight' ? 1 : -1));
      } else if (e.key === 'Escape') show(0);
    });
    stage.addEventListener('click', e => {
      if (!panel.hidden && !panel.contains(e.target) && e.target !== open) show(0);
    });
    choose(true);
    return;
  }
  document.addEventListener('click', e => {
    if (!panel.hidden && !panel.contains(e.target) && e.target !== open) {
      if (demo.contains(e.target)) close();
      else reset(detected, verified);
    }
  });
  document.addEventListener('keydown', e => {
    if (!panel.hidden && e.key === 'Escape') close();
  });
  reset(demo.hasAttribute('data-detected'));
})();
