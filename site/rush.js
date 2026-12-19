// The three event examples remain readable in order without scripting.
const reel = document.querySelector('[data-event-reel]');
const scenes = [...reel.querySelectorAll('article')];
let current = 0;
const buttons = scenes.map((scene, index) => {
  const heading = scene.querySelector('h3');
  const description = scene.querySelector('p');
  const text = document.createElement('span');
  text.textContent = description.textContent;
  description.replaceChildren(text);
  description.id = 'rush-event-' + index;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = heading.textContent;
  button.setAttribute('aria-controls', description.id);
  button.addEventListener('click', () => select(index));
  button.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
    buttons[current].focus({preventScroll: true});
  });
  heading.replaceChildren(button);
  return button;
});

function select(index) {
  current = index;
  reel.dataset.active = String(index);
  scenes.forEach((scene, i) => {
    const active = i === index;
    scene.classList.toggle('selected', active);
    scene.querySelector('figure').setAttribute('aria-hidden', String(!active));
    buttons[i].setAttribute('aria-expanded', String(active));
  });
}

function step(direction) {
  select((current + direction + scenes.length) % scenes.length);
}

// Measure the open photo once per resize so widening its crop never stretches faces.
function measure() {
  const gap = parseFloat(getComputedStyle(reel).columnGap);
  reel.style.setProperty('--expanded-width', (reel.clientWidth - 2 * gap) * .54 + 'px');
}
select(0);
measure();
if ('ResizeObserver' in window) new ResizeObserver(measure).observe(reel);
else window.addEventListener('resize', measure);

let start;
reel.addEventListener('touchstart', e => {
  start = e.touches.length === 1 ? e.touches[0] : null;
}, {passive: true});
reel.addEventListener('touchcancel', () => { start = null; });
reel.addEventListener('touchend', e => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  const dy = e.changedTouches[0].clientY - start.clientY;
  start = null;
  if (Math.abs(dx) > 48 && Math.abs(dx) > 2 * Math.abs(dy)) step(-Math.sign(dx));
}, {passive: true});

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      reel.closest('section').classList.add('in-view');
      reveal.disconnect();
    }
  });
  reveal.observe(reel);
}
