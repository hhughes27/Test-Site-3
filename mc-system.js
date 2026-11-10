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

  // ---- 3. morph words: the crafted word keeps its own design but takes the exact width of the
  //         Helvetica word it replaces (same start, same baseline), so the sentence never gains gaps;
  //         when it opens with the same Helvetica letter, that letter matches the original exactly ----
  const fontOf = (t) => { const c = getComputedStyle(t); return `${c.fontStyle} ${c.fontWeight} ${parseFloat(c.fontSize)}px ${c.fontFamily}`; };
  const fitWord = (svg) => {
    const gN = svg.querySelector('.mc-exported-normal'), gW = svg.querySelector('.mc-exported-wild');
    if (!gN || !gW) return;
    const W = [...gW.querySelectorAll('text')];
    W.forEach((t) => t.removeAttribute('transform'));
    let bN, bW;
    try { bN = gN.getBBox(); bW = gW.getBBox(); } catch (e) { return; }
    if (bN.width < 1 || bW.width < 1) return;
    const n0 = gN.querySelector('text'), w0 = W[0];
    const base = +(n0?.getAttribute('y')) || 313.2;
    let tf;
    if (w0 && /helvetica/i.test(w0.style.fontFamily || '')) {
      // the crafted word opens with the same Helvetica letter ("a" in air): that letter lands exactly
      // on the original one (same spot, same size) and the rest of the crafted word scales with it
      const k = (parseFloat(n0.style.fontSize) || 309.4) / (parseFloat(w0.style.fontSize) || 309.4);
      tf = `translate(${+n0.getAttribute('x')} ${base}) scale(${k.toFixed(4)}) translate(${-w0.getAttribute('x')} ${-w0.getAttribute('y')})`;
    } else {
      const k = bN.width / bW.width;
      tf = `translate(${bN.x.toFixed(2)} ${base}) scale(${k.toFixed(4)}) translate(${(-bW.x).toFixed(2)} ${-base})`;
    }
    W.forEach((t) => t.setAttribute('transform', tf));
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
