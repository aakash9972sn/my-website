/* Decorative, delegated press feedback. No navigation, event, or app-state changes. */
(() => {
  const selector = 'button, a[href], input[type="button"], input[type="submit"], input[type="reset"], [role="button"], summary';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const angles = [-155, -110, -65, -20, 35, 85, 145, 190];
  const active = new Set();
  document.addEventListener('click', (event) => {
    if (reduced.matches || event.button !== 0) return;
    // Composed paths include controls in open shadow-root assistant widgets.
    const control = event.composedPath().find(node => node instanceof Element && node.matches(selector));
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
    // Native dialogs are in the top layer. Shadow dialogs also need the
    // isolated decorative rules, which do not restyle any existing widget.
    const dialog = control.closest('dialog[open]');
    const root = dialog?.getRootNode();
    if (root instanceof ShadowRoot && !root.querySelector('style[data-crystal]')) {
      const style = document.createElement('style');
      style.dataset.crystal = '';
      style.textContent = `
        .crystal-burst{position:fixed;z-index:2147483647;width:0;height:0;pointer-events:none;overflow:visible}
        .crystal-burst::before{content:"";position:absolute;inset:-12px;border:2px solid #b9d2ff;border-radius:50%;animation:crystal-ring 340ms ease-out both}
        .crystal-burst i{position:absolute;width:var(--size);height:calc(var(--size)*1.7);clip-path:polygon(0 0,100% 26%,30% 100%);background:linear-gradient(145deg,#b9d2ff,#ffffffbf 40%,#a5d7ff 68%,transparent);animation:crystal-fly 340ms cubic-bezier(.12,.72,.3,1) both}
        @keyframes crystal-fly{from{opacity:1;transform:translate(-50%,-50%) rotate(0) scale(.5)}to{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--spin)) scale(2.4)}}
        @keyframes crystal-ring{from{opacity:.9;transform:scale(.4)}to{opacity:0;transform:scale(4)}}
        @media(prefers-reduced-motion:reduce){.crystal-burst{display:none!important}}
      `;
      root.append(style);
    }
    (dialog || document.body).append(burst);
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
