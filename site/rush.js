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
