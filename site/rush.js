import '/assets/stat-counter.js?v=6';

// Share the timing and reduced-motion behavior of the Home and About counters.
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const stats = [...document.querySelectorAll('[data-count]')].map(digits => ({
  digits,
  trigger: digits.parentElement,
  target: Number(digits.textContent.replaceAll(',', '')),
  format: value => number.format(Math.floor(value)),
  ...(digits.parentElement.textContent.startsWith('$')
    ? { start: 1000, riseDuration: 560, finishDelays: [55, 70, 85, 98, 118] }
    : {}),
}));
window.pctCountStats(stats, { threshold: .45, bottomInset: 18 });

// Enhance the printed list. Without scripting all six events remain in order.
const events = document.querySelector('.rush-events');
const scenes = [...events.querySelectorAll('article')];
const photos = document.createElement('div');
photos.className = 'event-photos';
events.append(photos);

function makeButton(title, panel) {
  const button = document.createElement('button');
  button.type = 'button';
  button.append(...title.childNodes);
  button.setAttribute('aria-controls', panel.id);
  return button;
}

const eventButtons = scenes.map((scene, i) => {
  const heading = scene.querySelector('h3');
  const panel = scene.querySelector('.event-detail');
  panel.id = scene.id + '-detail';
  const button = makeButton(heading, panel);
  heading.replaceChildren(button);
  photos.append(scene.querySelector('figure'));
  button.addEventListener('click', () => showEvent(i));
  return button;
});

function showEvent(index) {
  // Only animate user changes. Initial layout must stay still for #interest links.
  if (events.classList.contains('interactive')) events.classList.add('switching');
  scenes.forEach((scene, i) => {
    const selected = i === index;
    eventButtons[i].setAttribute('aria-expanded', String(selected));
    scene.querySelector('.event-detail').inert = !selected;
    scene.classList.toggle('selected', selected);
    const photo = photos.children[i];
    photo.classList.toggle('selected', selected);
    photo.setAttribute('aria-hidden', String(!selected));
  });
}

const initialEvent = scenes.findIndex(scene => '#' + scene.id === location.hash);
showEvent(initialEvent < 0 ? 0 : initialEvent);
events.classList.add('interactive');

// Allocate the tallest caption once per layout, including after web fonts load.
// Swapping a long description for a short one won't move the next section.
const list = events.querySelector('.event-list');
const captions = [...list.querySelectorAll('.event-detail > div')];
function fitCaptions() {
  const height = Math.max(...captions.map(caption => caption.scrollHeight));
  list.style.setProperty('--caption-height', height + 'px');
}
fitCaptions();
if ('ResizeObserver' in window) {
  const observer = new ResizeObserver(fitCaptions);
  captions.forEach(caption => observer.observe(caption));
  observer.observe(list);
} else {
  window.addEventListener('resize', fitCaptions);
}

const topics = document.querySelector('.gain-topics');
const stories = [...document.querySelectorAll('.gain-stories article')];
topics.setAttribute('role', 'tablist');
const tabs = stories.map((story, i) => {
  const heading = story.querySelector('h3');
  const tab = makeButton(heading, story);
  tab.setAttribute('role', 'tab');
  tab.id = story.id + '-tab';
  story.setAttribute('role', 'tabpanel');
  story.setAttribute('aria-labelledby', tab.id);
  story.tabIndex = 0;
  heading.remove();
  topics.append(tab);
  tab.addEventListener('click', () => showStory(i));
  return tab;
});

function showStory(index) {
  stories.forEach((story, i) => {
    const selected = i === index;
    tabs[i].setAttribute('aria-selected', String(selected));
    tabs[i].tabIndex = selected ? 0 : -1;
    story.inert = !selected;
    story.classList.toggle('selected', selected);
  });
}

showStory(0);
topics.hidden = false;

// Use the same interaction for keyboards and swipes. Let vertical gestures scroll normally.
function enableNavigation(controls, surface, select, active, vertical = false) {
  function step(index, focus) {
    const next = (index + controls.length) % controls.length;
    select(next);
    if (focus) controls[next].focus({ preventScroll: true });
  }
  controls.forEach((control, i) => control.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: controls.length - 1 };
    if (vertical) Object.assign(keys, { ArrowDown: i + 1, ArrowUp: i - 1 });
    if (!(event.key in keys)) return;
    event.preventDefault();
    step(keys[event.key], true);
  }));
  let start;
  surface.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  surface.addEventListener('touchcancel', () => { start = null; });
  surface.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > 2 * Math.abs(dy)) {
      const i = controls.findIndex(control => control.matches(active));
      step(i - Math.sign(dx), false);
    }
  }, { passive: true });
}

enableNavigation(eventButtons, photos, showEvent, '[aria-expanded="true"]', true);
enableNavigation(tabs, document.querySelector('.gain-stories'), showStory, '[aria-selected="true"]');

// On a fresh deep link, the browser can restore scroll before :target opens
// the form. Align it once after layout, leaving Back and manual scrolling alone.
if (location.hash === '#interest') {
  window.addEventListener('pageshow', async event => {
    if (event.persisted) return;
    await document.fonts.ready;
    const signup = document.getElementById('interest');
    if (location.hash === '#interest' && !signup.querySelector(':focus')) {
      signup.scrollIntoView({ behavior: 'instant' });
    }
  }, { once: true });
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const arrival = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrived');
      arrival.unobserve(entry.target);
    }
  }, { threshold: .12 });
  arrival.observe(photos);
  arrival.observe(topics);
  arrival.observe(document.querySelector('.rush-next'));
}
