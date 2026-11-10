// Modern Climate light / dark mode.
// One round button lives under the globe. When the globe menu opens (globe turns, links slide in
// from the left) the button slides down from under the globe in the same motion; it hides again
// when the menu closes. The choice is shared by every page that loads this script.
// A page sets its own starting look with <html data-mc-theme-default="dark|light">.
(() => {
  'use strict';
  const root = document.documentElement;
  const KEY = 'mc-theme';
  const read = () => { try { return localStorage.getItem(KEY); } catch (_) { return null; } };
  const save = (v) => { try { localStorage.setItem(KEY, v); } catch (_) {} };
  const current = () => (root.classList.contains('mc-dark') ? 'dark' : 'light');
  const apply = (theme) => {
    root.classList.toggle('mc-dark', theme === 'dark');
    root.classList.toggle('mc-light', theme === 'light');
  };
  apply(read() || root.dataset.mcThemeDefault || 'light');

  const css = `
.mc-theme-toggle{position:fixed;z-index:59;top:0;left:0;width:3.15rem;height:3.15rem;padding:0;display:grid;place-items:center;border-radius:50%;cursor:pointer;
  border:1px solid var(--mc-theme-line,currentColor);background:var(--mc-theme-bg,transparent);color:var(--mc-theme-fg,currentColor);
  -webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);
  opacity:0;visibility:hidden;pointer-events:none;transform:translate3d(0,var(--mc-theme-from,-58px),0) scale(.72);
  transition:transform .2s cubic-bezier(.23,1,.32,1),opacity .15s ease,visibility 0s linear .2s,background-color .5s,color .5s,border-color .5s}
.menu-open .mc-theme-toggle{opacity:1;visibility:visible;pointer-events:auto;transform:translate3d(0,0,0) scale(1);
  transition:transform .3s cubic-bezier(.23,1,.32,1),opacity .2s ease,visibility 0s,background-color .5s,color .5s,border-color .5s}
.mc-theme-toggle svg{width:44%;height:44%;overflow:visible;transform:rotate(-90deg);transition:transform .3s cubic-bezier(.23,1,.32,1)}
.menu-open .mc-theme-toggle svg{transform:rotate(0deg)}
.mc-theme-toggle circle{fill:none;stroke:currentColor;stroke-width:1.6}
.mc-theme-toggle path{fill:currentColor;transform-origin:12px 12px;transition:transform .5s cubic-bezier(.23,1,.32,1)}
html.mc-light .mc-theme-toggle path{transform:rotate(180deg)}
.mc-theme-toggle:hover{background:var(--mc-theme-hover-bg,currentColor)}
.mc-theme-toggle:hover svg{color:var(--mc-theme-hover-fg,inherit)}
.mc-theme-toggle:active{scale:.95}
.mc-theme-toggle:focus-visible{outline:1px solid currentColor;outline-offset:2px}
@media (max-width:700px){.mc-theme-toggle{width:2.8rem;height:2.8rem}}
@media (prefers-reduced-motion:reduce){.mc-theme-toggle,.menu-open .mc-theme-toggle,.mc-theme-toggle svg{transition:opacity .2s ease,visibility 0s}}`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);

  const start = () => {
    const globe = document.querySelector('.pr-globe,.cx-globe,.globe-menu-toggle');
    if (!globe) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mc-theme-toggle';
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z"/></svg>';
    const label = () => {
      const dark = current() === 'dark';
      btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      btn.setAttribute('aria-pressed', String(dark));
    };
    label();
    document.body.append(btn);

    // sit exactly under the globe, 8px below it
    const place = () => {
      const r = globe.getBoundingClientRect();
      if (!r.width) return;
      btn.style.width = btn.style.height = r.width + 'px';
      btn.style.left = r.left + 'px';
      btn.style.top = (r.bottom + 8) + 'px';
      btn.style.setProperty('--mc-theme-from', -(r.height + 8) + 'px');
    };
    place();
    addEventListener('resize', place, { passive: true });
    addEventListener('scroll', place, { passive: true });
    new MutationObserver(() => {
      const open = document.body.classList.contains('menu-open');
      if (open) place();
      btn.tabIndex = open ? 0 : -1;
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    btn.tabIndex = document.body.classList.contains('menu-open') ? 0 : -1;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = current() === 'dark' ? 'light' : 'dark';
      apply(next);
      save(next);
      label();
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
