/* Modern Climate V44
   1. Work archive: the hovered client row turns white with black type and stays lit while its bento shows.
   2. Bento results: every client's stat gets its own chart (bars, dot matrix, ring, bubbles, waffle,
      line, arc, petals, comparison, capsules, steps, lollipops, ranked bars) drawn from the tile's data.
   3. Black-with-sky mode: soft inner shading on every circle cut into the page.
   5. Nav popups: blurred page behind, a light grid, and graphics that break up the copy
      (service/value scroll wheels with a proof stat, a growth curve and a petal chart). */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const ready = (fn) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn());

  /* ------------------------------------------------------------------ hero line: quietly editable
     Click the headline and type to try a new line. Enter keeps it, Esc undoes, clearing it brings
     back the original. The line is remembered in this browser only; ?line=Your+line also sets it. */
  ready(() => {
    const h = document.querySelector('#top .mc-hero-lockup h1');
    if (!h) return;
    const KEY = 'mc-hero-line', ORIGINAL = h.textContent.trim();
    const read = () => { try { return localStorage.getItem(KEY) || ''; } catch (_) { return ''; } };
    const write = (v) => { try { v && v !== ORIGINAL ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch (_) {} };
    // Phones: each sentence gets its own line ("Built to change." over "Made to last."), sized so the
    // longest line fills the width. Desktop keeps the single line.
    const phone = matchMedia('(max-width: 800px)');
    const stack = () => {
      const flat = h.textContent.replace(/\s+/g, ' ').trim();
      const want = phone.matches && document.activeElement !== h ? flat.replace(/([.!?])\s+(?=\S)/g, '$1\n') : flat;
      if (h.textContent !== want) h.textContent = want;
      h.classList.toggle('is-stacked', want.includes('\n'));
    };
    const fit = () => {
      stack();
      h.style.fontSize = '';
      const room = h.parentElement.clientWidth - 32;
      if (h.classList.contains('is-stacked')) {
        // measure the widest line at a known size, then scale to fill the room
        h.style.fontSize = '100px';
        const probe = document.createElement('span');
        probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:inherit;letter-spacing:inherit;text-transform:inherit';
        h.append(probe);
        let widest = 0;
        for (const line of h.firstChild.textContent.split('\n')) { probe.textContent = line; widest = Math.max(widest, probe.getBoundingClientRect().width); }
        probe.remove();
        if (widest > 0 && room > 0) h.style.fontSize = Math.min(100 * room / widest, 96).toFixed(1) + 'px';
        return;
      }
      const w = h.scrollWidth;
      if (w > room && room > 0) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * room / w).toFixed(1) + 'px';
    };
    phone.addEventListener?.('change', fit);
    const fromUrl = new URLSearchParams(location.search).get('line');
    const start = (fromUrl || read() || ORIGINAL).trim();
    if (fromUrl) write(fromUrl.trim());
    h.textContent = start;
    try { h.contentEditable = 'plaintext-only'; } catch (_) { h.contentEditable = 'true'; }
    if (h.contentEditable !== 'plaintext-only') h.contentEditable = 'true';
    h.spellcheck = false;
    h.setAttribute('autocorrect', 'off'); h.setAttribute('autocapitalize', 'off'); h.setAttribute('translate', 'no');
    let before = start;
    h.addEventListener('focus', () => { stack(); before = h.textContent; });
    h.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); h.blur(); }
      if (e.key === 'Escape') { h.textContent = before; fit(); h.blur(); }
    });
    h.addEventListener('input', () => { if (h.textContent.includes('\n')) h.textContent = h.textContent.replace(/\n/g, ' '); fit(); });
    h.addEventListener('blur', () => {
      const v = h.textContent.replace(/\s+/g, ' ').trim();
      h.textContent = v || ORIGINAL;
      write(v);
      fit();
    });
    addEventListener('resize', fit, { passive: true });
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fit);
    fit();
  });

  /* ------------------------------------------------------------------ work archive views
     Globe is retired. Desktop always shows the list; phones can switch between list and grid. */
  ready(() => {
    const wb = document.getElementById('work-browser');
    if (!wb) return;
    const keep = () => {
      const v = wb.dataset.activeView;
      const desktop = matchMedia('(min-width: 801px)').matches;
      if (v === 'globe' || (desktop && v === 'grid')) wb.querySelector('[data-work-view-tab="list"]')?.click();
    };
    new MutationObserver(keep).observe(wb, { attributes: true, attributeFilter: ['data-active-view', 'open'] });
    addEventListener('resize', keep, { passive: true });
    keep();
  });

  /* ------------------------------------------------------------------ 0. growth rows rise in */
  ready(() => {
    const rows = [...document.querySelectorAll('#growth .mc-big-stat')];
    if (!rows.length) return;
    if (!('IntersectionObserver' in window)) { rows.forEach((r) => r.classList.add('is-seen')); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-seen'); io.unobserve(e.target); }
    }), { threshold: 0.2 });
    rows.forEach((r) => io.observe(r));
  });

  /* ------------------------------------------------------------------ 1. list hover */
  ready(() => {
    const rows = [...document.querySelectorAll('#work-browser .work-list-row')];
    if (!rows.length) return;
    const light = (row) => rows.forEach((r) => r.classList.toggle('is-current', r === row));
    rows.forEach((row) => {
      row.addEventListener('pointerenter', () => light(row));
      row.addEventListener('focus', () => light(row));
    });
    // Start lit on whichever client's bento is showing.
    const sync = () => {
      const active = document.querySelector('#work-browser [data-work-preview-image].is-active');
      const key = active && active.dataset.workPreviewImage;
      const row = rows.find((r) => r.dataset.workPreview === key && !r.hidden) || rows.find((r) => !r.hidden);
      if (row) light(row);
    };
    document.addEventListener('click', (e) => { if (e.target.closest('[data-work-browser-open]')) setTimeout(sync, 60); });
    document.getElementById('mc-work-category')?.addEventListener('change', () => setTimeout(sync, 60));
    sync();
  });

  /* ------------------------------------------------------------------ 2. bento charts */
  // One chart type per client, in archive order.
  const CHART = {
    first: 'columns', micro: 'dots', golding: 'ring', client4: 'bubbles', client5: 'waffle',
    client6: 'line', client7: 'arc', client8: 'petals', client9: 'compare', client10: 'capsules',
    client11: 'steps', client12: 'lollipop', client13: 'hbars',
  };
  const smoothPath = (pts) => {
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], mx = (x0 + x1) / 2;
      d += ` C${mx},${y0} ${mx},${y1} ${x1},${y1}`;
    }
    return d;
  };
  const arcPath = (cx, cy, r, a0, a1) => {
    const p = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${x0},${y0} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1},${y1}`;
  };
  const DRAW = {
    columns(svg, W, H, v) { // thick filled bars, the latest one solid
      const n = 9, data = v.slice(-n), gap = W * 0.025, bw = (W - gap * (n - 1)) / n;
      data.forEach((h, i) => el('rect', { x: i * (bw + gap), y: H - h * H, width: bw, height: h * H, rx: Math.min(4, bw / 4), class: 'mk grow' + (i === n - 1 ? ' hot' : ''), style: `--i:${i}` }, svg));
    },
    dots(svg, W, H, v) { // dot-matrix histogram
      const cols = Math.min(v.length, Math.max(10, Math.floor(W / 14))), rows = Math.max(5, Math.floor(H / (W / cols)));
      const cw = W / cols, ch = H / rows, r = Math.min(cw, ch) * 0.38;
      for (let c = 0; c < cols; c++) {
        const h = v[Math.floor(c / cols * v.length)], lit = Math.max(1, Math.round(h * rows));
        for (let k = 0; k < rows; k++) el('circle', { cx: c * cw + cw / 2, cy: H - k * ch - ch / 2, r, class: 'mk pop' + (k < lit ? (c === cols - 1 ? ' hot' : ' on') : ' off'), style: `--i:${c + k}` }, svg);
      }
    },
    ring(svg, W, H, v, pct) { // gauge ring with tick marks
      const r = Math.min(W, H) / 2 - 4, cx = W / 2, cy = H / 2, f = Math.min(1, pct / 100);
      for (let i = 0; i < 60; i++) {
        const a = -Math.PI / 2 + i / 60 * Math.PI * 2, r0 = r * 0.82, r1 = r * (i % 5 ? 0.88 : 0.92);
        el('line', { x1: cx + r0 * Math.cos(a), y1: cy + r0 * Math.sin(a), x2: cx + r1 * Math.cos(a), y2: cy + r1 * Math.sin(a), class: 'mk tick' + (i / 60 < f ? ' on' : '') }, svg);
      }
      el('circle', { cx, cy, r: r * 0.98, class: 'track' }, svg);
      el('path', { d: arcPath(cx, cy, r * 0.98, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2 - 0.001), class: 'mk stroke draw hot', pathLength: 1 }, svg);
      el('circle', { cx, cy, r: r * 0.56, class: 'mk fillsoft' }, svg);
    },
    bubbles(svg, W, H, v) { // growing bubbles sitting on the baseline, side by side, never overlapping or clipped
      const n = 5, k = [0.32, 0.46, 0.62, 0.8, 1].map((m, i) => m * (0.6 + v[Math.floor(i / n * v.length)] * 0.4));
      const gap = W * 0.03, sumD = k.reduce((t, x) => t + 2 * x, 0);
      const unit = Math.min((W - gap * (n - 1)) / sumD, (H * 0.98) / (2 * k[n - 1])); // fit width and height
      const used = sumD * unit + gap * (n - 1);
      let x = W - used; // right-aligned so the biggest result lands in the corner
      k.forEach((m, i) => {
        const r = Math.max(3, m * unit), cx = x + r;
        el('line', { x1: cx, y1: 0, x2: cx, y2: H, class: 'hair' }, svg);
        el('circle', { cx, cy: H - r, r, class: 'mk pop' + (i === n - 1 ? ' hot' : ' on'), style: `--i:${i * 3}` }, svg);
        x += 2 * r + gap;
      });
    },
    waffle(svg, W, H, v, pct) { // 10 x 10, one dot per percent
      const n = 10, s = Math.min(W, H) / n, ox = W - s * n, r = s * 0.4, lit = Math.round(Math.min(100, pct));
      for (let i = 0; i < 100; i++) {
        const c = i % n, rr = Math.floor(i / n);
        el('circle', { cx: ox + c * s + s / 2, cy: H - rr * s - s / 2, r, class: 'mk pop' + (i < lit ? ' hot' : ' off'), style: `--i:${rr + c}` }, svg);
      }
    },
    line(svg, W, H, v) { // smooth line with soft area and end point
      const pts = v.map((h, i) => [i / (v.length - 1) * (W - 8) + 4, H - 4 - h * (H - 12)]);
      const d = smoothPath(pts);
      for (let g = 1; g < 4; g++) el('line', { x1: 0, x2: W, y1: H * g / 4, y2: H * g / 4, class: 'hair' }, svg);
      el('path', { d: `${d} L${pts.at(-1)[0]},${H} L${pts[0][0]},${H} Z`, class: 'mk area' }, svg);
      el('path', { d, class: 'mk stroke draw hot', pathLength: 1 }, svg);
      const [x, y] = pts.at(-1);
      el('circle', { cx: x, cy: y, r: 9, class: 'mk halo' }, svg);
      el('circle', { cx: x, cy: y, r: 4, class: 'mk hot fill' }, svg);
    },
    arc(svg, W, H, v, pct) { // segmented half gauge
      const r = Math.min(W / 2, H) - 4, cx = W / 2, cy = H - 2, f = Math.min(1, pct / 100), n = 24;
      for (let i = 0; i < n; i++) {
        const a0 = Math.PI + i / n * Math.PI + 0.03, a1 = Math.PI + (i + 1) / n * Math.PI - 0.03;
        el('path', { d: arcPath(cx, cy, r * 0.86, a0, a1), class: 'mk seg' + (i / n < f ? ' hot' : ' off'), style: `--i:${i};stroke-width:${r * 0.22}` }, svg);
      }
    },
    petals(svg, W, H, v) { // radial wedges with rounded tips, length from the data
      const cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 2, n = 8, r0 = R * 0.16;
      const data = Array.from({ length: n }, (_, i) => v[Math.floor(i / n * v.length)]);
      const mx = Math.max(...data);
      data.forEach((h, i) => {
        const a0 = -Math.PI / 2 + i / n * Math.PI * 2 + 0.05, a1 = a0 + Math.PI * 2 / n - 0.1, r = r0 + (R - r0) * (h / mx);
        el('path', { d: `M${cx + r0 * Math.cos(a0)},${cy + r0 * Math.sin(a0)} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} A${R},${R} 0 0 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} L${cx + r0 * Math.cos(a1)},${cy + r0 * Math.sin(a1)} Z`, class: 'petal-bg' }, svg);
        el('path', { d: `M${cx + r0 * Math.cos(a0)},${cy + r0 * Math.sin(a0)} L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)} A${r},${r} 0 0 1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} L${cx + r0 * Math.cos(a1)},${cy + r0 * Math.sin(a1)} Z`, class: 'mk petal' + (h === mx ? ' hot' : ' on'), style: `--i:${i}` }, svg);
      });
    },
    compare(svg, W, H, v, pct) { // before vs after, solid and hatched
      const after = 1, before = 1 / (1 + pct / 100), bw = W * 0.44;
      const pat = el('pattern', { id: 'mc-hatch-' + Math.random().toString(36).slice(2), width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, el('defs', {}, svg));
      el('rect', { width: 2, height: 6, class: 'hatch' }, pat);
      el('rect', { x: 0, y: H - before * H, width: bw, height: before * H, class: 'mk grow on solid', style: '--i:0' }, svg);
      el('rect', { x: W - bw, y: H - after * H, width: bw, height: after * H, fill: `url(#${pat.id})`, class: 'mk grow hatchbox', style: '--i:3' }, svg);
      el('line', { x1: 0, x2: W, y1: H - before * H, y2: H - before * H, class: 'hair dash' }, svg);
    },
    capsules(svg, W, H, v) { // rounded pill columns, tallest one lit
      const n = 8, data = v.filter((_, i) => i % 2).slice(-n), gap = W * 0.03, bw = (W - gap * (n - 1)) / n, mx = Math.max(...data);
      data.forEach((h, i) => {
        const ht = Math.max(bw, h / mx * H);
        el('rect', { x: i * (bw + gap), y: 0, width: bw, height: H, rx: bw / 2, class: 'pill-bg' }, svg);
        el('rect', { x: i * (bw + gap), y: H - ht, width: bw, height: ht, rx: bw / 2, class: 'mk grow' + (h === mx ? ' hot' : ' on'), style: `--i:${i}` }, svg);
      });
    },
    steps(svg, W, H, v) { // stepped area
      const n = 9, data = v.filter((_, i) => i % 2 === 0).slice(0, n), sw = W / data.length;
      let d = `M0,${H}`;
      data.forEach((h, i) => { const y = H - h * H; d += ` L${i * sw},${y} L${(i + 1) * sw},${y}`; });
      d += ` L${W},${H} Z`;
      el('path', { d, class: 'mk area strong' }, svg);
      data.forEach((h, i) => el('line', { x1: i * sw, x2: (i + 1) * sw, y1: H - h * H, y2: H - h * H, class: 'mk stroke-thin' + (i === data.length - 1 ? ' hot' : '') }, svg));
    },
    lollipop(svg, W, H, v) { // stems with heads
      const n = 12, data = v.slice(-n), step = W / n;
      data.forEach((h, i) => {
        const x = step * i + step / 2, y = H - h * (H - 8);
        el('line', { x1: x, x2: x, y1: H, y2: y, class: 'mk stem grow', style: `--i:${i}` }, svg);
        el('circle', { cx: x, cy: y, r: Math.min(5, step * 0.3), class: 'mk pop' + (i === n - 1 ? ' hot' : ' on'), style: `--i:${i + 4}` }, svg);
      });
    },
    hbars(svg, W, H, v) { // ranked horizontal bars
      const n = 6, data = Array.from({ length: n }, (_, i) => v[v.length - 1 - i * 3]), gap = H * 0.06, bh = (H - gap * (n - 1)) / n;
      data.forEach((h, i) => {
        el('rect', { x: 0, y: i * (bh + gap), width: W, height: bh, rx: bh / 2, class: 'pill-bg' }, svg);
        el('rect', { x: 0, y: i * (bh + gap), width: Math.max(bh, h * W), height: bh, rx: bh / 2, class: 'mk growx' + (i === 0 ? ' hot' : ' on'), style: `--i:${i}` }, svg);
      });
    },
  };
  // Charts where the drawing has to stay round instead of stretching to the box.
  ready(() => {
    document.querySelectorAll('#work-browser .mc-stat-tile, #work-browser .mc-sm-tile[data-chart]').forEach((tile) => {
      const holder = tile.querySelector('.mc-stat-bars');
      const preview = tile.closest('[data-work-preview-image]');
      if (!holder || !preview) return;
      const type = tile.dataset.chart || CHART[preview.dataset.workPreviewImage] || 'columns';
      const values = [...holder.querySelectorAll('i')].map((i) => parseFloat(i.style.getPropertyValue('--h')) || 0);
      const pct = parseFloat((tile.querySelector('strong')?.textContent || '').replace(/[^\d.]/g, '')) || 0;
      holder.textContent = '';
      holder.classList.add('mc-chart', 'mc-chart--' + type);
      const svg = el('svg', { 'aria-hidden': 'true' }, holder);
      let lastKey = '';
      const draw = () => {
        const r = holder.getBoundingClientRect();
        const W = Math.round(r.width), H = Math.round(r.height);
        if (W < 20 || H < 20) return;
        const key = W + 'x' + H;
        if (key === lastKey) return;
        lastKey = key;
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        svg.setAttribute('width', W); svg.setAttribute('height', H);
        svg.textContent = '';
        DRAW[type](svg, W, H, values, pct);
      };
      new ResizeObserver(draw).observe(holder);
      new MutationObserver(() => {
        if (!preview.classList.contains('is-active')) return;
        draw();
        // replay the build-in each time the client is shown
        holder.classList.remove('is-playing'); void holder.offsetWidth; holder.classList.add('is-playing');
      }).observe(preview, { attributes: true, attributeFilter: ['class'] });
      if (preview.classList.contains('is-active')) holder.classList.add('is-playing');
    });
  });

  /* ------------------------------------------------------------------ 3. hole shading (black + sky mode) */
  ready(() => {
    const svg = el('svg', { class: 'mc-hole-shade', 'aria-hidden': 'true' });
    const defs = el('defs', {}, svg);
    const g = el('radialGradient', { id: 'mc-hole-in', cx: '.5', cy: '.5', r: '.5' }, defs);
    el('stop', { offset: '.62', 'stop-color': '#000', 'stop-opacity': '0' }, g);
    el('stop', { offset: '.9', 'stop-color': '#000', 'stop-opacity': '.22' }, g);
    el('stop', { offset: '1', 'stop-color': '#000', 'stop-opacity': '.55' }, g);
    // Horizontal motion blur for the sky seen through the holes (painterly, like a long exposure).
    const f = el('filter', { id: 'mc-motion-sky', x: '-10%', y: '-10%', width: '120%', height: '120%' }, defs);
    el('feGaussianBlur', { stdDeviation: '34 5' }, f);
    const layer = el('g', {}, svg);
    document.body.appendChild(svg);
    const pool = [];
    window.MCHoleShade = (groups) => {
      let n = 0;
      const vh = innerHeight;
      for (const grp of groups) {
        const r = grp.el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        for (const s of grp.spots) {
          if (s.cur < 6) continue;
          const x = r.left + s.x, y = r.top + s.y;
          if (y + s.cur < 0 || y - s.cur > vh) continue;
          let c = pool[n];
          if (!c) { c = el('circle', { fill: 'url(#mc-hole-in)' }, layer); pool.push(c); }
          c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('r', s.cur.toFixed(1));
          c.style.display = '';
          n++;
        }
      }
      for (let i = n; i < pool.length; i++) pool[i].style.display = 'none';
    };
  });

  /* ------------------------------------------------------------------ 4. Venn labels stay on their own sides */
  ready(() => {
    const st = document.querySelector('#clarity .clarity-fluid-stage');
    const F = st && st.querySelector('.clarity-orbit-find'), D = st && st.querySelector('.clarity-orbit-do');
    if (!F || !D) return;
    const wrap = document.createElement('div');
    wrap.className = 'mc-venn-labels'; wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = `<div class="mc-venn-label is-find">${F.querySelector('.clarity-orbit-copy').innerHTML}</div><div class="mc-venn-label is-do">${D.querySelector('.clarity-orbit-copy').innerHTML}</div>`;
    st.appendChild(wrap);
    // Each label rides with its circle: centred a little outward from the circle's centre so the
    // two words stay on their own sides even when the circles overlap.
    const ca = st.querySelector('.mc-venn-fill-a'), cb = st.querySelector('.mc-venn-fill-b');
    const [lf, ld] = wrap.children;
    // keep the original three-line stack: FINDING / WHAT / MATTERS
    wrap.querySelectorAll('strong').forEach((t) => {
      const w = t.innerHTML.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').trim().toLowerCase();
      t.textContent = w.charAt(0).toUpperCase() + w.slice(1);
    });
    // two glass discs built from the site's own material (frosted glass over the sky)
    const discA = document.createElement('div'), discB = document.createElement('div');
    discA.className = 'mc-glass-disc is-a'; discB.className = 'mc-glass-disc is-b';
    discA.setAttribute('aria-hidden', 'true'); discB.setAttribute('aria-hidden', 'true');
    // ripples spread out across both circles from where they meet
    [discA, discB].forEach((d) => { d.innerHTML = '<span class="mc-ripple"><i></i><i></i><i></i><i></i></span>'; });
    st.insertBefore(discB, st.firstChild); st.insertBefore(discA, st.firstChild);
    // the overlap is its own shape: brighter glass with both edges lit, so a third form appears in the middle
    const lensG = document.createElement('div');
    lensG.className = 'mc-glass-lens'; lensG.setAttribute('aria-hidden', 'true');
    const lensSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    lensSvg.setAttribute('class', 'mc-glass-lens-edge'); lensSvg.setAttribute('aria-hidden', 'true');
    const lensPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    lensSvg.appendChild(lensPath);
    discB.after(lensG); lensG.after(lensSvg);
    let raf = 0, live = false;
    const tick = () => {
      raf = 0;
      const ax = +ca.getAttribute('cx'), ay = +ca.getAttribute('cy'), ar = +ca.getAttribute('r');
      const bx = +cb.getAttribute('cx'), by = +cb.getAttribute('cy'), br = +cb.getAttribute('r');
      if (ar > 0) {
        const place = (el, x, y, r) => { el.style.width = el.style.height = (2 * r).toFixed(1) + 'px'; el.style.transform = `translate(${(x - r).toFixed(1)}px, ${(y - r).toFixed(1)}px)`; };
        place(discA, ax, ay, ar); place(discB, bx, by, br);
        const dd = Math.hypot(bx - ax, by - ay);
        if (dd < ar + br && dd > 0) {
          const mx = (ax + bx) / 2, my = (ay + by) / 2, h = Math.sqrt(Math.max(0, ar * ar - (dd / 2) * (dd / 2)));
          const ux = (bx - ax) / dd, uy = (by - ay) / dd;
          const tx = mx - uy * h, ty = my + ux * h, qx = mx + uy * h, qy = my - ux * h;
          const d = `M${tx.toFixed(1)} ${ty.toFixed(1)} A${ar.toFixed(1)} ${ar.toFixed(1)} 0 0 1 ${qx.toFixed(1)} ${qy.toFixed(1)} A${br.toFixed(1)} ${br.toFixed(1)} 0 0 1 ${tx.toFixed(1)} ${ty.toFixed(1)}Z`;
          lensG.style.clipPath = lensG.style.webkitClipPath = `path("${d}")`;
          lensPath.setAttribute('d', d);
          const k = Math.min(1, Math.max(0, (ar + br - dd) / (ar * 0.6)));
          lensG.style.opacity = lensSvg.style.opacity = k.toFixed(3);
          [[discA, ax, ay, ar], [discB, bx, by, br]].forEach(([el, x, y, r]) => { el.style.setProperty('--rx', (mx - (x - r)).toFixed(1) + 'px'); el.style.setProperty('--ry', (my - (y - r)).toFixed(1) + 'px'); el.style.setProperty('--rr', (r * 2.6).toFixed(0) + 'px'); el.style.setProperty('--rk', k.toFixed(3)); });
        } else { lensG.style.opacity = lensSvg.style.opacity = '0'; discA.style.setProperty('--rk', '0'); discB.style.setProperty('--rk', '0'); }
        const W = st.clientWidth, m = Math.max(24, W * 0.1), wf = lf.offsetWidth / 2, wd = ld.offsetWidth / 2;
        const xf = Math.min(Math.max(ax - ar * 0.36, m + wf), W / 2 - wf - 110);
        const xd = Math.max(Math.min(bx + br * 0.36, W - m - wd), W / 2 + wd + 110);
        lf.style.transform = `translate(${xf.toFixed(1)}px, ${ay.toFixed(1)}px) translate(-50%, -50%)`;
        ld.style.transform = `translate(${xd.toFixed(1)}px, ${by.toFixed(1)}px) translate(-50%, -50%)`;
        // fade the words out as the circles close in: full at 1.4 radii apart, gone by 0.7
        const dist = Math.hypot(bx - ax, by - ay), k = Math.min(1, Math.max(0, (dist / ar - 0.7) / 0.7));
        wrap.style.opacity = (k * k * (3 - 2 * k)).toFixed(3);
        wrap.classList.add('is-ready');
      }
      if (live) raf = requestAnimationFrame(tick);
    };
    new IntersectionObserver((es) => {
      live = es[0].isIntersecting;
      if (live && !raf) raf = requestAnimationFrame(tick);
    }).observe(st);
  });

  /* ------------------------------------------------------------------ Reveal clarity opens How we work
     The button in the middle of the Venn now opens the How we work page instead of the sky takeover. */
  ready(() => {
    const btn = document.querySelector('#clarity [data-clarity-reveal]');
    const how = document.getElementById('mc-panel-how-we-work');
    if (!btn || !how) return;
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.addEventListener('click', (e) => {
      e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
      const opener = document.querySelector('[data-mc-panel="how-we-work"]');
      if (opener) opener.click();
      else if (how.showModal && !how.open) how.showModal();
    }, true);
  });

  /* ------------------------------------------------------------------ 5. popups */
  // Proof points are real results from the case studies on this site. Each service is paired with a
  // result from the work so the wheel always has a number beside it; swap pairings here as needed.
  const PROOF = {
    brand: [
      ['164%', 'Increase in grower inquiries', 'Mosaic Biosciences'],
      ['40%', 'Sales growth over two years', 'First Editions®'],
      ['45%', 'Growth in cross-brand sales under one master brand', 'Motivity'],
      ['72%', 'More innovation briefs from food brands in year one', 'Golding'],
      ['238%', 'Lift in brand consideration', 'Family Dollar'],
      ['52%', 'Increase in social engagement', 'Endless Summer'],
      ['61%', 'More admissions inquiries in six months', 'Rosecrance'],
      ['27%', 'Increase in first-year applications', 'Saint Mary’s University'],
      ['56%', 'More taproom visits in one season', 'Utepils'],
    ],
    media: [
      ['164%', 'Increase in grower inquiries', 'Mosaic Biosciences'],
      ['79%', 'Drop in cost per lead', 'Confidential healthcare client'],
      ['198%', 'Increase in clicks on social and digital', 'Zebco'],
      ['133%', 'Increase in qualified leads', 'Zinpro'],
      ['480%', 'Lift in conversion rate', 'Mosaic MicroEssentials®'],
      ['41%', 'Increase in requests for quote', 'PAR Systems'],
      ['61%', 'More admissions inquiries in six months', 'Rosecrance'],
      ['300%', 'Increase in website conversions YoY', 'Bethel University'],
      ['133%', 'Increase in qualified leads', 'Zinpro'],
      ['198%', 'Increase in clicks on social and digital', 'Zebco'],
    ],
    tech: [
      ['300%', 'Increase in website conversions YoY', 'Bethel University'],
      ['480%', 'Lift in conversion rate', 'Mosaic MicroEssentials®'],
      ['79%', 'Drop in cost per lead', 'Confidential healthcare client'],
      ['184%', 'Lift in online sales', 'BOKSER Home'],
      ['300%', 'Increase in website conversions YoY', 'Bethel University'],
      ['184%', 'Lift in online sales', 'BOKSER Home'],
      ['133%', 'Increase in qualified leads', 'Zinpro'],
      ['41%', 'Increase in requests for quote', 'PAR Systems'],
      ['27%', 'Increase in first-year applications', 'Saint Mary’s University'],
      ['300%', 'Increase in website conversions YoY', 'Bethel University'],
    ],
  };

  // A cylinder of words: the centred item is lit, the rest tilt away and blur.
  // items: [{label, big, title, body, foot}]
  const wheel = (items, opts = {}) => {
    const box = document.createElement('div');
    box.className = 'mc-wheel' + (opts.className ? ' ' + opts.className : '');
    box.innerHTML = `<div class="mc-wheel-drum" tabindex="0" role="listbox" aria-label="${opts.label || 'List'}"><div class="mc-wheel-track"></div><span class="mc-wheel-pointer" aria-hidden="true">→</span></div>
      <div class="mc-wheel-detail" aria-live="polite"><span class="mc-wheel-count"></span><strong class="mc-wheel-big"></strong><span class="mc-wheel-title"></span><p class="mc-wheel-body"></p><span class="mc-wheel-foot"></span><div class="mc-wheel-meter" aria-hidden="true"><i></i></div></div>`;
    const drum = box.querySelector('.mc-wheel-drum'), track = box.querySelector('.mc-wheel-track');
    const rows = items.map((it, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mc-wheel-item'; b.setAttribute('role', 'option'); b.textContent = it.label;
      b.addEventListener('click', () => { stop(); go(i); });
      track.appendChild(b);
      return b;
    });
    const d = (s) => box.querySelector(s);
    const count = d('.mc-wheel-count');
    const formatNumber = (n) => String(n).padStart(2, '0');
    let pos = 0, target = 0, raf = 0, timer = 0, acc = 0;
    const render = () => {
      const step = 360 / Math.max(14, items.length * 1.6);
      const R = drum.clientHeight * 0.42;
      rows.forEach((b, i) => {
        const delta = i - pos, ang = delta * step, abs = Math.abs(ang);
        const vis = abs < 88;
        b.style.transform = `translateY(-50%) translateZ(${-R}px) rotateX(${-ang}deg) translateZ(${R}px)`;
        b.style.opacity = vis ? String(Math.max(0, 1 - abs / 80) ** 1.2) : '0';
        b.style.filter = `blur(${Math.min(6, abs / 12).toFixed(2)}px)`;
        b.style.visibility = vis ? 'visible' : 'hidden';
        b.classList.toggle('is-on', Math.round(pos) === i);
        b.setAttribute('aria-selected', String(Math.round(pos) === i));
      });
      drum.style.setProperty('--r', R + 'px');
    };
    const show = (i) => {
      const it = items[i];
      count.textContent = `${formatNumber(i + 1)} / ${formatNumber(items.length)}`;
      d('.mc-wheel-big').textContent = it.big || '';
      d('.mc-wheel-title').textContent = it.title || '';
      d('.mc-wheel-body').textContent = it.body || '';
      d('.mc-wheel-foot').textContent = it.foot || '';
      const detail = d('.mc-wheel-detail');
      detail.classList.remove('is-in'); void detail.offsetWidth; detail.classList.add('is-in');
      const n = parseFloat(it.big) || 0;
      detail.style.setProperty('--m', String(Math.min(1, n / 500 + 0.08)));
      box.classList.toggle('has-big', !!it.big);
    };
    let shown = -1;
    const anim = () => {
      raf = 0;
      pos += (target - pos) * (reduce ? 1 : 0.16);
      if (Math.abs(target - pos) < 0.002) pos = target;
      render();
      const r = Math.round(pos);
      if (r !== shown) { shown = r; show(r); }
      if (pos !== target) raf = requestAnimationFrame(anim);
    };
    const go = (i) => { target = (i + items.length) % items.length; if (!raf) raf = requestAnimationFrame(anim); };
    const stop = () => { clearInterval(timer); timer = 0; };
    const play = () => { stop(); if (!reduce) timer = setInterval(() => go(Math.round(target) + 1), opts.interval || 2600); };
    // Scroll on the drum turns it; at either end the page scrolls on as normal.
    drum.addEventListener('wheel', (e) => {
      const dir = Math.sign(e.deltaY);
      const t = Math.round(target);
      if ((dir > 0 && t >= items.length - 1) || (dir < 0 && t <= 0)) return;
      e.preventDefault(); stop();
      acc += e.deltaY;
      if (Math.abs(acc) > 40) { go(t + Math.sign(acc)); acc = 0; }
    }, { passive: false });
    drum.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); stop(); go(Math.round(target) + 1); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(Math.round(target) - 1); }
    });
    let touchY = null;
    drum.addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; stop(); }, { passive: true });
    drum.addEventListener('touchmove', (e) => {
      if (touchY == null) return;
      const dy = touchY - e.touches[0].clientY;
      if (Math.abs(dy) > 34) { go(Math.round(target) + Math.sign(dy)); touchY = e.touches[0].clientY; }
    }, { passive: true });
    box.addEventListener('pointerenter', stop);
    box.addEventListener('pointerleave', () => { if (box.closest('dialog[open]')) play(); });
    new ResizeObserver(render).observe(drum);
    box._start = () => { render(); if (shown < 0) { shown = 0; show(0); } play(); };
    box._stop = stop;
    return box;
  };

  // Rising curve with the three modes on it (How we work).
  const curve = (modes) => {
    const wrap = document.createElement('div');
    wrap.className = 'mc-curve';
    const W = 1200, H = 650;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' }, wrap);
    for (let i = 1; i < 6; i++) el('line', { x1: (W / 6) * i, x2: (W / 6) * i, y1: 0, y2: H, class: 'hair' }, svg);
    const d = 'M45 606 C185 590 238 488 327 385 C435 260 478 126 649 96 C802 69 863 184 916 308 C988 474 1052 565 1155 586';
    el('path', { d: d + ' L1155 650 L45 650 Z', class: 'area' }, svg);
    const guide = el('path', { d, class: 'mc-curve-guide' }, svg);
    const progress = el('path', { d, class: 'mc-curve-progress', pathLength: 1 }, svg);
    const dot = document.createElement('span');
    dot.className = 'mc-curve-traveler';
    dot.setAttribute('aria-hidden', 'true');
    wrap.append(dot);
    const stops = [.14, .50, .82];
    const detail = document.createElement('p');
    detail.className = 'mc-curve-detail';
    detail.setAttribute('aria-live', 'polite');
    const controls = document.createElement('div');
    controls.className = 'mc-curve-controls';
    const buttons = modes.map(({ t, c }, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = t;
      button.style.setProperty('--stage-color', c);
      button.addEventListener('click', () => select(index));
      controls.append(button);
      return button;
    });
    let position = 0, animation = 0, active = -1, total = 0, dragging = false;
    function draw(value) {
      if (!total) total = guide.getTotalLength();
      position = value;
      const point = guide.getPointAtLength(total * value);
      dot.style.left = (point.x / W * 100) + '%';
      dot.style.top = (point.y / H * 100) + '%';
      progress.style.strokeDashoffset = String(1 - value);
    }
    function select(index, travel = stops[index]) {
      if (index !== active) {
        active = index;
        wrap.style.setProperty('--stage-color', modes[index].c);
        detail.textContent = modes[index].p;
        buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      }
      cancelAnimationFrame(animation);
      if (reduce.matches) return draw(travel);
      const from = position, start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / 450);
        draw(from + (travel - from) * (1 - (1 - t) ** 3));
        if (t < 1) animation = requestAnimationFrame(tick);
      };
      animation = requestAnimationFrame(tick);
    }
    wrap.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || dragging) return;
      const rect = wrap.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      select(x < 1 / 3 ? 0 : x < 2 / 3 ? 1 : 2, x);
    });
    // Scrub along the curve: scroll wheel / trackpad over the chart, drag (mouse or touch), or arrow keys.
    const stageAt = (x) => (x < 1 / 3 ? 0 : x < 2 / 3 ? 1 : 2);
    const scrubTo = (x) => { x = Math.max(0, Math.min(1, x)); cancelAnimationFrame(animation); select(stageAt(x), x); cancelAnimationFrame(animation); draw(x); };
    wrap.addEventListener('wheel', (event) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const next = position + delta / 900;
      if ((next <= 0 && position <= 0) || (next >= 1 && position >= 1)) return; // let the page scroll at the ends
      event.preventDefault();
      scrubTo(next);
    }, { passive: false });
    const fromEvent = (event) => { const rect = wrap.getBoundingClientRect(); return (event.clientX - rect.left) / rect.width; };
    wrap.addEventListener('pointerdown', (event) => { dragging = true; wrap.setPointerCapture?.(event.pointerId); scrubTo(fromEvent(event)); });
    wrap.addEventListener('pointermove', (event) => { if (dragging) scrubTo(fromEvent(event)); });
    const stop = () => { dragging = false; };
    wrap.addEventListener('pointerup', stop); wrap.addEventListener('pointercancel', stop);
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'slider');
    wrap.setAttribute('aria-label', 'Brand momentum curve');
    wrap.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { event.preventDefault(); scrubTo(position + .05); }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { event.preventDefault(); scrubTo(position - .05); }
    });
    dot.style.left = (45 / W * 100) + '%';
    dot.style.top = (606 / H * 100) + '%';
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && active < 0) select(0);
    });
    observer.observe(wrap);
    const chart = document.createElement('div');
    chart.className = 'mc-interactive-curve';
    const hint = document.createElement('span');
    hint.className = 'mc-curve-hint';
    hint.textContent = 'Scroll or drag along the curve';
    chart.append(wrap, controls, detail, hint);
    return chart;
  };

  // Petal chart: one wedge per result, sized by its number.
  const petalChart = (stats) => {
    const wrap = document.createElement('div');
    wrap.className = 'mc-petal-chart';
    const S = 420, c = S / 2, R = 196, r0 = 52, n = stats.length;
    const svg = el('svg', { viewBox: `0 0 ${S} ${S}`, 'aria-hidden': 'true' }, wrap);
    const mx = Math.max(...stats.map((s) => s.n));
    stats.forEach((s, i) => {
      const a0 = -Math.PI / 2 + (i / n) * Math.PI * 2 + 0.035, a1 = a0 + (Math.PI * 2) / n - 0.07;
      const r = r0 + (R - r0) * Math.sqrt(s.n / mx);
      const wedge = (rr) => `M${c + r0 * Math.cos(a0)},${c + r0 * Math.sin(a0)} L${c + rr * Math.cos(a0)},${c + rr * Math.sin(a0)} A${rr},${rr} 0 0 1 ${c + rr * Math.cos(a1)},${c + rr * Math.sin(a1)} L${c + r0 * Math.cos(a1)},${c + r0 * Math.sin(a1)} Z`;
      el('path', { d: wedge(R), class: 'bg' }, svg);
      el('path', { d: wedge(r), class: 'fg', style: `--i:${i}` }, svg);
      const am = (a0 + a1) / 2, lr = Math.max(r0 + 48, r - 44);
      const t = el('text', { x: c + lr * Math.cos(am), y: c + lr * Math.sin(am), class: 'num' }, svg);
      t.textContent = s.big;
      const t2 = el('text', { x: c + lr * Math.cos(am), y: c + lr * Math.sin(am) + 17, class: 'lab' }, svg);
      t2.textContent = s.short;
    });
    return wrap;
  };

  ready(() => {
    const panels = [...document.querySelectorAll('dialog.mc-content-panel[data-mcp]')];
    if (!panels.length) return;
    const text = (n, s) => (n.querySelector(s)?.textContent || '').trim();
    const mobilePanel = matchMedia('(max-width: 800px)');
    const addMobileSections = (panel, body, key, groups) => {
      const header = panel.querySelector('.mc-content-panel-head');
      const shell = panel.querySelector('.mc-content-shell');
      const sections = groups.map(([label, selector]) => ({
        label, items: [...body.querySelectorAll(selector)],
      })).filter(({ items }) => items.length);
      if (sections.length < 2) return;

      const nav = document.createElement('nav');
      nav.className = 'mc-mobile-section-nav';
      nav.setAttribute('aria-label', 'In this panel');
      const select = (index) => {
        for (const [position, { button, items }] of sections.entries()) {
          const active = position === index;
          button.setAttribute('aria-pressed', String(active));
          items.forEach((item) => item.classList.toggle('is-current', active));
        }
      };
      for (const [index, section] of sections.entries()) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = section.label;
        const ids = section.items.map((item, position) => {
          item.id ||= `mc-${key}-section-${index + 1}-${position + 1}`;
          item.setAttribute('data-mc-mobile-section', '');
          return item.id;
        });
        button.setAttribute('aria-controls', ids.join(' '));
        button.addEventListener('click', () => {
          select(index);
          shell.scrollTop = 0;
        });
        section.button = button;
        nav.append(button);
      }
      body.addEventListener('click', (event) => {
        const link = event.target.closest('a[href^="#"]');
        const target = link && document.getElementById(link.hash.slice(1));
        if (!target || !mobilePanel.matches) return;
        const section = sections.find(({ items }) => items.some((item) => item.contains(target)));
        if (!section || section.button.getAttribute('aria-pressed') === 'true') return;
        event.preventDefault();
        section.button.click();
        section.button.focus({ preventScroll: true });
      });
      panel.addEventListener('close', () => select(0));
      select(0);
      header.append(nav);
      return nav;
    };

    const panelSections = {
      about: [
        ['Overview', '.mcp-hero'], ['People', '.mc-about-team'],
        ['Approach', '.mc-about-details, .mcp-cta'],
      ],
      'how-we-work': [
        ['Overview', '.mcp-hero'], ['Momentum', '.mcp-hero + .mcp-block'],
        ['Results', '.mcp-block.is-light, .mcp-cta'],
      ],
      careers: [
        ['Overview', '.mcp-top'], ['Values', '.mcp-block.is-light'], ['Openings', '#mcp-openings'],
      ],
    };
    for (const [key, groups] of Object.entries(panelSections)) {
      const panel = document.getElementById(`mc-panel-${key}`);
      const body = panel?.querySelector('.mcp-body');
      if (body) addMobileSections(panel, body, key, groups);
    }

    panels.forEach((p) => {
      const body = p.querySelector('.mcp-body');
      if (body && !body.querySelector('.mc-pop-grid')) {
        const grid = document.createElement('div');
        grid.className = 'mc-pop-grid'; grid.setAttribute('aria-hidden', 'true');
        grid.innerHTML = '<i></i>'.repeat(12);
        body.prepend(grid);
      }
    });

    // Capabilities: each tab's service list becomes a wheel with a proof stat.
    const caps = document.getElementById('mc-panel-capabilities');
    // Lists stay plain, readable lists now (no wheel).
    if (false) caps?.querySelectorAll('.mcp-tabpanel').forEach((tp) => {
      const key = tp.dataset.tab;
      const list = tp.querySelector('.mcp-list');
      if (!list || !PROOF[key]) return;
      const items = [...list.querySelectorAll('li')].map((li, i) => {
        const pr = PROOF[key][i % PROOF[key].length];
        return { label: li.textContent.trim(), big: pr[0], title: pr[1], foot: 'From the work: ' + pr[2] };
      });
      const card = list.closest('.mcp-card');
      const w = wheel(items, { label: text(card, '.mcp-eyebrow') || 'Services', className: 'is-services' });
      const head = document.createElement('span');
      head.className = 'mcp-eyebrow mc-wheel-eyebrow';
      head.textContent = `${text(card, '.mcp-eyebrow')} · ${items.length}`;
      card.replaceWith(w);
      w.prepend(head);
    });

    // Use one window for all three deep dives. Only swap the content inside it.
    const shared = document.getElementById('mc-panel-cap-demand');
    const shell = shared?.querySelector('.mc-content-shell');
    const disciplines = [
      ['cap-demand', 'Media & Demand'], ['cap-brand', 'Brand'], ['cap-tech', 'Technology'],
    ].map(([key, label]) => ({ key, label, body: document.querySelector(`#mc-panel-${key} .mcp-body`) }));
    if (shell && disciplines.every(({ body }) => body)) {
      const nav = document.createElement('nav');
      nav.className = 'mc-discipline-nav';
      nav.setAttribute('aria-label', 'Explore capabilities');
      shell.querySelector('.mc-content-panel-head').prepend(nav);
      for (const discipline of disciplines) {
        // Clean reading order: hero -> results -> how we work -> CTA.
        // The long approach essay is folded away (kept in the HTML for SEO / later use).
        const body = discipline.body;
        const hero = body.querySelector('.mcp-hero');
        const approach = body.querySelector('.mcp-hero + .mcp-block');
        if (approach) approach.classList.add('mc-discipline-approach');
        const clients = body.querySelector('.mc-media-clients');
        const results = document.createElement('section');
        results.className = 'mc-discipline-proof';
        // Client results: every client tied to this discipline, with its headline number.
        {
          const C = {
            fe: ['First Editions®', 'first-editions'], mb: ['Mosaic Biosciences', 'mosaic-biosciences'], go: ['Golding', 'golding'],
            fd: ['Family Dollar', 'family-dollar', 'assets/work/family-dollar/fd-logo.svg'], es: ['Endless Summer', 'endless-summer'],
            mo: ['Motivity', 'motivity'], ro: ['Rosecrance', 'rosecrance', 'assets/brand/clients/rosecrance.svg'],
            ze: ['Zebco', 'zebco', 'assets/brand/clients/zebco.svg'], sm: ['Saint Mary’s University', 'saint-marys'],
            bh: ['BOKSER Home', 'bokser-home'], zi: ['Zinpro', 'zinpro', 'assets/brand/clients/zinpro.svg'],
            ut: ['Utepils', 'utepils'], ps: ['PAR Systems', 'par-systems'],
            me: ['MicroEssentials®', 'microessentials', 'assets/brand/clients/microessentials.svg'],
            bf: ['Best & Flanagan', 'best-flanagan'], md: ['Medtronic', 'medtronic'],
          };
          const STAT = {
            me: [480, 'Lift in conversion rate'], fd: [238, 'Lift in brand consideration'],
            ze: [198, 'Increase in clicks on social and digital'], bh: [184, 'Lift in online sales'],
            mb: [164, 'Increase in grower inquiries'], zi: [133, 'Increase in qualified leads'],
            go: [72, 'More innovation briefs from food brands in year one'], ro: [61, 'More admissions inquiries in six months'],
            ut: [56, 'More taproom visits in one season'], es: [52, 'Increase in social engagement'],
            mo: [45, 'Growth in cross-brand sales under one master brand'], ps: [41, 'Increase in requests for quote'],
            fe: [40, 'Sales growth over two years'], sm: [27, 'Increase in first-year applications'],
          };
          // Each client lives in one discipline only, and every client in it gets a card.
          const BY = {
            'cap-brand': ['fd', 'go', 'ro', 'ut', 'es', 'mo', 'fe'],
            'cap-demand': ['me', 'ze', 'mb', 'zi', 'ps'],
            'cap-tech': ['bh', 'sm', 'bf', 'md'],
          };
          const keys = (BY[discipline.key] || []).slice().sort((x, y) => (STAT[y]?.[0] || 0) - (STAT[x]?.[0] || 0));
          const withStat = keys;
          const rest = [];
          const cols = keys.length;
          results.style.setProperty('--dd-cols', cols);
          results.classList.add('mc-dd-results');
          const mark = (name, logo) => logo ? `<img class="mc-dd-logo" src="${logo}" alt="${name}" loading="lazy">` : `<span class="mc-dd-wordmark">${name}</span>`;
          results.innerHTML = '<h3 class="mc-dd-label">Client results</h3><ul class="mc-dd-cards">' + withStat.map((k) => {
            const [name, slug, logo] = C[k];
            if (!STAT[k]) return `<li><a href="cases/${slug}.html" aria-label="${name}: view the work"><span class="mc-dd-mark">${mark(name, logo)}</span><strong class="mc-dd-case">Case study</strong><span class="mc-dd-outcome">See the work</span><span class="mc-dd-arrow" aria-hidden="true">↗</span></a></li>`;
            const [value, outcome] = STAT[k];
            return `<li><a href="cases/${slug}.html" aria-label="${name}: ${value}% ${outcome.toLowerCase()}. View the work"><span class="mc-dd-mark">${mark(name, logo)}</span><strong>${value}%</strong><span class="mc-dd-outcome">${outcome}</span><span class="mc-dd-arrow" aria-hidden="true">↗</span></a></li>`;
          }).join('') + '</ul>' + (rest.length ? '<p class="mc-dd-more"><span>More clients</span>' + rest.map((k) => `<a href="cases/${C[k][1]}.html">${C[k][0]} <span aria-hidden="true">↗</span></a>`).join('') + '</p>' : '');
          clients?.remove();
        }
        hero?.after(results);
        const phases = body.querySelector('.mcp-phases-wrap');
        if (phases) {
          phases.querySelector('.mcp-block-head h3')?.classList.add('mc-dd-label');
          phases.querySelectorAll('.mcp-phase').forEach((phase, i) => {
            const n = document.createElement('span');
            n.className = 'mc-dd-num';
            n.textContent = String(i + 1).padStart(2, '0');
            phase.prepend(n);
          });
          results.after(phases);
        }
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = discipline.label;
        button.addEventListener('click', () => shared.selectCapability(discipline.key));
        discipline.button = button;
        discipline.body.classList.add('mc-discipline-body');
        nav.append(button);
        shell.append(discipline.body);
        discipline.sectionNav = addMobileSections(shared, discipline.body, discipline.key, [
          ['Overview', '.mcp-hero'], ['Results', '.mc-discipline-proof'],
          ['How we work', '.mcp-phases-wrap, .mcp-cta'],
        ]);
      }
      shared.selectCapability = (key) => {
        const active = disciplines.find((item) => item.key === key);
        if (!active || !active.body.hidden && shared.dataset.discipline === key) return;
        shared.dataset.discipline = key;
        shared.setAttribute('aria-label', active.label);
        shared.querySelector('.mc-panel-close').setAttribute('aria-label', `Close ${active.label}`);
        for (const { body, button, sectionNav } of disciplines) {
          body.hidden = body !== active.body;
          button.setAttribute('aria-pressed', String(body === active.body));
          if (sectionNav) sectionNav.hidden = body.hidden;
        }
        shell.scrollTop = 0;
      };
      shared.selectCapability('cap-demand');
    }

    const modes = document.querySelector('#mc-panel-how-we-work .mcp-modes');
    if (modes) {
      const entries = [...modes.querySelectorAll('.mcp-mode')].map((mode) => ({
        c: mode.style.getPropertyValue('--c'), t: text(mode, 'h4'), p: text(mode, 'p'),
      }));
      modes.hidden = true;
      modes.before(curve(entries));
    }

    // Start and stop wheels with their popup.
    panels.forEach((p) => {
      const ws = () => [...p.querySelectorAll('.mc-wheel')];
      const on = () => requestAnimationFrame(() => ws().forEach((w) => w._start && w._start()));
      new MutationObserver(() => (p.open ? on() : ws().forEach((w) => w._stop && w._stop()))).observe(p, { attributes: true, attributeFilter: ['open'] });
      if (p.open) on();
    });
    // Tab changes inside Capabilities: start the newly shown wheel.
    caps?.addEventListener('click', (e) => { if (e.target.closest('[data-tab-btn]')) requestAnimationFrame(() => caps.querySelectorAll('.mcp-tabpanel.is-active .mc-wheel').forEach((w) => w._start())); });
  });
})();

