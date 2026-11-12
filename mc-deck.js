// Copy-deck pass helpers.
(() => {
  const root = document.documentElement;
  const vw = () => root.clientWidth;
  const rangeWidth = (el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; };

  // 1. Hero: "Made to last." starts under "change."; the pair is as big as the screen allows and centred.
  const title = document.querySelector('.hero-title');
  const change = title && title.querySelector('.hero-change');
  const one = title && title.querySelector('.hero-line-one');
  const two = title && title.querySelector('.hero-line-two');
  const fitHero = () => {
    if (!change) return;
    title.style.setProperty('--mc-hero-fs', '100px');
    title.style.setProperty('--mc-hero-offset', '0px');
    const off = change.getBoundingClientRect().left - one.getBoundingClientRect().left;
    const need = Math.max(rangeWidth(one), off + rangeWidth(two));       // at 100px
    const byWidth = 100 * (vw() * (vw() < 700 ? .9 : .84)) / need;
    const byHeight = innerHeight * .29;                                   // two lines stay inside the screen
    const fs = Math.min(byWidth, byHeight);
    const k = fs / 100;
    title.style.setProperty('--mc-hero-fs', fs + 'px');
    title.style.setProperty('--mc-hero-offset', Math.round(off * k) + 'px');
    title.style.setProperty('--mc-hero-x', Math.max(0, Math.round((vw() - need * k) / 2)) + 'px');
    // measure what actually rendered and even out the space left of line one and right of line two
    const r1 = document.createRange(); r1.selectNodeContents(one);
    const r2 = document.createRange(); r2.selectNodeContents(two);
    const gapL = r1.getBoundingClientRect().left, gapR = vw() - r2.getBoundingClientRect().right;
    const x = parseFloat(title.style.getPropertyValue('--mc-hero-x')) + (gapR - gapL) / 2;
    title.style.setProperty('--mc-hero-x', Math.max(0, Math.round(x)) + 'px');
  };

  // 2. Section headlines: one font, one line, one size - the size the longest one needs to fit on a line.
  const SECTION = ['#discipline-title', '#momentum-title', '#growth-title', '#clarity-title', '#work-title', '#clear-air-title'];
  const CARD = '#capabilities .discipline-panel .discipline-copy h3';
  const prep = (el) => { el.setAttribute('data-mc-fit', ''); for (const [k, v] of [['display', 'block'], ['width', '100%'], ['max-width', 'none'], ['white-space', 'nowrap'], ['font-size', '200px']]) el.style.setProperty(k, v, 'important'); };
  const fitHeads = () => {
    const wh = document.querySelector('.work .work-head');
    if (wh) {
      wh.style.setProperty('display', 'block', 'important');
      wh.style.setProperty('padding-left', '0px', 'important');
      const ref = document.querySelector('#discipline-title');
      const dx = ref ? ref.getBoundingClientRect().left - wh.getBoundingClientRect().left : 0;
      if (dx > 0) wh.style.setProperty('padding-left', Math.round(dx) + 'px', 'important');
    }
    const ca = document.getElementById('clear-air-title');
    if (ca) for (const el of [ca, ...ca.querySelectorAll('*')]) for (const [k, v] of [['font-family', '"fabiola-capitals","Fabiola Capitals","Helvetica Neue",Helvetica,Arial,sans-serif'], ['font-weight', '400'], ['letter-spacing', '0'], ['text-transform', 'uppercase'], ['text-shadow', 'none']]) el.style.setProperty(k, v, 'important');
    const heads = SECTION.map((s) => document.querySelector(s)).filter(Boolean);
    let size = vw() < 700 ? 64 : 150;
    for (const el of heads) {
      prep(el);
      const w = vw() - 2 * el.getBoundingClientRect().left, sw = rangeWidth(el);   // same blank space left and right
      if (w > 0 && sw) size = Math.min(size, 200 * w / sw * .985);
    }
    for (const el of heads) el.style.setProperty('font-size', size + 'px', 'important');
    document.querySelectorAll(CARD).forEach((el) => {
      if (!el.offsetParent) return;             // inactive tabs are sized when they open
      prep(el);
      const w = el.clientWidth, sw = rangeWidth(el);
      if (w && sw) el.style.setProperty('font-size', Math.min(92, 200 * w / sw * .985) + 'px', 'important');
    });
  };
  document.addEventListener('click', (e) => { if (e.target.closest('.discipline-tab')) setTimeout(fitHeads, 60); });

  // 3. The sky frame's top edge: a fixed strip with rounded inner corners; its shape only changes on resize.
  const topStrip = document.querySelector('.mc-sky-top');
  const frame = () => {
    if (!topStrip) return;
    const cs = getComputedStyle(root);
    const f = parseFloat(cs.getPropertyValue('--mc-frame')) || 16, r = parseFloat(cs.getPropertyValue('--mc-frame-r')) || 22;
    const w = topStrip.clientWidth, h = f + r + 2;
    topStrip.style.setProperty('--mc-top-clip', `path(evenodd, "M0 0H${w}V${h}H0Z M${f} ${h}V${f + r}A${r} ${r} 0 0 1 ${f + r} ${f}H${w - f - r}A${r} ${r} 0 0 1 ${w - f} ${f + r}V${h}Z")`);
  };
  const kick = () => {};

  // 4. Clarity's window shows the same sky, in step with the background.
  const bg = document.querySelector('.mc-sky-frame video');
  const followers = [document.querySelector('.clarity-sky'), document.querySelector('.mc-sky-top video')].filter(Boolean);
  if (bg) setInterval(() => { for (const v of followers) if (Math.abs(v.currentTime - bg.currentTime) > .12) v.currentTime = bg.currentTime; }, 1000);

  // 5. Hero small copy sits under the wordmark text.
  const placeKicker = () => {
    const f = parseFloat(getComputedStyle(root).getPropertyValue('--mc-frame')) || 16, small = vw() < 700;
    const logo = document.querySelector('.mc-static-header-logo'), globe = document.querySelector('.globe-menu-toggle');
    const set = (el, o) => { if (el) for (const k in o) el.style.setProperty(k, o[k], 'important'); };
    set(logo, { position: 'fixed', left: (f + (small ? 14 : 22)) + 'px', top: (f + (small ? 14 : 20)) + 'px', margin: '0', padding: '0', transform: 'none' });
    set(globe, { background: 'transparent', 'background-color': 'transparent', 'box-shadow': 'none', color: '#fff', 'border-color': '#fff', 'mix-blend-mode': 'normal', position: 'fixed', right: (f + (small ? 12 : 20)) + 'px', left: 'auto', top: (f + (small ? 11 : 16)) + 'px', margin: '0' });
    const word = document.querySelector('.mc-static-header-logo span'), id = document.querySelector('.hero-identity');
    if (!word || !id || !id.offsetParent) return;
    const host = id.offsetParent.getBoundingClientRect();
    id.style.setProperty('left', Math.round(word.getBoundingClientRect().left - host.left) + 'px', 'important');
  };

  const workTitle = () => {
    const t = document.getElementById('work-browser-title');
    if (t) for (const [k, v] of [['font-family', '"fabiola-capitals","Fabiola Capitals","Helvetica Neue",Helvetica,Arial,sans-serif'], ['font-weight', '400'], ['letter-spacing', '0'], ['text-transform', 'uppercase']]) t.style.setProperty(k, v, 'important');
  };
  const run = () => { fitHero(); fitHeads(); frame(); placeKicker(); workTitle(); };
  run();
  if (document.fonts) document.fonts.ready.then(run);
  addEventListener('load', run);
  addEventListener('scroll', kick, { passive: true });
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(run, 80); kick(); }, { passive: true });
})();

