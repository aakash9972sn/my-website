/* Decorative, delegated press feedback. No navigation, event, or app-state changes. */
(() => {
  const selector = 'button, a[href], input[type="button"], input[type="submit"], input[type="reset"], [role="button"], summary';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const angles = [-155, -110, -65, -20, 35, 85, 145, 190];
  const active = new Set();
  document.addEventListener('click', (event) => {
    if (reduced.matches || event.button !== 0 || !(event.target instanceof Element)) return;
    const control = event.target.closest(selector);
    if (!control || control.matches(':disabled') || control.closest('[aria-disabled="true"], [inert]')) return;
    const rect = control.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const keyboard = event.detail === 0;
    const x = keyboard ? rect.left + rect.width / 2 : event.clientX;
    const y = keyboard ? rect.top + rect.height / 2 : event.clientY;
    const burst = document.createElement('span');
    burst.className = 'crystal-burst';
    burst.setAttribute('aria-hidden', 'true');
    burst.style.left = x + 'px';
    burst.style.top = y + 'px';
    // A real dialog sits above the document. Keep feedback in that top layer.
    (control.closest('dialog[open]') || document.body).append(burst);
    active.add(burst);
    if (active.size > 4) { const old = active.values().next().value; old.remove(); active.delete(old); }
    for (const [i, angle] of angles.entries()) {
      const shard = document.createElement('i');
      const distance = 28 + i % 3 * 17;
      shard.style.setProperty('--dx', Math.round(Math.cos(angle * Math.PI / 180) * distance) + 'px');
      shard.style.setProperty('--dy', Math.round(Math.sin(angle * Math.PI / 180) * distance) + 'px');
      shard.style.setProperty('--spin', angle * 1.5 + 'deg');
      shard.style.setProperty('--size', (8 + i % 3 * 3) + 'px');
      burst.append(shard);
    }
    window.setTimeout(() => { burst.remove(); active.delete(burst); }, 360);
  }, {capture: true, passive: true});
  // Non-navigation shortcuts on the practice dashboard preserve its hash router.
  document.addEventListener('click', (event) => {
    const button = event.target instanceof Element && event.target.closest('button[data-jump-to]');
    if (!button) return;
    const destination = document.getElementById(button.dataset.jumpTo);
    if (destination) {
      destination.scrollIntoView({behavior: reduced.matches ? 'instant' : 'smooth', block:'start'});
      destination.focus({preventScroll: true});
    }
  });
})();