(() => {
  const ready = (fn) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn());
// split heads: size the right-hand copy so its block is as tall as the headline beside it
ready(() => {
  const heads = [...document.querySelectorAll('.mc-split-head')];
  const fit = () => {
    const wide = matchMedia('(min-width: 901px)').matches;
    heads.forEach((head) => {
      const h = head.querySelector(':scope > h2'), c = head.querySelector('.mc-side-copy');
      if (!h || !c) return;
      c.style.width = '';
      c.style.removeProperty('font-size');
      c.style.removeProperty('max-width');
      if (!wide) return;
      // keep the copy within the headline's height: step the size down (17px to 14px) until it fits
      // right edge stops a little past where the 4th work card starts
      if (head.matches('.work-head')) {
        const card = document.querySelectorAll('#work .project-grid > .project')[3];
        if (card) c.parentElement && head.style.setProperty('--mc-copy-max', Math.max(360, card.getBoundingClientRect().left + 40 - c.getBoundingClientRect().left) + 'px');
      }
      const target = h.getBoundingClientRect().height + 6;
      for (let fs = 17; fs >= 14; fs -= 0.5) {
        c.style.setProperty('--mc-side-fs', fs + 'px');
        const ps = [...c.querySelectorAll('p')]; const textH = ps.length ? ps[ps.length - 1].getBoundingClientRect().bottom - ps[0].getBoundingClientRect().top : c.getBoundingClientRect().height;
        const l1w = c.querySelector('.mc-l1')?.getBoundingClientRect().width || 0;
        const room = head.getBoundingClientRect().right - c.getBoundingClientRect().left;
        if (textH <= target && l1w <= room) break;
      }
      // the first line ("…regain relevance.") sets the paragraph width; the rest wraps to it
      const l1 = c.querySelector('.mc-l1');
      if (l1) {
        l1.classList.remove('is-wrap');
        const room = head.getBoundingClientRect().right - c.getBoundingClientRect().left;
        if (l1.getBoundingClientRect().width > room) { l1.classList.add('is-wrap'); c.style.setProperty('max-width', 'none', 'important'); }   // too narrow: let it wrap
        else c.style.setProperty('max-width', Math.ceil(l1.getBoundingClientRect().width) + 2 + 'px', 'important');
      }
      return;
    });
  };
  fit();
  addEventListener('resize', fit, { passive: true });
  document.fonts?.ready.then(fit);
  addEventListener('load', fit);
});

// climbing gallery stage filter
ready(() => {
  const root = document.querySelector('.mc-climb');
  if (!root) return;
  const tabs = [...root.querySelectorAll('[data-climb]')];
  const cards = [...root.querySelectorAll('.mc-climb-card')];
  tabs.forEach((t) => t.addEventListener('click', () => {
    const k = t.dataset.climb;
    tabs.forEach((b) => { const on = b === t; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on); });
    cards.forEach((c) => { c.hidden = k !== 'all' && c.dataset.stage !== k; });
  }));
});

