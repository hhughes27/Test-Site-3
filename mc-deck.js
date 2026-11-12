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

  // ---- holes: a black layer drawn on a canvas behind the page, with circles cut out of it to show the sky.
  //   'black' mode: lots of circles (mostly small, a few big) open all down the page as you scroll; in the
  //                 intro they open over the words too (the words vanish inside them); the bell curve fills
  //                 with sky from a small circle to the whole screen.
  //   'dark'  mode: solid black, only the bell curve's ignite opens up to the sky (instead of a solid colour).
  const holes = (() => {
    let cv, ctx, spots = [], raf = 0, mode = null, f = 0;
    const belief = document.querySelector('#belief');
    const mom = document.querySelector('[data-momentum-scroll]') || document.querySelector('#momentum');
    const ball = document.querySelector('[data-momentum-ui-ball]');
    const CONTENT = 'main h1, main h2, main h3, main p, main a, main button, main img, main video, main figure, main li, main .project-copy, main .discipline-stage, main .discipline-tabs, main .mc-cap-brief, main .momentum-graph, main .growth-stats, main .clarity-fluid-stage, main .hero-identity';
    let seed = 7;
    const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const plan = () => {
      seed = 7; spots = [];
      const sy = scrollY, W = innerWidth;
      const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { t: r.top + sy, b: r.bottom + sy }; };
      const hero = box(document.querySelector('.hero')), clear = box(document.querySelector('#clear-air'));
      const bel = box(belief), mo = box(mom), cla = box(document.querySelector('#clarity'));
      const top0 = hero ? hero.b : 0, end = clear ? clear.t : document.documentElement.scrollHeight;
      const rects = [...document.querySelectorAll(CONTENT)].filter((e) => !belief || !belief.contains(e)).map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height)
        .map((r) => ({ l: r.left - 18, r: r.right + 18, t: r.top + sy - 18, b: r.bottom + sy + 18 }));
      const clearOf = (x, y, r) => rects.every((q) => q.r < x - r || q.l > x + r || q.b < y - r || q.t > y + r);
      const inside = (y, s) => s && y > s.t && y < s.b;
      const area = W * (end - top0);
      const want = Math.round(area / 9000);
      for (let i = 0, got = 0; i < want * 40 && got < want; i++) {
        const u = rnd();
        const r = 3 + Math.pow(u, 3.2) * W * .2;                  // mostly tiny, a few large
        const x = f + rnd() * (W - 2 * f), y = top0 + rnd() * (end - top0);
        if (inside(y, mo) || inside(y, cla)) continue;             // the curve gets its own fill; clarity has its own reveal
        const inBelief = inside(y, bel);
        if (!inBelief && !clearOf(x, y, r)) continue;
        if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < s.r + r + 6)) continue;
        // in the intro they open once you have read past them; elsewhere as they come up the screen
        const at = inBelief ? .28 + rnd() * .42 : .5 + rnd() * .42;
        spots.push({ x, y, r, at, belief: inBelief });
        got++;
      }
    };
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const draw = () => {
      raf = 0;
      if (!mode) return;
      const w = cv.clientWidth, h = cv.clientHeight, sy = scrollY;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#080808'; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'destination-out';
      const maskStops = [];
      const bt = belief ? belief.getBoundingClientRect() : null;
      if (mode === 'black') {
        for (const s of spots) {
          const vy = s.y - sy;
          if (vy < -s.r || vy > h + s.r) continue;
          const t = Math.min(1, Math.max(0, (h * s.at - vy) / (h * .22) + .02));
          if (t <= 0) continue;
          const rr = s.r * ease(t);
          ctx.beginPath(); ctx.arc(s.x - f, vy, rr, 0, Math.PI * 2); ctx.fill();
          if (s.belief && bt) maskStops.push(`radial-gradient(circle at ${(s.x - bt.left).toFixed(1)}px ${(vy - bt.top).toFixed(1)}px, transparent ${rr.toFixed(1)}px, #000 ${(rr + .8).toFixed(1)}px)`);
        }
      }
      if (belief) {
        const m = maskStops.length ? maskStops.join(',') : 'none';
        belief.style.webkitMaskImage = m; belief.style.maskImage = m;
      }
      // the bell curve: a circle at the ball that grows to fill the section with sky
      if (mom) {
        const mr = mom.getBoundingClientRect();
        if (mr.bottom > 0 && mr.top < h) {
          const run = Math.max(1, mr.height - h), p = Math.min(1, Math.max(0, -mr.top / run));
          const burst = parseFloat(getComputedStyle(document.querySelector('#momentum')).getPropertyValue('--ignite-burst')) || 0;
          const diag = Math.hypot(w, h);
          let r = burst * burst * diag * 1.1;
          if (mode === 'black' && mr.top < h * .6) r = Math.max(r, 8 + Math.pow(p, 2.4) * diag);
          if (r > .5) {
            const b = ball ? ball.getBoundingClientRect() : null;
            const cx = b && b.width ? b.left + b.width / 2 - f : w * .5, cy = b && b.width ? b.top + b.height / 2 : h * .6;
            ctx.save(); ctx.beginPath(); ctx.rect(0, Math.max(0, mr.top), w, Math.min(h, mr.bottom) - Math.max(0, mr.top)); ctx.clip();
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
          }
        }
      }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
    let rt;
    const replan = () => { clearTimeout(rt); rt = setTimeout(() => { if (mode) { f = parseFloat(getComputedStyle(root).getPropertyValue('--mc-frame')) || 0; plan(); kick(); } }, 150); };
    return {
      set(m) {
        mode = m === 'black' || m === 'dark' ? m : null;
        if (mode && !cv) {
          cv = document.createElement('canvas'); cv.className = 'mc-holes'; cv.setAttribute('aria-hidden', 'true');
          const sky = document.querySelector('.mc-sky-frame');
          (sky ? sky.after(cv) : document.body.prepend(cv));
          ctx = cv.getContext('2d');
          addEventListener('scroll', () => mode && kick(), { passive: true });
          addEventListener('resize', replan, { passive: true });
          addEventListener('load', replan);
          (function loop() { if (mode) kick(); setTimeout(loop, 250); })();   // keeps the ignite in step with its own animation
        }
        if (!mode && belief) { belief.style.webkitMaskImage = ''; belief.style.maskImage = ''; }
        if (mode) { f = parseFloat(getComputedStyle(root).getPropertyValue('--mc-frame')) || 0; plan(); kick(); setTimeout(replan, 700); }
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
