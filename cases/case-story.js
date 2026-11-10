// Case study (story layout): globe menu, story sheet, chapter tracking, wireframes.
(() => {
  'use strict';
  const root = document.documentElement;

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

  // back button: returns to the page you came from on this site, otherwise to the work grid
  (function addBack(){
    const bar = document.querySelector('.cx-bar'); if (!bar || bar.querySelector('.cx-back')) return;
    const a = document.createElement('a'); a.className = 'cx-back'; a.href = '../index.html#work'; a.textContent = '← Back';
    a.addEventListener('click', (e) => {
      try { if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); } } catch (_) {}
    });
    bar.insertBefore(a, bar.querySelector('.cx-globe'));
  })();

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

  // chapter tracking for the left rail and the phone chips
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
  const frame = () => { ticking = false; track(); };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame);
  frame();

  // thanks card (bottom of the rail) opens and closes
  document.querySelectorAll('.cx-thanks-toggle').forEach((b) => b.addEventListener('click', () => {
    const card = b.closest('.cx-thanks-card'); const open = !card.classList.contains('is-open');
    card.classList.toggle('is-open', open); b.setAttribute('aria-expanded', String(open));
  }));

  // wireframes draw when they come into view
  const wires = document.querySelectorAll('.cx-wire');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.4 });
    wires.forEach((w) => io.observe(w));
  } else wires.forEach((w) => w.classList.add('is-in'));
})();
