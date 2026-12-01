/* Capabilities page: "All momentum. No spin."
   The ball travels the growth curve as the section scrolls past, and Accelerate, Sustain and Ignite
   light up in turn. Reduced motion shows the finished curve with all three lit. */
(() => {
  'use strict';
  const sec = document.querySelector('[data-mcm]');
  if (!sec) return;
  const track = sec.querySelector('.mcm-scroll');
  const line = sec.querySelector('.mcm-progress');
  const ball = sec.querySelector('.mcm-ball');
  const halo = sec.querySelector('.mcm-halo');
  const stages = [...sec.querySelectorAll('.mcm-stage')];
  const index = sec.querySelector('.mcm-index');
  const L = line.getTotalLength();
  const STOPS = [0, 0.36, 0.7]; // where each mode begins along the curve
  const clamp = (v) => Math.max(0, Math.min(1, v));
  line.style.strokeDasharray = String(L);

  const paint = (p) => {
    line.style.strokeDashoffset = String(L * (1 - p));
    const pt = line.getPointAtLength(L * p);
    ball.setAttribute('cx', pt.x.toFixed(1)); ball.setAttribute('cy', pt.y.toFixed(1));
    halo.setAttribute('cx', pt.x.toFixed(1)); halo.setAttribute('cy', pt.y.toFixed(1));
    let at = 0;
    STOPS.forEach((s, i) => { if (p >= s) at = i; });
    stages.forEach((el, i) => {
      el.classList.toggle('is-on', i === at);
      el.classList.toggle('is-past', i < at);
    });
    if (index) index.textContent = String(at + 1).padStart(2, '0');
  };

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    sec.classList.add('is-static');
    paint(1);
    stages.forEach((el) => el.classList.add('is-on'));
    return;
  }

  let raf = 0;
  const update = () => {
    raf = 0;
    const r = track.getBoundingClientRect();
    const travel = Math.max(1, r.height - innerHeight);
    paint(clamp(-r.top / travel));
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick, { passive: true });
  update();
})();
