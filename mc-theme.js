// Modern Climate case pages: light (sun) or black, switched from the header.
// Other inner pages (work, capabilities, careers) stay black.
(() => {
  const root = document.documentElement;
  const KEY = 'mc-case-theme';
  const isCase = () => document.body && document.body.classList.contains('cx') && !document.body.classList.contains('mc-page');

  // First visit: follow the homepage choice (sun -> light, black / night -> black).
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
  const apply = (t) => {
    root.classList.toggle('mc-dark', t === 'dark');
    root.classList.toggle('mc-light', t === 'light');
    document.querySelectorAll('.mc-case-mode button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.theme === t)));
  };

  // Set the theme before paint (this script is deferred, so the body exists).
  root.classList.add('mc-dark');
  if (!isCase()) return;
  apply(read());

  const css = document.createElement('style');
  css.textContent = `
.mc-case-mode{display:inline-flex;gap:3px;padding:3px;border:1px solid currentColor;border-radius:999px;color:var(--ink,#0b0b0a);margin-left:auto;margin-right:12px;align-self:center;position:relative;z-index:2}
.mc-case-mode button{width:32px;height:32px;padding:0;display:grid;place-items:center;border:0;border-radius:50%;background:transparent;color:inherit;cursor:pointer;transition:background-color .18s ease,color .18s ease}
.mc-case-mode button[aria-pressed="true"]{background:var(--ink,#0b0b0a);color:var(--paper-light,#eeeae1)}
@media (hover:hover){.mc-case-mode button:not([aria-pressed="true"]):hover{background:color-mix(in srgb,currentColor 14%,transparent)}}
.mc-case-mode svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round}
.mc-case-mode svg .fill{fill:currentColor;stroke:none}
.cx-bar{display:flex;align-items:flex-start}
html.mc-light body.cx :is(.cx-btn:not([data-cx-story]),.cx-back){border-color:rgba(11,11,10,.45)!important;color:#0b0b0a!important;background:transparent!important}
@media (hover:hover){html.mc-light body.cx :is(.cx-btn:not([data-cx-story]),.cx-back):hover{background:#0b0b0a!important;border-color:#0b0b0a!important;color:#eeeae1!important}}
`;
  document.head.append(css);

  const ICON = {
    light: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
    dark: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" class="fill"/></svg>',
  };
  const sw = document.createElement('div');
  sw.className = 'mc-case-mode';
  sw.setAttribute('role', 'group');
  sw.setAttribute('aria-label', 'Colour mode');
  sw.innerHTML = [['light', 'Light'], ['dark', 'Black']].map(([t, l]) => `<button type="button" data-theme="${t}" aria-label="${l}" title="${l}">${ICON[t]}</button>`).join('');
  sw.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    try { localStorage.setItem(KEY, b.dataset.theme); } catch (_) {}
    apply(b.dataset.theme);
  });
  const bar = document.querySelector('.cx-bar');
  const globe = bar && bar.querySelector('.cx-globe');
  if (globe) globe.before(sw); else if (bar) bar.append(sw);
  apply(read());
})();
