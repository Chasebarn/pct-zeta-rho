// Decorative motion only. All of the steps are readable before the line moves.
const route = document.querySelector('.rush-path');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
if (route && 'IntersectionObserver' in window) {
  const ornaments = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      ornaments.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -8%' });
  document.querySelectorAll('.rush-pillars, .rush-portrait').forEach(el => ornaments.observe(el));

  const stops = [...route.children];
  let visible = false;
  let frame;
  function draw() {
    frame = 0;
    const cursor = window.innerHeight * .6;
    const positions = stops.map(el => {
      const rect = el.getBoundingClientRect();
      return rect.top + el.querySelector('h3').offsetHeight / 2;
    });
    stops.forEach((el, i) => {
      const distance = cursor - positions[i];
      if (i < stops.length - 1) {
        const fraction = Math.max(0, Math.min(1, distance / (positions[i + 1] - positions[i])));
        el.style.setProperty('--traced', (100 * fraction) + '%');
      }
      if (distance >= 0) el.toggleAttribute('data-passed', true);
    });
  }
  function schedule() {
    if (visible && motion.matches && !frame) frame = requestAnimationFrame(draw);
  }
  function sync() {
    if (visible && motion.matches) {
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      schedule();
    } else {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
      frame = 0;
      if (!motion.matches) stops.forEach(el => el.style.removeProperty('--traced'));
    }
  }
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { rootMargin: '120px' });
  watcher.observe(route);
  motion.addEventListener('change', sync);
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(route.parentNode);
}

const topics = [...document.querySelectorAll('.rush-benefits details')];
const photos = [...document.querySelectorAll('.rush-photo--professional img')];
for (const [index, topic] of topics.entries()) {
  topic.addEventListener('toggle', () => {
    if (!topic.open) return;
    for (const item of topics) {
      if (topic !== item) item.open = false;
    }
    photos.forEach((photo, i) => {
      photo.classList.toggle('is-current', i === index);
      photo.setAttribute('aria-hidden', String(i !== index));
    });
  });
}

// Keep the chapter examples on Rush, with the reader's place intact on close.
const album = document.querySelector('#chapter-stories');
if (album?.showModal) {
  const pages = [...album.querySelectorAll('[data-page]')];
  const counter = album.querySelector('[data-album-index]');
  let current = 0;
  const show = index => {
    current = (index + pages.length) % pages.length;
    pages.forEach((page, i) => { page.toggleAttribute('inert', i !== current); });
    counter.textContent = (current + 1) + ' / ' + pages.length;
    album.scrollTop = 0;
  };
  for (const button of document.querySelectorAll('[data-story]')) {
    const index = pages.findIndex(page => page.dataset.page === button.dataset.story);
    if (index < 0) continue;
    button.hidden = false;
    button.addEventListener('click', () => {
      show(index);
      album.showModal();
    });
  }
  album.querySelector('[data-album-close]').addEventListener('click', () => album.close());
  for (const button of album.querySelectorAll('[data-album-step]')) {
    button.addEventListener('click', () => show(current + Number(button.dataset.albumStep)));
  }
  album.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') show(current + 1);
    if (event.key === 'ArrowLeft') show(current - 1);
  });
  // Ignore vertical gestures and pinch zoom, including on short landscape screens.
  const spread = album.querySelector('.album-pages');
  let start;
  spread.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  spread.addEventListener('touchcancel', () => { start = null; });
  spread.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) show(current - Math.sign(dx));
  }, { passive: true });
  album.addEventListener('click', event => {
    if (event.target !== album) return;
    const box = album.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) album.close();
  });
}
