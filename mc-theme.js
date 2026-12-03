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
    try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; } catch (_) { return 'light'; }
  };

  root.classList.add('mc-dark');
  // Back + globe sit in the top-right corner (same spot as the homepage globe), clear of the content
  const corner = document.createElement('style');
  corner.textContent = 'body.cx .cx-bar{padding-right:clamp(16px,2.5vw,36px)!important}body.cx .cx-menu{right:calc(clamp(16px,2.5vw,36px) + 3.6rem)!important}body.cx .cx-menu nav{background:rgba(35,35,35,.27)!important;border:1px solid rgba(255,255,255,.48)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 8px 24px rgba(0,0,0,.1)!important;-webkit-backdrop-filter:blur(24px) saturate(1.25)!important;backdrop-filter:blur(24px) saturate(1.25)!important}body.cx .cx-menu a{color:#fff!important}body.cx .cx-menu a:hover,body.cx .cx-menu a:focus-visible{background:rgba(255,255,255,.15)!important}body.cx.menu-open .cx-globe,.menu-open body.cx .cx-globe,body.cx .menu-open .cx-globe{background:#fff!important;color:#0b0b0a!important;border-color:#fff!important}body.cx .cx-back,body.cx .cx-globe{-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}html.mc-light body.cx .cx-back,html.mc-light body.cx .cx-globe{background:rgba(255,255,255,.14)!important;color:#fff!important;border-color:rgba(255,255,255,.7)!important}html.mc-dark body.cx .cx-back,html.mc-dark body.cx .cx-globe{background:rgba(0,0,0,.35)!important}';
  corner.textContent += 'html body.cx .cx-bar.cx-bar{background:transparent!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important;border:0!important;padding:32px 36px 0 38px!important;pointer-events:none}html body.cx .cx-bar.cx-bar>*{pointer-events:auto}html body.cx .cx-bar.cx-bar .cx-home{gap:12px!important;margin-top:4px!important;align-items:center!important;pointer-events:auto!important;font-size:clamp(1.45rem,2.05vw,1.95rem)!important}html body.cx .cx-bar.cx-bar .cx-home svg{display:block!important;visibility:visible!important;opacity:1!important;flex:0 0 44px!important;width:44px!important;height:54px!important;fill:currentColor!important}html body.cx .cx-bar.cx-bar .cx-home svg :is(polygon,path){fill:currentColor!important}html body.cx .cx-bar.cx-bar :is(.cx-globe,.cx-back){margin-top:0!important;background:transparent!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}html body.cx .cx-bar.cx-bar .cx-globe{width:44px!important;height:44px!important}html body.cx .cx-chips{background:transparent!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}';
  document.head.append(corner);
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
html.mc-light .mc-case-sky{display:block}
html.mc-light,html.mc-light body.cx{background:transparent!important}
html.mc-light{--paper-light:transparent;--tile:rgba(255,255,255,.16);--tile-2:rgba(255,255,255,.12);--ink:#fff;--fg:#fff;--fg-dim:rgba(255,255,255,.74);--line:rgba(255,255,255,.3)}
html.mc-light body.cx{color:#fff;text-shadow:0 1px 14px rgba(6,28,90,.28)}
html.mc-light body.cx :is(.cx-text p,.cx-text li,.cx-story p,.cx-story li,.cx-side-name span,.cx-index a,.cx-facts dt,.cx-label){color:rgba(255,255,255,.86)!important}
html.mc-light body.cx .cx-ph>span{color:#0b0b0a!important;text-shadow:none!important}
html.mc-light body.cx :is(.cx-side-name strong,.cx-facts dd,.cx-home,h1,h2,h3){color:#fff!important}
html.mc-light body.cx .cx-bar,html.mc-light body.cx .cx-chips{background:transparent!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important;border:0!important}
html.mc-light body.cx :is(.cx-btn:not([data-cx-story]),.cx-back){border-color:rgba(255,255,255,.6)!important;color:#fff!important}html.mc-light body.cx .cx-btn:not([data-cx-story]){background:transparent!important}
@media (hover:hover){html.mc-light body.cx :is(.cx-btn:not([data-cx-story]),.cx-back):hover{background:#fff!important;border-color:#fff!important;color:#0b0b0a!important}}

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
    switches.forEach((b) => {
      b.setAttribute('aria-checked', String(t === 'dark'));
    });
    if (t === 'light') { const p = vid.play(); if (p && p.catch) p.catch(() => {}); } else vid.pause();
  };
  const make = () => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mc-case-mode';
    b.setAttribute('role', 'switch');
    b.setAttribute('aria-label', 'Dark mode');
    b.innerHTML = '<svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg><span class="t" aria-hidden="true"></span><svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path class="fill" d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/></svg>';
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
