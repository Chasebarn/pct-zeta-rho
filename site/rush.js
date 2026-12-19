// Keep the image and proof with each topic if scripts are unavailable.
const layout = document.querySelector('.rush-gain-layout');
const panels = [...layout.querySelectorAll('details')];
const stage = layout.querySelector('.rush-stories');
const portraits = document.createElement('div');
portraits.className = 'rush-portraits';
const stories = document.createElement('div');
stories.className = 'rush-captions';
stories.setAttribute('aria-live', 'polite');
stories.setAttribute('aria-atomic', 'true');
stage.append(portraits, stories);
const current = Math.max(0, panels.findIndex(panel => panel.open));
let selected = current;

const controls = panels.map((panel, index) => {
  const figure = panel.querySelector('figure');
  const portrait = figure.querySelector('img');
  const caption = figure.querySelector('figcaption');
  const name = caption.querySelector('h3').textContent;
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Show ' + name + '’s story');
  button.append(portrait);
  portraits.append(button);
  const copy = document.createElement('div');
  copy.className = 'rush-caption';
  copy.append(...caption.childNodes);
  stories.append(copy);
  figure.remove();
  panel.querySelector('summary').addEventListener('click', event => {
    // A single topic always owns the visible story.
    event.preventDefault();
    select(index);
  });
  button.addEventListener('click', () => select(index));
  panel.addEventListener('toggle', () => {
    if (panel.open && selected !== index) select(index);
  });
  return { button, copy };
});

function select(index) {
  selected = index;
  controls.forEach(({button,copy}, i) => {
    const active = i === selected;
    panels[i].open = active;
    button.setAttribute('aria-pressed', String(active));
    button.dataset.slot = active ? 'front' : (i + 1) % panels.length === selected ? 'left' : 'right';
    copy.toggleAttribute('inert', !active);
  });
}
select(current);
layout.classList.add('enhanced');

const step = delta => select((selected + delta + panels.length) % panels.length);
portraits.addEventListener('keydown', event => {
  if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
  event.preventDefault();
  step(event.key === 'ArrowRight' ? 1 : -1);
  controls[selected].button.focus({preventScroll: true});
});
let touch;
portraits.addEventListener('touchstart', event => {
  touch = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
portraits.addEventListener('touchcancel', () => { touch = null; });
portraits.addEventListener('touchend', event => {
  if (!touch) return;
  const dx = event.changedTouches[0].clientX - touch.clientX;
  const dy = event.changedTouches[0].clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > 2 * Math.abs(dy)) step(-Math.sign(dx));
}, {passive:true});

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrived');
      reveal.unobserve(entry.target);
    }
  }, {threshold: .08});
  document.querySelectorAll('.scene-photo, .rush-portrait').forEach(el => reveal.observe(el));
}