// Colour modes, switched from under the globe while the menu is open:
//   dark  - the site as built (solid black)                                    (default)
//   black - solid black, but as you scroll, circles open up in the empty space and show the sky behind
//   day   - no black: the whole site sits on the bright, blurred day sky
//   night - the same, on the blurred night sky
(() => {
  const root = document.documentElement;
  const KEY = 'mc-mode';
  const MODES = ['dark', 'black', 'day', 'night'];
  const read = () => { try { const m = localStorage.getItem(KEY); return MODES.includes(m) ? m : (m === 'sky' ? 'day' : 'dark'); } catch (_) { return 'dark'; } };
  const save = (v) => { try { localStorage.setItem(KEY, v); } catch (_) {} };
  const SRC = { day: 'assets/video/clarity-loop.mp4', night: 'assets/video/night-loop.mp4' };
  let sw = null, mode = 'dark';
  const setVideos = (src) => {
    document.querySelectorAll('.mc-sky-frame video, .mc-sky-top video').forEach((v) => {
      if (v.getAttribute('src') === src) return;
      v.setAttribute('src', src); v.load(); const p = v.play(); if (p && p.catch) p.catch(() => {});
    });
  };
  const apply = (m) => {
    mode = m;
    root.classList.toggle('mc-sky-mode', m === 'day' || m === 'night');
    root.classList.toggle('mc-night-mode', m === 'night');
    root.classList.toggle('mc-holes-mode', m === 'black');
    root.classList.toggle('mc-dark-mode', m === 'dark');
    setVideos(m === 'night' ? SRC.night : SRC.day);
    if (sw) sw.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
    holes.set(m);
  };

  // ---- holes: crisp circles cut out of each section (a mask per section), showing the sky behind.
  //   'black' mode: 16 circles a section - mostly tiny, a few up to a half-dollar coin, never bigger. Circles in
  //                 empty space open ahead of you; circles over words, cards or boxes only open once that part has
  //                 scrolled up past where you read. Some open a second, slightly larger step. The bell curve gets
  //                 circles only in its empty side space. Never on the landing video.
  //   'dark' + 'black': the curve's ignite opens the curve's screen to the sky at the very end (the one full fill).
  const holes = (() => {
    const mom = document.querySelector('[data-momentum-scroll]');
    const sticky = document.querySelector('#momentum .momentum-sticky');
    const graph = document.querySelector('#momentum .momentum-graph');
    const momEl = document.querySelector('#momentum');
    const SECTIONS = ['#belief', '#work', '#capabilities', '#growth'];
    const CONTENT = 'h1, h2, h3, p, a, button, img, video, figure, li, .project-copy, .discipline-stage, .discipline-tabs, .growth-stats, .belief-footer-wordmark, .section-label';
    const MAXR = 55;
    let mode = null, groups = [], momSpots = [], raf = 0, seed = 11;
    const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const sizes = () => {
      const s = [];
      for (let i = 0; i < 9; i++) s.push(3 + rnd() * 8);       // pin-pricks
      for (let i = 0; i < 4; i++) s.push(12 + rnd() * 12);     // small
      for (let i = 0; i < 3; i++) s.push(28 + rnd() * 22);     // up to a half dollar
      return s;
    };
    const hits = (rects, x, y, r, pad) => rects.some((q) => !(q.r < x - r - pad || q.l > x + r + pad || q.b < y - r - pad || q.t > y + r + pad));
    const place = (W, H, rects, list, mustBeClear) => {
      const out = [];
      for (const r of sizes()) {
        for (let t = 0; t < 80; t++) {
          const x = r + 6 + rnd() * (W - 2 * r - 12), y = r + 20 + rnd() * (H - 2 * r - 40);
          if (out.some((s) => Math.hypot(s.x - x, s.y - y) < s.r2 + r + 18)) continue;
          const onContent = hits(rects, x, y, r, 10);
          if (mustBeClear && onContent) continue;
          const grows = rnd() < .35;
          out.push({ x, y, r, r2: grows ? Math.min(MAXR, r * (1.4 + rnd() * .6)) : r, onContent, k: rnd(), k2: rnd(), cur: 0 });
          break;
        }
      }
      return out;
    };
    const plan = () => {
      seed = 11; groups = [];
      for (const sel of SECTIONS) {
        const el = document.querySelector(sel); if (!el) continue;
        const br = el.getBoundingClientRect();
        const rects = [...el.querySelectorAll(CONTENT)].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height)
          .map((r) => ({ l: r.left - br.left, r: r.right - br.left, t: r.top - br.top, b: r.bottom - br.top }));
        groups.push({ el, spots: place(br.width, br.height, rects), last: '' });
      }
      momSpots = [];
      if (sticky && graph) {
        const sr = sticky.getBoundingClientRect();
        const rects = [...sticky.querySelectorAll('h2, p, a, .momentum-callout, [data-momentum-progress], .momentum-curve-base')].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height)
          .map((r) => ({ l: r.left - sr.left, r: r.right - sr.left, t: r.top - sr.top, b: r.bottom - sr.top }));
        momSpots = place(sr.width, sr.height, rects, true);
      }
    };
    const ease = (c, t) => { const d = t - c; return Math.abs(d) < .25 ? t : c + d * .1; };
    const grad = (x, y, r) => `radial-gradient(circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, transparent ${r.toFixed(2)}px, #000 ${(r + .5).toFixed(2)}px)`;
    const setMask = (g, m) => { if (g.last === m) return; g.last = m; g.el.style.webkitMaskImage = m; g.el.style.maskImage = m; };
    const momGroup = { el: sticky, last: '' };
    const frame = () => {
      raf = 0;
      if (!mode) return;
      const h = innerHeight; let moving = false;
      if (mode === 'black') {
        for (const g of groups) {
          const br = g.el.getBoundingClientRect();
          if (br.bottom < -200 || br.top > h + 200) { if (g.spots.some((s) => s.cur)) { /* keep state */ } continue; }
          const layers = [];
          for (const s of g.spots) {
            const vy = br.top + s.y;                                   // where it sits on screen now
            // over content: only once it has gone up past the reading area; in empty space: as it comes up the screen
            const open = s.onContent ? vy < h * (.1 + s.k * .16) : vy < h * (.55 + s.k * .35);
            const more = s.onContent ? vy < h * (.02 + s.k2 * .08) : vy < h * (.25 + s.k2 * .25);
            const target = open ? (more ? s.r2 : s.r) : 0;
            const n = ease(s.cur, target); if (n !== s.cur) moving = true; s.cur = n;
            if (s.cur > .3) layers.push(grad(s.x, s.y, s.cur));
          }
          setMask(g, layers.length ? layers.join(',') : 'none');
        }
      }
      let live = false;
      if (sticky && mom) {
        const r = mom.getBoundingClientRect();
        if (r.bottom > 0 && r.top < h) {
          live = true;
          const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - h)));
          const sr = sticky.getBoundingClientRect(), layers = [];
          if (mode === 'black') {
            for (const s of momSpots) {
              const target = p > .04 + s.k * .6 ? (p > .3 + s.k2 * .5 ? s.r2 : s.r) : 0;
              const n = ease(s.cur, target); if (n !== s.cur) moving = true; s.cur = n;
              if (s.cur > .3) layers.push(grad(s.x, s.y, s.cur));
            }
          }
          const burst = parseFloat(getComputedStyle(momEl).getPropertyValue('--ignite-burst')) || 0;
          if (burst > .002 && graph) {
            const gr = graph.getBoundingClientRect();
            layers.push(grad(gr.left - sr.left + gr.width * .765, gr.top - sr.top + gr.height * .46, burst * burst * Math.hypot(innerWidth, h) * 1.15));
          }
          setMask(momGroup, layers.length ? layers.join(',') : 'none');
        }
      }
      if (moving || live) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && mode) raf = requestAnimationFrame(frame); };
    const clearAll = () => { for (const g of groups.concat([momGroup])) if (g.el) { g.last = ''; g.el.style.webkitMaskImage = ''; g.el.style.maskImage = ''; } };
    let rt, wired = false;
    const replan = () => { clearTimeout(rt); rt = setTimeout(() => { if (mode) { plan(); kick(); } }, 200); };
    return {
      set(m) {
        mode = m === 'black' || m === 'dark' ? m : null;
        if (!wired) { wired = true; addEventListener('scroll', kick, { passive: true }); addEventListener('resize', replan, { passive: true }); addEventListener('load', replan); }
        clearAll();
        if (mode) { plan(); kick(); setTimeout(replan, 900); }
      },
    };
  })();

  const ICON = {
    dark: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" class="fill"/></svg>',
    black: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="10" r="2.2"/><circle cx="15" cy="14.5" r="1.4"/></svg>',
    day: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
    night: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fill" d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/></svg>',
  };
  const LABEL = { dark: 'Dark mode', black: 'Black mode with sky reveals', day: 'Day sky mode', night: 'Night sky mode' };
  const start = () => {
    const globe = document.querySelector('.globe-menu-toggle');
    if (!globe) return;
    sw = document.createElement('div');
    sw.className = 'mc-mode-switch'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Colour mode');
    sw.innerHTML = MODES.map((m) => `<button type="button" data-mode="${m}" aria-label="${LABEL[m]}" title="${LABEL[m]}">${ICON[m]}</button>`).join('');
    document.body.append(sw);
    sw.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; save(b.dataset.mode); apply(b.dataset.mode); });
    const place = () => { const r = globe.getBoundingClientRect(); if (!r.width) return; sw.style.top = (r.bottom + 10) + 'px'; sw.style.right = (innerWidth - r.right) + 'px'; };
    place(); addEventListener('resize', place, { passive: true }); addEventListener('load', place);
    apply(read());
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

