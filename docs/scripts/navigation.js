const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
menu.hidden = false;
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => showMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && !event.target.closest('#appearance, .feature-menu button')) showMenu(false);
});
nav.addEventListener('focusout', event => {
  if (event.relatedTarget && !nav.contains(event.relatedTarget)) showMenu(false);
});


document.addEventListener('keydown', event => {
  if (!event.defaultPrevented && event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    event.preventDefault();
    showMenu(false);
    menu.focus();
  }
});

const featureLink = nav.querySelector('.feature-link');
if (featureLink) {
  const home = featureLink.getAttribute('href').split('#')[0];
  const group = document.createElement('div');
  group.className = 'feature-menu';
  const trigger = document.createElement('button');
  trigger.textContent = 'Features';
  trigger.setAttribute('aria-controls', 'feature-options');
  const options = document.createElement('div');
  options.id = 'feature-options';
  for (const [id, label] of Object.entries({
    'quick-look':'Finder Quick Look', features:'Browse & extract', explore:'File preview',
    nested:'Nested archives', create:'Create archives',
    edit:'Edit archives', checksums:'Checksums', automation:'Automation'
  })) {
    const link = document.createElement('a');
    link.href = home + '#' + id;
    link.textContent = label;
    options.append(link);
  }
  group.append(trigger, options);
  featureLink.replaceWith(group);
  function expandFeatures(open) {
    options.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
  }
  expandFeatures(false);
  trigger.onclick = () => expandFeatures(options.hidden);
  document.addEventListener('click', event => {
    if (!trigger.contains(event.target)) expandFeatures(false);
  });
  group.addEventListener('focusout', event => {
    if (event.relatedTarget && !group.contains(event.relatedTarget)) expandFeatures(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !options.hidden) {
      event.preventDefault();
      expandFeatures(false);
      trigger.focus();
    }
  }, true);
}
