const byId = id => document.getElementById(id);
document.body.classList.toggle('light', localStorage.getItem('library-theme') === 'light');
byId('theme').onclick = () => {
  const light = document.body.classList.toggle('light');
  localStorage.setItem('library-theme', light ? 'light' : 'dark');
  document.querySelectorAll('iframe[data-sync-theme]').forEach(syncPreviewTheme);
};
function button(label, action) {
  const control = document.createElement('button');
  control.textContent = label;
  if (label === 'Copy code') {
    control.insertAdjacentHTML('afterbegin', '<svg class="icon" aria-hidden="true"><use href="assets/icons.svg#copy"></use></svg>');
    control.setAttribute('aria-live', 'polite');
  }
  control.onclick = () => action(control);
  return control;
}
function syncPreviewTheme(frame) {
  const root = frame.contentDocument?.documentElement;
  if (!root) return;
  const light = document.body.classList.contains('light');
  root.classList.toggle('dark', !light);
  root.style.colorScheme = light ? 'light' : 'dark';
  if (frame.closest('.card')) {
    root.style.backgroundColor = getComputedStyle(document.body).getPropertyValue('--surface').trim();
  }
}
function preview(item, compact = false) {
  const frame = document.createElement('iframe');
  if (compact || item.syncTheme) {
    frame.dataset.syncTheme = '';
    frame.addEventListener('load', () => syncPreviewTheme(frame));
  }
  frame.src = item.folder + '/index.html' + (compact ? '?preview=card' : '');
  frame.title = item.name + ' live demo';
  frame.height = compact ? (item.cardHeight || 220) : item.height;
  return frame;
}
const files = ['index.html', 'style.css', 'script.js'];
async function source(item, file) {
  const response = await fetch(item.folder + '/' + file);
  if (!response.ok) throw Error('Could not load source');
  return response.text();
}
async function copy(control, getText) {
  try {
    await navigator.clipboard.writeText(await getText());
    control.innerHTML = '<svg class="icon" aria-hidden="true"><use href="assets/icons.svg#check"></use></svg> Copied';
  } catch {
    control.textContent = 'Copy failed · retry';
  }
  setTimeout(() => control.innerHTML = '<svg class="icon" aria-hidden="true"><use href="assets/icons.svg#copy"></use></svg> Copy code', 1800);
}
async function standalone(item) {
  const [html, css, js] = await Promise.all(files.map(file => source(item, file)));
  return html.replace('<link rel="stylesheet" href="style.css">', () => '<style>' + css + '</style>')
    .replace('<script src="script.js"></script>', () => '<script>' + js + '</script>');
}
if (byId('gallery')) {
  let category = 'All';
  const cards = components.map(item => {
    const card = document.createElement('section');
    card.className = 'card';
    card.append(preview(item, true));
    const name = document.createElement('h3');
    name.textContent = item.name;
    const actions = document.createElement('div');
    actions.className = 'actions';
    const link = document.createElement('a');
    link.href = 'component.html?id=' + encodeURIComponent(item.folder);
    link.innerHTML = 'Explore <svg class="icon" aria-hidden="true"><use href="assets/icons.svg#out"></use></svg>';
    actions.append(button('Copy code', control => copy(control, () => standalone(item))), link);
    actions.prepend(name);
    card.append(actions);
    byId('gallery').append(card);
    return {item, card};
  });
  function filter() {
    let count = 0;
    for (const {item, card} of cards) {
      const visible = (category === 'All' || category === item.category) &&
        (item.name + ' ' + item.category).toLowerCase().includes(byId('search').value.trim().toLowerCase());
      card.style.display = visible ? '' : 'none';
      if (visible) count++;
    }
    document.querySelector('.result-total').textContent = count + (count === 1 ? ' component' : ' components');
    byId('empty').hidden = count > 0;
    for (const control of byId('filters').children) control.setAttribute('aria-pressed', control.textContent === category);
  }
  for (const label of new Set(['All', ...components.map(item => item.category)])) {
    byId('filters').append(button(label, () => { category = label; filter(); }));
  }
  byId('search').oninput = () => {
    filter();
    byId('collection').scrollIntoView({ block: 'start', behavior: 'instant' });
  };
  document.addEventListener('keydown', event => {
    if (event.key === '/' && document.activeElement !== byId('search')) {
      event.preventDefault();
      byId('search').focus();
    }
  });
  filter();
}
async function showDetail() {
  const area = byId('detail');
  const item = components.find(entry => entry.folder === new URLSearchParams(location.search).get('id'));
  if (!item) { area.append(' · Component not found'); return; }
  document.title = item.name + ' · Preferred UI';
  const title = document.createElement('h1');
  title.textContent = item.name;
  const intro = document.createElement('p');
  intro.textContent = item.description;
  area.append(title, intro, preview(item));
  const code = document.createElement('pre');
  try {
    const sources = await Promise.all(files.map(file => source(item, file)));
    const panel = document.createElement('section');
    panel.className = 'source-panel';
    const toggle = button('View source code', () => {
      const expanded = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(expanded));
      panel.classList.toggle('expanded', expanded);
      content.inert = !expanded;
    });
    toggle.className = 'source-toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'source-content');
    const content = document.createElement('div');
    content.id = 'source-content';
    content.inert = true;
    const inner = document.createElement('div');
    content.append(inner);
    panel.append(toggle, content);
    area.append(panel);
    files.forEach((file, index) => inner.append(button(file, () => code.textContent = sources[index])));
    code.textContent = sources[0];
    inner.append(button('Copy code', control => copy(control, () => code.textContent)), code);
    const guide = document.createElement('p');
    guide.textContent = 'Save these three files together, then open index.html to try the component.';
    inner.append(guide);
  } catch { area.append('Source unavailable. Open the site through a local web server and retry.'); }
}
if (byId('detail')) showDetail();
