// Case study (story layout): globe menu, story sheet, chapter tracking, scroll-lit preview, wireframes.
(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // globe menu, same behaviour as the homepage
  const globe = document.querySelector('.cx-globe');
  const menu = document.getElementById('cx-menu');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    globe?.setAttribute('aria-expanded', String(open));
    globe?.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menu?.setAttribute('aria-hidden', String(!open));
  };
  globe?.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  menu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // full story sheet (?story=true opens it)
  const sheet = document.getElementById('cx-story');
  const setParam = (on) => { const u = new URL(location.href); on ? u.searchParams.set('story', 'true') : u.searchParams.delete('story'); history.replaceState(null, '', u); };
  const openSheet = (push) => { if (!sheet || sheet.open) return; sheet.showModal(); sheet.querySelector('.cx-sheet-scroll').scrollTop = 0; if (push) setParam(true); };
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-cx-story]')) { e.preventDefault(); openSheet(true); return; }
    if (e.target.closest('.cx-close')) { sheet.close(); return; }
    if (e.target === sheet && e.clientY < sheet.getBoundingClientRect().top) sheet.close();
  });
  sheet?.addEventListener('close', () => setParam(false));
  if (new URLSearchParams(location.search).get('story') === 'true') openSheet(false);

  // story preview: words go from translucent to ink as the paragraph scrolls toward the button
  const reveal = document.querySelector('.cx-reveal');
  let words = [];
  if (reveal) {
    const text = reveal.textContent.trim().replace(/\s+/g, ' ');
    reveal.setAttribute('aria-label', text);
    reveal.innerHTML = text.split(' ').map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    words = [...reveal.querySelectorAll('.w')];
  }
  function light() {
    if (!reveal) return;
    if (reduce) { words.forEach((w) => w.style.setProperty('--a', 1)); return; }
    const r = reveal.getBoundingClientRect(), vh = innerHeight;
    // 0 when the paragraph's top reaches 85% of the viewport, 1 when its bottom reaches 55%
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.3)));
    const n = words.length, soft = 6; // number of words in the fade band: keeps it gradual
    words.forEach((w, i) => {
      const t = Math.min(1, Math.max(0, (p * (n + soft) - i) / soft));
      w.style.setProperty('--a', (0.16 + 0.84 * t).toFixed(3));
    });
  }

  // chapter tracking for the right rail and the phone chips
  const links = [...document.querySelectorAll('.cx-index a, .cx-chips a')];
  const ids = [...new Set(links.map((a) => a.hash.slice(1)))];
  const targets = ids.map((id) => document.getElementById(id)).filter(Boolean);
  let current = null;
  function track() {
    const line = innerHeight * 0.35;
    let active = targets[0];
    for (const t of targets) if (t.getBoundingClientRect().top <= line) active = t;
    if (innerHeight + scrollY >= root.scrollHeight - 4) active = targets[targets.length - 1];
    if (!active || active === current) return;
    current = active;
    for (const a of links) {
      const on = a.hash === '#' + active.id;
      a.setAttribute('aria-current', on ? 'true' : 'false');
      if (on && a.closest('.cx-chips')) a.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
  }

  let ticking = false;
  const frame = () => { ticking = false; light(); track(); };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame);
  frame();

  // wireframes draw when they come into view
  const wires = document.querySelectorAll('.cx-wire');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.35 });
    wires.forEach((w) => io.observe(w));
  } else wires.forEach((w) => w.classList.add('is-in'));
})();
