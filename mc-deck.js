// Copy-deck pass helpers.
(() => {
  const root = document.documentElement;
  // 1. Hero: "Made to last." starts exactly under "change.", and the pair is sized to fit the screen.
  const title = document.querySelector('.hero-title');
  const change = title && title.querySelector('.hero-change');
  const one = title && title.querySelector('.hero-line-one');
  const two = title && title.querySelector('.hero-line-two');
  const fitHero = () => {
    if (!change) return;
    title.style.removeProperty('--mc-hero-fs');
    title.style.setProperty('--mc-hero-offset', '0px');
    const cs = getComputedStyle(title);
    const vw = document.documentElement.clientWidth;
    const avail = vw - title.getBoundingClientRect().left - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const measure = () => {
      const off = change.getBoundingClientRect().left - one.getBoundingClientRect().left;
      const w1 = rangeWidth(one), w2 = rangeWidth(two);
      return { off, need: Math.max(w1, off + w2) };
    };
    let m = measure();
    if (m.need > avail) {
      title.style.setProperty('--mc-hero-fs', (parseFloat(cs.fontSize) * avail / m.need * .985) + 'px');
      m = measure();
    }
    title.style.setProperty('--mc-hero-offset', Math.round(m.off) + 'px');
  };
  const rangeWidth = (el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; };

  // 2. Rows that sit on the headline column inside an inset container.
  const alignToHead = () => {
    const ref = document.querySelector('#discipline-title');
    if (!ref) return;
    const x = ref.getBoundingClientRect().left;
    document.querySelectorAll('.discipline-tabs').forEach((el) => {
      el.style.removeProperty('margin-left');
      const parent = el.parentElement.getBoundingClientRect().left + parseFloat(getComputedStyle(el.parentElement).paddingLeft);
      el.style.setProperty('margin-left', Math.max(0, Math.round(x - parent)) + 'px', 'important');
    });
  };

  const run = () => { fitHero(); };
  run();
  if (document.fonts) document.fonts.ready.then(run);
  addEventListener('load', run);
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(run, 80); }, { passive: true });
})();

// The sky frame: thin sky on the left, right and (at the top of the page) top edge; the site's top corners are rounded.
(() => {
  const frame = document.querySelector('.mc-sky-frame');
  if (!frame) return;
  let raf = 0;
  const draw = () => {
    raf = 0;
    const cs = getComputedStyle(document.documentElement);
    const f = parseFloat(cs.getPropertyValue('--mc-frame')) || 10, r = parseFloat(cs.getPropertyValue('--mc-frame-r')) || 16;
    const w = innerWidth, h = innerHeight, top = f - scrollY;
    if (top < -r - 2) { frame.style.setProperty('--mc-frame-clip', `path(evenodd, "M0 0H${w}V${h}H0Z M${f} -1H${w - f}V${h + 1}H${f}Z")`); return; }
    const t = top, L = f, R = w - f;
    frame.style.setProperty('--mc-frame-clip', `path(evenodd, "M0 0H${w}V${h}H0Z M${L} ${t + r}A${r} ${r} 0 0 1 ${L + r} ${t}H${R - r}A${r} ${r} 0 0 1 ${R} ${t + r}V${h + 1}H${L}Z")`);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
  draw();
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick, { passive: true });
  const v = frame.querySelector('video');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches && v) v.pause();
})();