// night mode: the hero isn't faded; the section rising over it cuts it off from below,
// so the night sky (not the hero video) shows behind the rest of the page
ready(() => {
  const hero = document.querySelector('main > section#top'), next = document.getElementById('belief');
  if (!hero || !next) return;
  let raf = 0;
  const tick = () => {
    raf = 0;
    if (!document.documentElement.classList.contains('mc-night-mode')) { hero.style.removeProperty('clip-path'); return; }
    const hb = hero.getBoundingClientRect(), nt = next.getBoundingClientRect().top;
    const cut = Math.max(0, Math.min(hb.height, hb.bottom - nt));
    hero.style.setProperty('clip-path', cut > 0 ? `inset(0 0 ${cut}px 0)` : 'none', 'important');
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', req, { passive: true, capture: true });
  addEventListener('resize', req);
  new MutationObserver(req).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  tick();
});

/* popout panels: each opens at the top of its own window */
ready(() => {
  document.querySelectorAll('dialog.mc-content-panel[data-mcp]').forEach((d) => {
    new MutationObserver(() => { if (d.open) { const sh = d.querySelector('.mc-content-shell'); if (sh) sh.scrollTop = 0; } })
      .observe(d, { attributes: true, attributeFilter: ['open'] });
  });
});

/* popups open without a modal layer so the logo and globe stay sharp and usable on top of them */
(() => {
  const isPop = (d) => d.matches && d.matches('dialog.mc-content-panel[data-mcp], #work-browser');
  const proto = HTMLDialogElement.prototype, orig = proto.showModal;
  const sync = () => {
    const any = [...document.querySelectorAll('dialog.mc-pop')].some((d) => d.open);
    document.body.classList.toggle('mc-pop-open', any);
    document.documentElement.classList.toggle('mc-pop-lock', any);
  };
  proto.showModal = function () {
    if (!isPop(this)) return orig.call(this);
    if (!this.open) {
      this.classList.add('mc-pop');
      this.show();
      if (!this.dataset.mcPopWired) {
        this.dataset.mcPopWired = '1';
        this.addEventListener('close', sync);
        // a click on the dim area around the window closes it
        this.addEventListener('click', (e) => {
          if (e.target !== this) return;
          const c = this.querySelector('.work-browser-close');
          if (c) c.click(); else this.close();
        });
      }
    }
    sync();
  };
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const d = [...document.querySelectorAll('dialog.mc-pop')].reverse().find((x) => x.open);
    if (!d) return;
    e.preventDefault();
    const c = d.querySelector('.work-browser-close');
    if (c) c.click(); else d.close();
  });
  new MutationObserver(sync).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['open'] });
})();