// Footer line: cut real gaps in the line where the guy's hands and chin cross it. The rig marks those
// spots with its .pk-mask rectangles (which switch as he grips / points); we read whichever are showing
// and turn them into a mask on the line, so the sky or the blue shows through - nothing is painted over.
(() => {
  const line = document.querySelector('.site-footer .footer-utility');
  if (!line) return;
  let on = false, last = '';
  const tick = () => {
    if (!on) return;
    const peeker = line.querySelector('.mc-peeker');
    if (peeker) {
      const lr = line.getBoundingClientRect();
      const x0 = lr.left - innerWidth, W = lr.width + innerWidth * 2;   // the ::before line runs 100vw past both sides
      const gaps = [];
      peeker.querySelectorAll('.pk-mask').forEach((g) => {
        if (parseFloat(getComputedStyle(g).opacity) < .5) return;
        g.querySelectorAll('rect').forEach((r) => { const b = r.getBoundingClientRect(); if (b.width) gaps.push([b.left - x0, b.right - x0]); });
      });
      gaps.sort((a, b) => a[0] - b[0]);
      let stops = [], at = 0;
      for (const [a, b] of gaps) { stops.push(`#000 ${at}px`, `#000 ${a}px`, `transparent ${a}px`, `transparent ${b}px`); at = b; }
      const mask = gaps.length ? `linear-gradient(90deg, ${stops.join(', ')}, #000 ${at}px, #000 ${W}px)` : 'none';
      if (mask !== last) { line.style.setProperty('--mc-line-mask', mask); last = mask; }
    }
    requestAnimationFrame(tick);
  };
  new IntersectionObserver((es) => { const v = es[0].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(tick); } else if (!v) on = false; }).observe(line);
})();

/* upload-36: keep the night glow out of the graph's clipped drawing area.
   Relocating, rather than duplicating, preserves the existing scroll-driven opacity. */
(() => {
  const stage = document.querySelector('#momentum .momentum-sticky');
  const burst = document.querySelector('#momentum .momentum-ignite-burst');
  if (stage && burst && burst.parentElement !== stage) stage.appendChild(burst);
})();
