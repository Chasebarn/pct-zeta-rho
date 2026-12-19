// Follow the chapter letters in reading order, even when the columns stack.
// Only paint progress while the list is on screen. Scrolling stays native.
const pillars = document.querySelector('.rush-pillars');
if (pillars && 'IntersectionObserver' in window) {
  const letters = [...pillars.querySelectorAll('.pillar-letter')];
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const vertical = matchMedia('(max-width: 47rem)');
  let frame;

  function paint() {
    frame = 0;
    const height = window.innerHeight;
    const first = letters[0].getBoundingClientRect();
    const last = letters.at(-1).getBoundingClientRect();
    const distance = vertical.matches ? last.top - first.top : height * .34;
    const progress = (height * (vertical.matches ? .69 : .80) - first.top - first.height / 2) / Math.max(distance, 1);
    const position = Math.min(1, Math.max(0, progress)) * (letters.length - 1);
    letters.forEach((letter, index) => {
      letter.style.setProperty('--travel', Math.max(0, Math.min(position - index, 1)));
      letter.classList.toggle('reached', position >= index - .01);
    });
  }
  function requestPaint() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function watch(active) {
    window.removeEventListener('scroll', requestPaint);
    window.removeEventListener('resize', requestPaint);
    if (active && motion.matches) {
      window.addEventListener('scroll', requestPaint, { passive: true });
      window.addEventListener('resize', requestPaint);
      paint();
      pillars.classList.add('tracking');
    } else if (!motion.matches) {
      pillars.classList.remove('tracking');
    }
  }
  const observer = new IntersectionObserver(([entry]) => watch(entry.isIntersecting), {rootMargin: '100px'});
  observer.observe(pillars);
  motion.addEventListener('change', () => {
    watch(false);
    observer.disconnect();
    observer.observe(pillars);
  });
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
