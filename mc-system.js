// Site-wide behaviour that goes with mc-system.css.
// 1. The globe menu closes itself as soon as you scroll down.
// 2. --mc-head-x: the x of the section headline column, so blocks that are laid out
//    differently ("Let's clear the air") can start on the same line.
(() => {
  'use strict';
  const body = document.body;
  const toggle = () => document.querySelector('.globe-menu-toggle, .cx-globe, .pr-globe');
  const isOpen = () => body.classList.contains('menu-open');

  // ---- 1. close the menu on scroll down ----
  let openY = null;
  const close = () => {
    if (!isOpen()) return;
    const t = toggle();
    if (t) t.click(); else body.classList.remove('menu-open');
    openY = null;
  };
  new MutationObserver(() => { openY = isOpen() ? scrollY : null; })
    .observe(body, { attributes: true, attributeFilter: ['class'] });
  addEventListener('scroll', () => { if (openY !== null && scrollY - openY > 24) close(); }, { passive: true });
  // when the open menu locks page scroll, a downward wheel / swipe still closes it
  addEventListener('wheel', (e) => { if (isOpen() && e.deltaY > 6) close(); }, { passive: true });
  let ty = null;
  addEventListener('touchstart', (e) => { ty = e.touches[0]?.clientY ?? null; }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (ty === null || !isOpen()) return;
    if (ty - (e.touches[0]?.clientY ?? ty) > 30) { ty = null; close(); }
  }, { passive: true });

  // ---- 2. headline column ----
  const ref = document.querySelector('#discipline-title');
  const setHead = () => {
    if (!ref) return;
    const r = ref.getBoundingClientRect();
    if (r.width) document.documentElement.style.setProperty('--mc-head-x', Math.round(r.left) + 'px');
  };
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(setHead, 120); }, { passive: true });
  addEventListener('load', setHead);
  (document.fonts?.ready || Promise.resolve()).then(setHead);
  setHead();

  // ---- 3. morph words: every crafted letter takes the exact box of the Helvetica letter it replaces ----
  // (ink measured with canvas TextMetrics, so different typefaces end up the same visual size)
  const cvs = document.createElement('canvas').getContext('2d');
  const fontOf = (t) => { const c = getComputedStyle(t); return `${c.fontStyle} ${c.fontWeight} ${parseFloat(c.fontSize)}px ${c.fontFamily}`; };
  const ink = (t) => {
    cvs.font = fontOf(t);
    const m = cvs.measureText(t.textContent);
    const x = +t.getAttribute('x') || 0, y = +t.getAttribute('y') || 0;
    return { l: x - m.actualBoundingBoxLeft, r: x + m.actualBoundingBoxRight, t: y - m.actualBoundingBoxAscent, b: y + m.actualBoundingBoxDescent };
  };
  const fitWord = (svg) => {
    const N = [...svg.querySelectorAll('.mc-exported-normal text')], W = [...svg.querySelectorAll('.mc-exported-wild text')];
    if (!N.length || N.length !== W.length) return;
    W.forEach((w, i) => {
      w.removeAttribute('transform');
      const a = ink(N[i]), b = ink(w);
      const hA = a.b - a.t, hB = b.b - b.t, wA = a.r - a.l, wB = b.r - b.l;
      if (hA < 1 || hB < 1 || wB < 1) return;
      // same height as the Helvetica letter, never wider than it plus a little
      const s = Math.max(.35, Math.min(2.5, Math.min(hA / hB, (wA * 1.25) / wB)));
      const cxA = (a.l + a.r) / 2, cxB = (b.l + b.r) / 2;
      w.setAttribute('transform', `translate(${cxA.toFixed(2)} ${a.b.toFixed(2)}) scale(${s.toFixed(4)}) translate(${(-cxB).toFixed(2)} ${(-b.b).toFixed(2)})`);
    });
  };
  const fitAll = () => document.querySelectorAll('.mc-configured-end-svg').forEach(fitWord);
  const fams = new Set();
  document.querySelectorAll('.mc-exported-wild text').forEach((t) => fams.add(fontOf(t) + '|' + t.textContent));
  Promise.all([...fams].map((f) => { const [font, ch] = f.split('|'); return document.fonts?.load(font, ch).catch(() => null); }))
    .then(fitAll, fitAll);
  document.fonts?.addEventListener?.('loadingdone', fitAll);
  addEventListener('load', fitAll);
  fitAll();
})();
