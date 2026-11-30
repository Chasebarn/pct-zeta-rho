const pillars = document.querySelector('.rush-pillars');

if (pillars) {
  pillars.addEventListener('toggle', event => {
    const selected = event.target;
    if (!selected.open || selected.parentElement !== pillars) return;
    for (const choice of pillars.querySelectorAll('details[open]')) {
      if (choice !== selected) choice.open = false;
    }
  }, true);
}

const agenda = document.querySelector('[data-rush-agenda]');

if (agenda) {
  const stops = [...agenda.querySelectorAll('.rush-schedule-list li')];
  const pins = stops.map(stop => stop.querySelector('.rush-agenda-pin'));
  const traveler = agenda.querySelector('.rush-agenda-traveler');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = -1;
  let frame;

  function updateAgenda() {
    frame = undefined;
    const viewportHeight = window.innerHeight;
    const bounds = agenda.getBoundingClientRect();
    const inView = bounds.bottom > 0 && bounds.top < viewportHeight;
    if (!inView || reducedMotion.matches) {
      traveler.hidden = true;
      if (active !== -1) {
        stops[active].classList.remove('is-current');
        active = -1;
      }
      return;
    }

    const centers = pins.map(pin => {
      const {top, height} = pin.getBoundingClientRect();
      return top + height / 2;
    });
    const focus = viewportHeight * .56;
    const reached = centers.reduce((index, center, current) => center <= focus ? current : index, -1);
    if (reached !== active) {
      stops[active]?.classList.remove('is-current');
      stops[reached]?.classList.add('is-current');
      active = reached;
    }

    const first = centers[0];
    const last = centers[centers.length - 1];
    const nearest = Math.min(...centers.map(center => Math.abs(center - focus)));
    traveler.hidden = focus <= first || focus >= last || nearest < 9;
    if (!traveler.hidden) traveler.style.transform = `translateY(${focus - first}px)`;
  }

  function scheduleAgenda() {
    if (frame === undefined) frame = requestAnimationFrame(updateAgenda);
  }

  window.addEventListener('scroll', scheduleAgenda, {passive: true});
  window.addEventListener('resize', scheduleAgenda, {passive: true});
  window.addEventListener('pageshow', scheduleAgenda);
  document.addEventListener('toggle', scheduleAgenda, true);
  reducedMotion.addEventListener('change', scheduleAgenda);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleAgenda).observe(agenda);
  scheduleAgenda();
}
