// Modern Climate case pages: light (heavy frosted glass over the sky) or black.
// The switch sits in the left rail, between the project subtitle and the Momentum line.
// Other inner pages (work, capabilities, careers) stay black.
(() => {
  const root = document.documentElement;
  const KEY = 'mc-case-theme';
  const isCase = () => document.body && document.body.classList.contains('cx') && !document.body.classList.contains('mc-page');

  // First visit: follow the homepage (black / safe mode -> black; sky -> light by day, black at night).
  const read = () => {
    try {
      const v = localStorage.getItem(KEY);
      if (v === 'light' || v === 'dark') return v;
      const home = localStorage.getItem('mc-mode-v44');
      if (home === 'dark' || home === 'black') return 'dark';
      const h = new Date().getHours();
      return (h < 6 || h >= 19) ? 'dark' : 'light';
    } catch (_) { return 'dark'; }
  };

  root.classList.add('mc-dark');
  if (!isCase()) return;

  // Sky behind the glass (only used in light mode).
  const base = (document.querySelector('script[src*="mc-theme.js"]')?.getAttribute('src') || '').replace(/mc-theme\.js.*$/, '');
  const sky = document.createElement('div');
  sky.className = 'mc-case-sky';
  sky.setAttribute('aria-hidden', 'true');
  sky.innerHTML = `<video muted loop playsinline preload="metadata" poster="${base}assets/video/sky-loop-poster.jpg" src="${base}assets/video/sky-loop.mp4"></video>`;
  document.body.prepend(sky);
  const vid = sky.querySelector('video');

  const css = document.createElement('style');
  css.textContent = `
.mc-case-sky{position:fixed;inset:0;z-index:-1;pointer-events:none;display:none;background:#5f8fd6 center/cover no-repeat url("${base}assets/video/sky-loop-poster.jpg")}
.mc-case-sky video{width:100%;height:100%;object-fit:cover;filter:blur(18px) saturate(1.25);transform:scale(1.08)}
.mc-case-sky::after{content:"";position:absolute;inset:0;background:rgba(244,242,237,.62);-webkit-backdrop-filter:blur(30px) saturate(1.1);backdrop-filter:blur(30px) saturate(1.1)}
html.mc-light .mc-case-sky{display:block}
html.mc-light,html.mc-light body.cx{background:transparent!important}
html.mc-light{--paper-light:transparent;--tile:rgba(255,255,255,.38);--tile-2:rgba(255,255,255,.3);--line:rgba(11,11,10,.12)}
html.mc-light body.cx .cx-bar,html.mc-light body.cx .cx-chips{background:rgba(240,239,235,.8)!important;-webkit-backdrop-filter:blur(22px) saturate(1.2)!important;backdrop-filter:blur(22px) saturate(1.2)!important}
html.mc-light body.cx :is(.cx-btn:not([data-cx-story]),.cx-back){border-color:rgba(11,11,10,.45)!important;color:#0b0b0a!important;background:transparent!important}
@media (hover:hover){html.mc-light body.cx :is(.cx-btn:not([data-cx-story]),.cx-back):hover{background:#0b0b0a!important;border-color:#0b0b0a!important;color:#eeeae1!important}}

/* the switch: a quiet track with a sliding knob */
.mc-case-mode{display:inline-flex;align-items:center;gap:10px;padding:0;margin:-.4rem 0 -.2rem;border:0;background:none;color:var(--fg,#0b0b0a);cursor:pointer;font:500 10px/1 "Helvetica Neue",Helvetica,Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.72;transition:opacity .2s}
.mc-case-mode:hover,.mc-case-mode:focus-visible{opacity:1}
.mc-case-mode .t{position:relative;width:34px;height:18px;border-radius:999px;border:1px solid currentColor;opacity:.9}
.mc-case-mode .t::after{content:"";position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:currentColor;transition:transform .28s cubic-bezier(.23,1,.32,1)}
.mc-case-mode[aria-checked="true"] .t::after{transform:translateX(16px)}
`;
  document.head.append(css);

  const switches = [];
  const apply = (t) => {
    root.classList.toggle('mc-dark', t === 'dark');
    root.classList.toggle('mc-light', t === 'light');
    switches.forEach((b) => {
      b.setAttribute('aria-checked', String(t === 'dark'));
      b.querySelector('.l').textContent = t === 'dark' ? 'Dark' : 'Light';
    });
    if (t === 'light') { const p = vid.play(); if (p && p.catch) p.catch(() => {}); } else vid.pause();
  };
  const make = () => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mc-case-mode';
    b.setAttribute('role', 'switch');
    b.setAttribute('aria-label', 'Dark mode');
    b.innerHTML = '<span class="t" aria-hidden="true"></span><span class="l"></span>';
    b.addEventListener('click', () => {
      const t = root.classList.contains('mc-dark') ? 'light' : 'dark';
      try { localStorage.setItem(KEY, t); } catch (_) {}
      apply(t);
    });
    switches.push(b);
    return b;
  };
  // after each project name block (the left rail, and the mobile header)
  document.querySelectorAll('.cx-side-name').forEach((n) => n.after(make()));
  apply(read());
})();
