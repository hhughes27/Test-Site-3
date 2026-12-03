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
      const rail = on && a.closest('.cx-chips ol');
      if (rail) {
        const chip = a.getBoundingClientRect();
        const strip = rail.getBoundingClientRect();
        rail.scrollLeft += chip.left + chip.width / 2 - strip.left - strip.width / 2;
      }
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

// "More work" strip: scrolls sideways; cards reaching the right edge shrink to half size and pile up,
// then unstack as the strip scrolls (the stacking rail from Porto Rocha's case pages, turned on its side).
(() => {
  'use strict';
  const rail = document.querySelector('[data-cx-rail]');
  if (!rail) return;
  const cards = [...rail.querySelectorAll('.cx-card')];
  if (!cards.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  rail.classList.add('is-rail');
  cards.forEach((c, i) => { c.style.zIndex = String(cards.length - i); c.draggable = false; c.querySelector('img')?.setAttribute('draggable', 'false'); });

  // arrows beside "All work"
  const head = rail.previousElementSibling?.classList.contains('cx-more-head') ? rail.previousElementSibling : null;
  let prev, next;
  if (head) {
    const nav = document.createElement('div');
    nav.className = 'cx-rail-nav';
    nav.innerHTML = '<button type="button" aria-label="Scroll work left">←</button><button type="button" aria-label="Scroll work right">→</button>';
    [prev, next] = nav.children;
    const link = head.querySelector('a');
    link ? head.insertBefore(nav, link) : head.append(nav);
  }

  let pitch = 0, raf = 0;
  const measure = () => {
    const gap = parseFloat(getComputedStyle(rail).columnGap) || 8;
    pitch = cards[0].offsetWidth + gap;
    // room at the end so the last cards can fully unstack
    rail.style.paddingRight = Math.max(0, pitch + gap) + 'px';
  };
  const layout = () => {
    raf = 0;
    // cards past `start` ease into a pile whose last, half-size card sits flush with the right edge
    const W = rail.clientWidth, cw = cards[0].offsetWidth, start = W - pitch * 2;
    const room = W - cw * 0.5 - start, span = room * 2;
    for (const c of cards) {
      const x = c.offsetLeft - rail.scrollLeft;
      if (reduce.matches || x <= start) { c.style.transform = ''; c.style.setProperty('--stack', '0'); continue; }
      const p = Math.min(1, (x - start) / span);
      const target = start + room * (1 - (1 - p) * (1 - p));
      c.style.transform = `translate3d(${(target - x).toFixed(1)}px,0,0) scale(${(1 - 0.5 * p).toFixed(3)})`;
      c.style.setProperty('--stack', p.toFixed(3));
    }
    const max = rail.scrollWidth - W;
    if (prev) prev.disabled = rail.scrollLeft <= 2;
    if (next) next.disabled = rail.scrollLeft >= max - 2;
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(layout); };
  measure(); layout();
  rail.addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => { measure(); queue(); }, { passive: true });
  reduce.addEventListener?.('change', queue);
  prev?.addEventListener('click', () => rail.scrollBy({ left: -pitch * 2, behavior: reduce.matches ? 'auto' : 'smooth' }));
  next?.addEventListener('click', () => rail.scrollBy({ left: pitch * 2, behavior: reduce.matches ? 'auto' : 'smooth' }));

  // drag to scroll with a mouse (touch and trackpads scroll natively)
  let down = null, moved = false;
  rail.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = { x: e.clientX, left: rail.scrollLeft }; moved = false;
  });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (!moved && Math.abs(dx) > 5) { moved = true; rail.classList.add('is-dragging'); }
    if (moved) rail.scrollLeft = down.left - dx;
  });
  addEventListener('pointerup', () => {
    if (!down) return;
    down = null;
    if (moved) setTimeout(() => rail.classList.remove('is-dragging'), 0);
  });
  rail.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
})();
