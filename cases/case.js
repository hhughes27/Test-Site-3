// Case study page behaviour: story/gallery sheets and the image strip arrows.
(() => {
  'use strict';
  // back button: returns to the page you came from on this site, otherwise to the work grid
  (function addBack(){
    const bar = document.querySelector('.cs-nav'); if (!bar || bar.querySelector('.cs-back')) return;
    const a = document.createElement('a'); a.className = 'cs-pill cs-back'; a.href = '../index.html#work'; a.textContent = '← Back';
    a.addEventListener('click', (e) => {
      try { if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); } } catch (_) {}
    });
    bar.prepend(a);
  })();

  const sheets = { story: document.getElementById('cs-story'), gallery: document.getElementById('cs-gallery') };

  function open(name, push) {
    const d = sheets[name];
    if (!d || d.open) return;
    d.showModal();
    d.querySelector('.cs-sheet-scroll').scrollTop = 0;
    if (push) {
      const u = new URL(location.href);
      u.searchParams.set(name, 'true');
      history.replaceState(null, '', u);
    }
  }
  function clearParam(name) {
    const u = new URL(location.href);
    if (u.searchParams.has(name)) { u.searchParams.delete(name); history.replaceState(null, '', u); }
  }

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-cs-open]');
    if (opener) { e.preventDefault(); open(opener.dataset.csOpen, true); return; }
    const closer = e.target.closest('.cs-close');
    if (closer) { closer.closest('dialog').close(); return; }
    // click on the dimmed area outside a sheet closes it
    if (e.target.matches('dialog.cs-sheet')) {
      const r = e.target.getBoundingClientRect();
      if (e.clientY < r.top) e.target.close();
    }
  });
  for (const [name, d] of Object.entries(sheets)) d?.addEventListener('close', () => clearParam(name));

  // deep links: ?story=true or ?gallery=true
  const params = new URLSearchParams(location.search);
  for (const name of Object.keys(sheets)) if (params.get(name) === 'true') open(name, false);

  // chapter rail: mark the section being read, reveal the rail title after the intro
  const bar = document.querySelector('.cs-bar');
  const setBar = () => document.documentElement.style.setProperty('--bar-h', (bar ? bar.offsetHeight : 62) + 'px');
  setBar(); addEventListener('resize', setBar);
  const links = [...document.querySelectorAll('.cs-index a')];
  const targets = links.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
  const intro = document.querySelector('.cs-intro h1');
  let ticking = false, current = null;
  function trackChapter() {
    ticking = false;
    const line = innerHeight * 0.35;
    // group side-by-side tiles into rows; the row being read is the last one above the reading line
    const rows = [];
    for (const t of targets) {
      const top = t.getBoundingClientRect().top;
      const row = rows[rows.length - 1];
      if (row && Math.abs(top - row.top) < 2) row.ids.push(t.id); else rows.push({ top, ids: [t.id] });
    }
    let active = rows[0];
    for (const r of rows) if (r.top <= line) active = r;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) active = rows[rows.length - 1];
    const key = active.ids.join();
    if (key !== current) {
      current = key;
      for (const a of links) {
        const on = active.ids.includes(a.hash.slice(1));
        a.setAttribute('aria-current', on ? 'true' : 'false');
        if (on && a.hash.slice(1) === active.ids[0] && matchMedia('(max-width:1099px)').matches) a.scrollIntoView({ block: 'nearest', inline: 'center' });
      }
    }
    if (intro) document.body.classList.toggle('cs-scrolled', intro.getBoundingClientRect().bottom < 0);
  }
  if (targets.length) {
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(trackChapter); } }, { passive: true });
    trackChapter();
  }

  // image strip arrows
  const track = document.querySelector('.cs-strip-track');
  const prev = document.querySelector('[data-cs-strip="prev"]');
  const next = document.querySelector('[data-cs-strip="next"]');
  if (track && prev && next) {
    const step = () => Math.max(track.clientWidth * 0.75, 280);
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    const sync = () => {
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4;
    };
    track.addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    sync();
  }
})();
