// Case study, gallery layout: page fade-in, media fade-in, light/dark switch,
// chapter tracking for the rail, back button, globe menu and a fullscreen gallery.
(() => {
  'use strict';
  const root = document.documentElement;
  const body = document.body;

  // light / dark (remembered per visitor when the browser allows it)
  try { if (localStorage.getItem('mc-case-theme') === 'light') root.classList.add('light'); } catch (_) {}
  document.querySelectorAll('[data-pr-theme]').forEach((b) => b.addEventListener('click', () => {
    const light = root.classList.toggle('light');
    b.setAttribute('aria-pressed', String(light));
    try { localStorage.setItem('mc-case-theme', light ? 'light' : 'dark'); } catch (_) {}
  }));

  // page fades in once styles are ready
  requestAnimationFrame(() => body.classList.add('is-ready'));

  // media fade in as they load
  document.querySelectorAll('.pr-media img').forEach((img) => {
    const done = () => img.classList.add('loaded');
    if (img.complete && img.naturalWidth) done(); else img.addEventListener('load', done, { once: true });
  });

  // globe menu
  const globe = document.querySelector('.pr-globe');
  const setMenu = (open) => {
    body.classList.toggle('menu-open', open);
    globe?.setAttribute('aria-expanded', String(open));
  };
  globe?.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  document.querySelectorAll('.pr-menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  // back: to the page you came from on this site, otherwise the work grid
  document.querySelectorAll('[data-pr-back]').forEach((a) => a.addEventListener('click', (e) => {
    try { if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); } } catch (_) {}
  }));

  // chapter tracking
  const links = [...document.querySelectorAll('.pr-index a')];
  const targets = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
  let ticking = false, current = null;
  const track = () => {
    ticking = false;
    const line = innerHeight * 0.4;
    let active = targets[0];
    for (const t of targets) if (t.getBoundingClientRect().top <= line) active = t;
    if (innerHeight + scrollY >= root.scrollHeight - 4) active = targets[targets.length - 1];
    if (!active || active === current) return;
    current = active;
    links.forEach((a) => a.setAttribute('aria-current', String(a.hash === '#' + active.id)));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(track); } }, { passive: true });
  track();

  // fullscreen gallery: every media card, fading slides, dot pagination, prev/next cursor
  const cards = [...document.querySelectorAll('.pr-media[data-gallery]')];
  const gallery = document.getElementById('pr-gallery');
  if (!gallery || !cards.length) return;
  const slidesBox = gallery.querySelector('.pr-slides');
  const dotsBox = gallery.querySelector('.pr-dots');
  const cursor = gallery.querySelector('.pr-cursor');
  const slides = cards.map((card) => {
    const s = document.createElement('div');
    s.className = 'pr-slide';
    const frame = document.createElement('div');
    frame.style.setProperty('--ar', card.classList.contains('portrait') ? '744 / 998' : '1496 / 998');
    const img = card.querySelector('img');
    if (img && !card.classList.contains('is-dim')) { const c = img.cloneNode(); c.className = ''; c.removeAttribute('loading'); frame.append(c); }
    else frame.textContent = card.querySelector('.ph')?.textContent || 'Placeholder';
    s.append(frame); slidesBox.append(s);
    return s;
  });
  const dots = slides.map(() => { const d = document.createElement('i'); dotsBox.append(d); return d; });
  let index = 0, lastFocus = null;
  const show = (i) => {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('active', k === index));
    // dynamic dots: the active dot is full size, neighbours shrink with distance
    dots.forEach((d, k) => {
      const dist = Math.abs(k - index);
      d.classList.toggle('on', k === index);
      d.style.setProperty('--s', dist === 0 ? 1 : dist === 1 ? 1 : dist === 2 ? 0.75 : dist === 3 ? 0.5 : 0.33);
      d.style.display = dist > 4 ? 'none' : '';
    });
  };
  const open = (i) => { lastFocus = document.activeElement; show(i); gallery.classList.add('open'); gallery.setAttribute('aria-hidden', 'false'); gallery.querySelector('.pr-close').focus(); };
  const close = () => { gallery.classList.remove('open'); gallery.setAttribute('aria-hidden', 'true'); cursor.classList.remove('visible'); lastFocus?.focus?.(); };
  cards.forEach((card, i) => {
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.addEventListener('click', () => open(i));
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
  });
  document.querySelectorAll('[data-pr-play]').forEach((b) => b.addEventListener('click', () => open(0)));
  gallery.querySelector('.pr-close').addEventListener('click', close);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (gallery.classList.contains('open')) close(); else setMenu(false); }
    if (!gallery.classList.contains('open')) return;
    if (e.key === 'ArrowRight') show(index + 1);
    if (e.key === 'ArrowLeft') show(index - 1);
  });
  slidesBox.addEventListener('click', (e) => show(index + (e.clientX < innerWidth / 2 ? -1 : 1)));
  slidesBox.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    cursor.classList.add('visible');
    cursor.classList.toggle('prev', e.clientX < innerWidth / 2);
  });
  slidesBox.addEventListener('pointerleave', () => cursor.classList.remove('visible'));
})();
