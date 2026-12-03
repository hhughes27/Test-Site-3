// Smooth, weighted scrolling for mouse wheels and trackpads (Lenis). Touch devices and reduced-motion keep
// native scrolling. It drives the real page scroll position, so sticky sections and every scroll-linked effect
// keep working; it pauses while a popup or the menu is open, and never touches scrolling inside popups.
(() => {
  if (!window.Lenis) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (matchMedia('(hover: none), (pointer: coarse)').matches) return;
  const st = document.createElement('style');
  st.textContent = 'html.lenis,html.lenis body{height:auto}html.lenis.lenis-smooth{scroll-behavior:auto!important}.lenis.lenis-smooth [data-lenis-prevent]{overscroll-behavior:contain}.lenis.lenis-smooth iframe{pointer-events:none}';
  document.head.appendChild(st);
  const lenis = new Lenis({
    lerp: 0.1,
    wheelMultiplier: 0.95,
    smoothWheel: true,
    anchors: true,
    prevent: (node) => !!(node && node.closest && node.closest('dialog, .global-menu, .cx-menu, .cx-sheet, [data-lenis-prevent]')),
  });
  window.mcLenis = lenis;
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  let stopped = false;
  const sync = () => {
    const root = document.documentElement, body = document.body;
    const lock = root.classList.contains('mc-pop-lock') || (body && (body.classList.contains('menu-open') || body.classList.contains('mc-v32-modal-open'))) ||
      [...document.querySelectorAll('dialog[open]')].some((d) => { try { return d.matches(':modal'); } catch (_) { return false; } });
    if (lock !== stopped) { stopped = lock; lock ? lenis.stop() : lenis.start(); }
  };
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['class', 'open'] });
})();
