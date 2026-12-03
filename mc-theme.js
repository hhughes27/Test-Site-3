// Modern Climate case pages: light (heavy frosted glass over the sky) or black.
// The switch sits in the left rail, between the project subtitle and the Momentum line.
// Other inner pages (work, capabilities, careers) stay black.
(() => {
  const root = document.documentElement;
  const KEY = 'mc-case-theme';
  const isCase = () => document.body && document.body.classList.contains('cx') && !document.body.classList.contains('mc-page');

  // First visit: follow the homepage (black / safe mode -> black; sky -> light by day, black at night).
  // Default is light (the sky); dark only when the visitor picks it.
  const read = () => {
    try { const m = localStorage.getItem('mc-mode-v44'); if (m) return m === 'dark' ? 'dark' : 'light'; return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; } catch (_) { return 'light'; }
  };

  root.classList.add('mc-dark');
  // Back + globe sit in the top-right corner (same spot as the homepage globe), clear of the content
  const corner = document.createElement('style');
  corner.textContent = 'body.cx .cx-bar{padding-right:clamp(16px,2.5vw,36px)!important}body.cx .cx-menu{right:calc(clamp(16px,2.5vw,36px) + 3.6rem)!important}body.cx .cx-menu nav{background:rgba(35,35,35,.27)!important;border:1px solid rgba(255,255,255,.48)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 8px 24px rgba(0,0,0,.1)!important;-webkit-backdrop-filter:blur(24px) saturate(1.25)!important;backdrop-filter:blur(24px) saturate(1.25)!important}body.cx .cx-menu a{color:#fff!important}body.cx .cx-menu a:hover,body.cx .cx-menu a:focus-visible{background:rgba(255,255,255,.15)!important}body.cx.menu-open .cx-globe,.menu-open body.cx .cx-globe,body.cx .menu-open .cx-globe{background:#fff!important;color:#0b0b0a!important;border-color:#fff!important}body.cx .cx-back,body.cx .cx-globe{-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}html.mc-light body.cx .cx-back,html.mc-light body.cx .cx-globe{background:transparent!important;color:#1d1d1f!important;border-color:rgba(29,29,31,.35)!important}html.mc-dark body.cx .cx-back,html.mc-dark body.cx .cx-globe{background:rgba(0,0,0,.35)!important}';
  corner.textContent += 'html body.cx .cx-bar.cx-bar{background:transparent!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important;border:0!important;padding:32px 36px 0 38px!important;pointer-events:none}html body.cx .cx-bar.cx-bar>*{pointer-events:auto}html body.cx .cx-bar.cx-bar .cx-home{gap:12px!important;margin-top:4px!important;align-items:center!important;pointer-events:auto!important;font-size:clamp(1.45rem,2.05vw,1.95rem)!important}html body.cx .cx-bar.cx-bar .cx-home svg{display:block!important;visibility:visible!important;opacity:1!important;flex:0 0 44px!important;width:44px!important;height:54px!important;fill:currentColor!important}html body.cx .cx-bar.cx-bar .cx-home svg :is(polygon,path){fill:currentColor!important}html body.cx .cx-bar.cx-bar :is(.cx-globe,.cx-back){margin-top:0!important;background:transparent!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}html body.cx .cx-bar.cx-bar .cx-globe{width:44px!important;height:44px!important}html body.cx .cx-chips{background:transparent!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}';
  document.head.append(corner);
  const menuNav = document.querySelector('#cx-menu nav');
  if (menuNav) {
    const rootPath = (document.querySelector('script[src*="mc-theme.js"]')?.getAttribute('src') || '').replace(/mc-theme\.js.*$/, '');
    menuNav.innerHTML = `<a href="${rootPath}index.html#open-work">Work</a><a href="${rootPath}index.html#open-careers">Careers</a><a data-mc-contact-open="1" href="#mc-contact-dialog">Contact</a>`;
  }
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
.mc-case-sky video{width:100%;height:100%;object-fit:cover;filter:blur(34px) saturate(1.6) brightness(.74) contrast(1.1);transform:scale(1.12)}
.mc-case-sky::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,50,140,.12),rgba(12,50,140,.26))}
/* light mode: Apple light grey with dark type (the same grey as the homepage popups); dark mode stays black */
html.mc-light .mc-case-sky{display:none!important}
html.mc-light{--ink:#1d1d1f;--paper-light:#f5f5f7;--tile:#e8e8ed;--tile-2:#dedee3;--fg:#1d1d1f;--fg-dim:rgba(29,29,31,.58);--line:rgba(29,29,31,.14)}
html.mc-light,html.mc-light body.cx{background:#f5f5f7!important;color:#1d1d1f}
html.mc-light body.cx{text-shadow:none}

/* the switch: sun - track - moon, quiet until hovered */
.mc-case-mode{display:inline-flex;align-items:center;gap:7px;padding:0;margin:-.4rem 0 -.2rem;border:0;background:none;color:var(--fg,#0b0b0a);cursor:pointer;opacity:.6;transition:opacity .2s}
.mc-case-mode:hover,.mc-case-mode:focus-visible{opacity:1}
.mc-case-mode svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;transition:opacity .2s}
.mc-case-mode svg .fill{fill:currentColor;stroke:none}
.mc-case-mode .t{position:relative;width:28px;height:15px;border-radius:999px;border:1px solid currentColor}
.mc-case-mode .t::after{content:"";position:absolute;top:2px;left:2px;width:9px;height:9px;border-radius:50%;background:currentColor;transition:transform .28s cubic-bezier(.23,1,.32,1)}
.mc-case-mode[aria-checked="true"] .t::after{transform:translateX(13px)}
.mc-case-mode[aria-checked="true"] .sun,.mc-case-mode[aria-checked="false"] .moon{opacity:.35}
`;
  document.head.append(css);

  const switches = [];
  const apply = (t) => {
    root.classList.toggle('mc-dark', t === 'dark');
    root.classList.toggle('mc-light', t === 'light');
    vid.pause();
  };
  // colour mode lives in the globe menu, stacked under the globe like the homepage: sun on top, moon below,
  // a white circle slides to the chosen one. It shares the homepage setting.
  const sw = document.createElement('div');
  sw.className = 'mc-mode-switch mc-case-switch'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Colour mode');
  sw.innerHTML = '<button type="button" data-t="light" aria-label="Light mode"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg></button><button type="button" data-t="dark" aria-label="Dark mode"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="fill" d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/></svg></button>';
  document.body.append(sw);
  sw.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const t = b.dataset.t;
    try { localStorage.setItem(KEY, t); localStorage.setItem('mc-mode-v44', t === 'dark' ? 'dark' : 'sky'); } catch (_) {}
    apply(t);
  });
  const swCss = document.createElement('style');
  swCss.textContent = `
.mc-case-switch{position:fixed;z-index:60;display:flex;flex-direction:column;gap:4px;padding:4px;border:1px solid rgba(255,255,255,.48);border-radius:999px;background:rgba(35,35,35,.5);-webkit-backdrop-filter:blur(24px) saturate(1.25);backdrop-filter:blur(24px) saturate(1.25);opacity:0;visibility:hidden;pointer-events:none;transform:translateY(-6px);transition:opacity .15s ease,transform .2s cubic-bezier(.23,1,.32,1),visibility 0s linear .2s}
.menu-open .mc-case-switch{opacity:1;visibility:visible;pointer-events:auto;transform:none;transition:opacity .2s ease,transform .25s cubic-bezier(.23,1,.32,1),visibility 0s}
.mc-case-switch::before{content:"";position:absolute;left:4px;top:4px;width:36px;height:36px;border-radius:50%;background:#fff;transition:transform .38s cubic-bezier(.23,1,.32,1);pointer-events:none}
html.mc-dark .mc-case-switch::before{transform:translateY(40px)}
.mc-case-switch button{position:relative;z-index:1;width:36px;height:36px;padding:0;display:grid;place-items:center;border:0;border-radius:50%;background:transparent;color:#fff;cursor:pointer;transition:color .3s ease}
html.mc-light .mc-case-switch button[data-t="light"],html.mc-dark .mc-case-switch button[data-t="dark"]{color:#0b0b0a}
.mc-case-switch svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round}
.mc-case-switch svg .fill{fill:currentColor;stroke:none}
html.mc-light body.cx .cx-menu nav{background:rgba(29,29,31,.86)!important}
@media (prefers-reduced-motion:reduce){.mc-case-switch::before{transition:none}}
`;
  document.head.append(swCss);
  const globe = document.querySelector('.cx-globe');
  const place = () => {
    if (!globe) return;
    const r = globe.getBoundingClientRect(), w = sw.offsetWidth || 46;
    sw.style.top = (r.bottom + 10) + 'px';
    sw.style.left = (r.left + r.width / 2 - w / 2) + 'px';
  };
  addEventListener('resize', place); addEventListener('load', place);
  new MutationObserver(place).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  place();
  // the old switch in the left rail is gone
  document.querySelectorAll('.mc-case-mode').forEach((n) => n.remove());
  apply(read());
})();