/* discipline tabs: a single pill that slides under whichever tab is selected */
ready(() => {
  const tabs = document.querySelector('#capabilities .discipline-tabs');
  if (!tabs) return;
  const pill = document.createElement('span');
  pill.className = 'mc-tab-pill'; pill.setAttribute('aria-hidden', 'true');
  tabs.prepend(pill); tabs.classList.add('has-pill');
  const place = () => {
    const a = tabs.querySelector('.discipline-tab.is-active, .discipline-tab[aria-selected="true"]');
    if (!a) return;
    pill.style.width = a.offsetWidth + 'px'; pill.style.height = a.offsetHeight + 'px';
    pill.style.transform = `translate(${a.offsetLeft}px, ${a.offsetTop}px)`;
  };
  new MutationObserver(place).observe(tabs, { subtree: true, attributes: true, attributeFilter: ['class', 'aria-selected'] });
  addEventListener('resize', place); addEventListener('load', place);
  (document.fonts?.ready || Promise.resolve()).then(place); place();
});

/* colour-mode switch: centred under the globe */
ready(() => {
  const globe = document.querySelector('.globe-menu-toggle');
  if (!globe) return;
  const fix = () => {
    const sw = document.querySelector('.mc-mode-switch');
    if (!sw) return;
    const r = globe.getBoundingClientRect(), w = sw.offsetWidth;
    if (!r.width || !w) return;
    const cx = r.left + r.width / 2;
    sw.style.setProperty('right', (innerWidth - cx - w / 2).toFixed(1) + 'px', 'important');
    sw.style.setProperty('left', 'auto', 'important');
  };
  addEventListener('resize', () => setTimeout(fix, 30));
  addEventListener('load', fix);
  new MutationObserver(fix).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  setTimeout(fix, 300); fix();
});
})();

