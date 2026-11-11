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

  const run = () => { fitHero(); alignToHead(); };
  run();
  if (document.fonts) document.fonts.ready.then(run);
  addEventListener('load', run);
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(run, 80); }, { passive: true });
})();
