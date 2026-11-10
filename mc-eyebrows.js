// Section eyebrows (01 / Find what matters, 02 / What we do ...): every one sits on the same column as the
// hero metadata (under the "Modern Climate" wordmark) at the same distance from the top of its section,
// and fades out as it slides under the fixed logo, like "Independent advertising agency" does.
(() => {
  'use strict';
  const SEL = '.belief > .section-label, .discipline-intro > .section-label, .momentum-heading > .section-label, .clarity-section .clarity-kicker, .people-section .people-head > .section-label';
  const labels = [...document.querySelectorAll(SEL)];
  const logo = document.querySelector('.mc-static-header-logo');
  if (!labels.length || !logo) return;
  const word = logo.querySelector('span') || logo;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let shifts = new Map(), pending = false;

  const topFor = () => Math.round(Math.min(112, Math.max(72, innerWidth * 0.065)));
  const align = () => {
    const x = word.getBoundingClientRect().left, T = topFor();
    shifts = new Map();
    for (const el of labels) {
      el.style.removeProperty('translate');
      const section = el.closest('section') || el.parentElement;
      const r = el.getBoundingClientRect(), s = section.getBoundingClientRect();
      if (!r.width) continue;
      const dx = innerWidth <= 700 ? 0 : x - r.left;
      const dy = T - (r.top - s.top);
      shifts.set(el, [dx, dy]);
      el.style.setProperty('translate', `${dx.toFixed(1)}px ${dy.toFixed(1)}px`, 'important');
    }
    fade();
  };
  const fade = () => {
    pending = false;
    const lb = logo.getBoundingClientRect().bottom;
    for (const el of labels) {
      const r = el.getBoundingClientRect();
      const t = reduce.matches ? (r.top > lb ? 1 : 0) : clamp((r.top - lb) / 64);
      el.style.setProperty('opacity', (t * t * (3 - 2 * t)).toFixed(3), 'important');
    }
  };
  addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(fade); } }, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(align, 150); }, { passive: true });
  (document.fonts?.ready || Promise.resolve()).then(() => requestAnimationFrame(align));
  align();
})();