/* Homepage capability dropdowns: reserve the open height up front so opening one never moves the page. */
(() => {
  const reserve = () => {
    document.querySelectorAll('.mc-cap-preview-list').forEach((list) => {
      if (!list.offsetParent) return;
      const items = [...list.querySelectorAll('details')];
      const was = items.map((d) => d.open);
      list.style.minHeight = '';
      let max = list.getBoundingClientRect().height;
      list.classList.add('is-measuring');
      items.forEach((d, i) => {
        items.forEach((o, j) => { o.open = i === j; });
        max = Math.max(max, list.getBoundingClientRect().height);
      });
      items.forEach((d, i) => { d.open = was[i]; });
      list.classList.remove('is-measuring');
      list.style.minHeight = Math.ceil(max) + 'px';
    });
  };
  const start = () => {
    reserve();
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(reserve, 150); }, { passive: true });
    document.querySelectorAll('#capabilities .discipline-tab').forEach((b) => b.addEventListener('click', () => setTimeout(reserve, 60)));
    (document.fonts?.ready || Promise.resolve()).then(reserve);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* About: the four topics become a list on the left; the chosen one's copy shows on the right (desktop).
   Phones keep the dropdowns. */
(() => {
  const start = () => {
    const box = document.querySelector('#mc-panel-about .mc-about-details');
    if (!box || box.querySelector('.mc-about-switch')) return;
    const items = [...box.querySelectorAll(':scope > details.mc-about-disclosure')];
    if (!items.length) return;
    const wrap = document.createElement('div');
    wrap.className = 'mc-about-switch';
    const list = document.createElement('div');
    list.className = 'mc-about-switch-list';
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-label', 'About Modern Climate');
    const stage = document.createElement('div');
    stage.className = 'mc-about-switch-stage';
    const tabs = items.map((d, i) => {
      const id = d.id || `mc-about-topic-${i}`;
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.setAttribute('role', 'tab');
      tab.id = `${id}-tab`;
      tab.setAttribute('aria-controls', `${id}-panel`);
      tab.innerHTML = `<span class="mc-about-switch-num">${String(i + 1).padStart(2, '0')}</span><span>${d.querySelector('summary').textContent.trim()}</span>`;
      const panel = document.createElement('div');
      panel.className = 'mc-about-switch-panel';
      panel.id = `${id}-panel`;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      const copy = d.querySelector('.mc-about-disclosure-copy').cloneNode(true);
      panel.append(copy);
      list.append(tab); stage.append(panel);
      return { tab, panel };
    });
    const select = (n, focus) => {
      tabs.forEach(({ tab, panel }, i) => {
        const on = i === n;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        panel.classList.toggle('is-active', on);
        panel.toggleAttribute('inert', !on);
      });
      if (focus) tabs[n].tab.focus();
    };
    tabs.forEach(({ tab }, i) => {
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', (e) => {
        const k = e.key;
        if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(k)) return;
        e.preventDefault();
        const cur = tabs.findIndex((t) => t.tab === tab);
        const n = k === 'Home' ? 0 : k === 'End' ? tabs.length - 1 : (cur + (k === 'ArrowDown' || k === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        select(n, true);
      });
    });
    wrap.append(list, stage);
    box.append(wrap);
    select(0);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Footer wordmark: always clickable, always takes you back to the very top of the landing page. */
(() => {
  const toTop = () => {
    document.querySelectorAll('dialog[open]').forEach((d) => { try { d.close(); } catch (_) {} });
    const secret = document.getElementById('mc-footer-secret');
    if (secret && !secret.hidden) { secret.hidden = true; document.getElementById('mc-footer-easter-trigger')?.setAttribute('aria-expanded', 'false'); }
    document.body.classList.remove('menu-open', 'work-browser-open', 'mc-pop-open', 'mc-v32-modal-open');
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    if (window.mcLenis && typeof window.mcLenis.scrollTo === 'function') window.mcLenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const start = () => {
    document.querySelectorAll('.site-footer .footer-living-wordmark').forEach((w) => {
      w.setAttribute('role', 'link');
      w.setAttribute('tabindex', '0');
      w.setAttribute('aria-label', 'Modern Climate: back to the top');
      w.classList.add('mc-to-top');
    });
  };
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.site-footer .footer-living-wordmark')) return;
    e.preventDefault(); e.stopPropagation(); toTop();
  }, true);
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('.site-footer .footer-living-wordmark')) { e.preventDefault(); toTop(); }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Deep links from other pages (case pages, careers/404 menu): index.html#open-work, #open-about, #open-capabilities … */
(() => {
  const route = () => {
    const h = location.hash.replace('#', '');
    if (!h) return;
    if (h === 'open-work') { document.querySelector('[data-work-browser-open]')?.click(); return; }
    const m = h.match(/^open-([a-z-]+)$/);
    if (m) {
      const trigger = document.createElement('a');
      trigger.dataset.mcPanel = m[1]; trigger.href = '#'; trigger.hidden = true;
      document.body.append(trigger); trigger.click(); trigger.remove();
    }
  };
  addEventListener('load', () => setTimeout(route, 120));
})();

/* bento video tiles: play only while their preview is showing */
(() => {
  const sync = () => {
    document.querySelectorAll('.mc-bento-video video').forEach((v) => {
      const on = !!v.closest('.mc-bento-preview.is-active') && !!v.closest('dialog[open]');
      if (on) { if (v.preload === 'none') v.preload = 'auto'; if (v.paused) v.play().catch(() => {}); }
      else if (!v.paused) v.pause();
    });
  };
  const mo = new MutationObserver(sync);
  const start = () => {
    document.querySelectorAll('.mc-bento-preview').forEach((p) => mo.observe(p, { attributes: true, attributeFilter: ['class'] }));
    const wb = document.getElementById('work-browser'); if (wb) mo.observe(wb, { attributes: true, attributeFilter: ['open'] });
    sync();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Work list: every client name at one size, small enough that the longest name fits its row */
(() => {
  const fit = () => {
    const list = document.querySelector('#work-browser .work-list-rows');
    if (!list || !list.offsetParent) return;
    list.classList.remove('mc-names-fit');
    const names = [...list.querySelectorAll('.work-list-row > strong')].filter((n) => n.offsetParent);
    if (!names.length) return;
    const base = parseFloat(getComputedStyle(names[0]).fontSize);
    let scale = 1;
    names.forEach((n) => {
      const prev = n.style.whiteSpace; n.style.whiteSpace = 'nowrap';
      const room = n.clientWidth, need = n.scrollWidth;
      n.style.whiteSpace = prev;
      if (need > room && room > 0) scale = Math.min(scale, room / need);
    });
    list.style.setProperty('--mc-name-size', (base * scale * 0.98).toFixed(2) + 'px');
    list.classList.add('mc-names-fit');
  };
  const fit2 = () => { fit(); requestAnimationFrame(() => { const l = document.querySelector('#work-browser .work-list-rows'); if (!l) return; const bad = [...l.querySelectorAll('.work-list-row > strong')].some((n) => n.offsetParent && n.scrollWidth > n.clientWidth + 1); if (bad) { const cur = parseFloat(l.style.getPropertyValue('--mc-name-size')) || 0; let worst = 1; l.querySelectorAll('.work-list-row > strong').forEach((n) => { if (n.offsetParent && n.scrollWidth > n.clientWidth) worst = Math.min(worst, n.clientWidth / n.scrollWidth); }); if (cur) l.style.setProperty('--mc-name-size', (cur * worst * 0.98).toFixed(2) + 'px'); } }); };
  const later = () => requestAnimationFrame(() => requestAnimationFrame(fit2));
  document.addEventListener('click', (e) => { if (e.target.closest('[data-work-browser-open]')) setTimeout(later, 80); });
  document.getElementById('mc-work-category')?.addEventListener('change', later);
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit2, 150); }, { passive: true });
  (document.fonts?.ready || Promise.resolve()).then(later);
  if (location.hash === '#open-work') setTimeout(later, 400);
  document.addEventListener('click', (e) => { if (e.target.closest('[data-work-browser-open]')) { setTimeout(later, 450); setTimeout(later, 900); } });
  const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(fit2, 60); });
  const hook = () => { const l = document.querySelector('#work-browser .work-list-rows'); if (l) ro.observe(l); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();

/* Capabilities carousel: one card in front, the other two peeking at the sides (click, swipe, drag or trackpad to flip). */
(() => {
  const start = () => {
    const sec = document.querySelector('#capabilities');
    const stage = sec?.querySelector('.discipline-stage');
    if (!stage) return;
    const tabs = [...sec.querySelectorAll('.discipline-tab')];
    const panels = tabs.map((t) => sec.querySelector(`.discipline-panel[data-discipline-panel="${t.dataset.discipline}"]`)).filter(Boolean);
    const n = panels.length;
    if (n < 2) return;
    sec.classList.add('mc-cap-carousel');
    const active = () => Math.max(0, panels.findIndex((p) => p.classList.contains('is-active')));
    let lastA = null, tidy = 0;
    const layout = () => {
      const a = active();
      const changed = lastA !== null && lastA !== a;
      panels.forEach((p, i) => {
        let o = ((i - a) % n + n) % n;
        if (o > n / 2) o -= n;
        const old = p._mcO;
        p._mcO = o;
        if (changed) {
          // the old front card drops back under the new one; a card going round passes behind everything
          p.classList.toggle('is-leaving', i === lastA);
          p.classList.toggle('is-wrap', old !== undefined && Math.abs(o - old) > 1);
        }
        p.style.setProperty('--o', o);
        p.classList.toggle('is-side', o !== 0);
        p.classList.toggle('is-front', o === 0);
        p.classList.toggle('is-prev', o < 0);
        p.classList.toggle('is-next', o > 0);
        if (o !== 0) { p.setAttribute('inert', ''); p.setAttribute('aria-hidden', 'true'); }
        else { p.removeAttribute('inert'); p.removeAttribute('aria-hidden'); }
      });
      if (changed) { clearTimeout(tidy); tidy = setTimeout(() => panels.forEach((p) => p.classList.remove('is-leaving', 'is-wrap')), 900); }
      lastA = a;
    };
    const go = (step) => tabs[(active() + step + n) % n].click();
    panels.forEach((p) => new MutationObserver(layout).observe(p, { attributes: true, attributeFilter: ['class'] }));
    layout();

    // the older swipe handler doesn't wrap round; this one replaces it
    sec.addEventListener('touchend', (e) => { if (stage.contains(e.target)) e.stopPropagation(); }, true);

    // click a peeking card to bring it to the front
    let suppress = false;
    sec.addEventListener('click', (e) => {
      if (suppress) { suppress = false; e.preventDefault(); e.stopPropagation(); return; }
      const r = panels[active()].getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) return;
      if (e.clientX < r.left - 4) go(-1);
      else if (e.clientX > r.right + 4) go(1);
    }, true);

    // drag / swipe
    let x0 = null, y0 = 0, dx = 0, dragging = false, pid = null;
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; dragging = false; pid = e.pointerId;
    });
    sec.addEventListener('pointerdown', (e) => { if (!stage.contains(e.target) && e.button === 0) { x0 = e.clientX; y0 = e.clientY; dx = 0; dragging = false; pid = e.pointerId; } });
    sec.addEventListener('pointermove', (e) => { if (!stage.contains(e.target)) stage.dispatchEvent(new PointerEvent('pointermove', e)); });
    sec.addEventListener('pointerup', (e) => { if (!stage.contains(e.target)) end(); });
    stage.addEventListener('pointermove', (e) => {
      if (x0 === null || e.pointerId !== pid) return;
      dx = e.clientX - x0;
      if (!dragging) {
        if (Math.abs(e.clientY - y0) > Math.abs(dx) && Math.abs(e.clientY - y0) > 8) { x0 = null; return; }
        if (Math.abs(dx) < 8) return;
        dragging = true; sec.classList.add('mc-cap-dragging');
        try { stage.setPointerCapture(pid); } catch (_) {}
      }
      stage.style.setProperty('--dx', (dx * 0.9).toFixed(1) + 'px');
    });
    const end = () => {
      if (x0 === null) return;
      x0 = null;
      if (!dragging) return;
      dragging = false; suppress = true; setTimeout(() => { suppress = false; }, 50);
      sec.classList.remove('mc-cap-dragging');
      stage.style.setProperty('--dx', '0px');
      if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);

    // sideways trackpad scroll
    let acc = 0, lock = 0;
    stage.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (performance.now() < lock) return;
      acc += e.deltaX;
      if (Math.abs(acc) > 50) { go(acc > 0 ? 1 : -1); acc = 0; lock = performance.now() + 650; }
    }, { passive: false });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Black mode, "All clarity": after the two circles meet, the opening keeps growing until the whole screen is sky,
   then the page carries on into the footer on that same sky. */
(() => {
  const start = () => {
    const sec = document.getElementById('clarity');
    const st = sec?.querySelector('.clarity-fluid-stage');
    const fa = st?.querySelector('.mc-venn-fill-a'), fb = st?.querySelector('.mc-venn-fill-b');
    if (!fa || !fb) return;
    const grow = document.createElement('div');
    grow.className = 'mc-grow-sky';
    grow.setAttribute('aria-hidden', 'true');
    const box = document.createElement('div');
    box.className = 'mc-grow-sky-in';
    grow.appendChild(box);
    st.appendChild(grow);
    const frameVid = document.querySelector('.mc-sky-frame video');
    let v = null;
    if (frameVid) {
      v = frameVid.cloneNode(true);
      v.removeAttribute('id'); v.muted = true; v.loop = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
      box.appendChild(v);
    }
    const dark = () => document.documentElement.classList.contains('mc-dark-mode');
    const ease = (t) => t * t * (3 - 2 * t);
    let on = false, raf = 0, lastSync = 0;
    const frame = (now) => {
      raf = 0;
      if (!on) return;
      if (!dark()) { grow.style.visibility = 'hidden'; sec.classList.remove('is-growing', 'is-grown'); raf = requestAnimationFrame(frame); return; }
      const r = sec.getBoundingClientRect(), vh = innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      const gp = Math.min(1, Math.max(0, (p - 0.66) / 0.3));
      const ax = +fa.getAttribute('cx'), ay = +fa.getAttribute('cy'), ar = +fa.getAttribute('r');
      const bx = +fb.getAttribute('cx'), by = +fb.getAttribute('cy');
      if (ar > 0 && gp > 0) {
        const mx = (ax + bx) / 2, my = (ay + by) / 2, d = Math.hypot(bx - ax, by - ay);
        const W = st.clientWidth, H = st.clientHeight;
        const r0 = Math.max(0, (2 * ar - d) / 2) * 0.9;
        const rMax = Math.max(Math.hypot(mx, my), Math.hypot(W - mx, my), Math.hypot(mx, H - my), Math.hypot(W - mx, H - my)) + 24;
        const e = ease(gp);
        const R = r0 + (rMax - r0) * e;
        grow.style.clipPath = grow.style.webkitClipPath = `circle(${R.toFixed(1)}px at ${mx.toFixed(1)}px ${my.toFixed(1)}px)`;
        grow.style.setProperty('--k', e.toFixed(3));
        grow.style.visibility = 'visible';
        if (v) {
          if (v.paused) { try { if (frameVid) v.currentTime = frameVid.currentTime; } catch (_) {} v.play().catch(() => {}); }
          if (frameVid && now - lastSync > 500) { lastSync = now; if (Math.abs(v.currentTime - frameVid.currentTime) > 0.06) { try { v.currentTime = frameVid.currentTime; } catch (_) {} } }
        }
      } else {
        grow.style.visibility = 'hidden';
        if (v && !v.paused) v.pause();
      }
      sec.classList.toggle('is-growing', gp > 0);
      sec.classList.toggle('is-grown', gp >= 1);
      raf = requestAnimationFrame(frame);
    };
    new IntersectionObserver((es) => { on = es[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(frame); }).observe(sec);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
