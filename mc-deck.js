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
      wh.style.setProperty('display', wh.classList.contains('mc-split-head') && vw() > 900 ? 'grid' : 'block', 'important');
      wh.style.setProperty('padding-left', '0px', 'important');
      const ref = document.querySelector('#discipline-title');
      const dx = ref ? ref.getBoundingClientRect().left - wh.getBoundingClientRect().left : 0;
      if (dx > 0 && !wh.classList.contains('mc-split-head')) wh.style.setProperty('padding-left', Math.round(dx) + 'px', 'important');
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
    // a head with copy beside it keeps room for that copy (about 340px plus the gap)
    if (vw() > 900) for (const el of heads) {
      const box = el.closest('.mc-split-head');
      if (!box) continue;
      const room = box.getBoundingClientRect().right - el.getBoundingClientRect().left - 340 - Math.min(96, Math.max(40, vw() * .05)), sw = rangeWidth(el);
      if (room > 0 && sw) size = Math.min(size, 200 * room / sw * .985);
    }
    for (const el of heads) el.style.setProperty('font-size', size + 'px', 'important');
    root.style.setProperty('--mc-head-size', size + 'px');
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
  const KEY = 'mc-mode-v44';
  // The switch offers two choices: the sky (day or night sky by the visitor's local time) and black (safe mode).
  const MODES = ['sky', 'dark'];
  const isNight = () => { const h = new Date().getHours(); return h < 6 || h >= 19; };
  const resolve = (choice) => (choice === 'dark' ? 'dark' : (isNight() ? 'night' : 'day'));
  // v44: the sky is the default; solid black is the 'safe mode' option. Older saved choices are
  // re-read under a new key so everyone lands on the sky once.
  const read = () => { try { const m = localStorage.getItem(KEY); return (m === 'dark' || m === 'black') ? 'dark' : 'sky'; } catch (_) { return 'sky'; } };
  const save = (v) => { try { localStorage.setItem(KEY, v); } catch (_) {} };
  const SRC = { day: 'assets/video/clarity-loop.mp4', night: 'assets/video/night-loop.mp4' };
  let sw = null, mode = 'day';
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
    if (sw) sw.querySelectorAll('button[data-mode]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.mode === (m === 'dark' ? 'dark' : 'sky')));
      if (b.dataset.mode === 'sky') { b.innerHTML = m === 'night' ? ICON.night : ICON.day; b.title = b.ariaLabel = m === 'night' ? 'Night sky (it\u2019s night where you are)' : 'Sky'; }
    });
    holes.set(m);
  };

  // Upload 38: scroll-delayed circles reveal the *real moving sky* under each
  // black section. A single vector even-odd clip path replaces the legacy stack
  // of tiny radial CSS masks. Large circles can cross the page edge; letter
  // overlap is intentionally delayed until the section has mostly been read.
  const holes = (() => {
    const sticky = document.querySelector('#momentum .momentum-sticky');
    const mom = document.querySelector('[data-momentum-scroll]');
    const graph = document.querySelector('#momentum .momentum-graph');
    const momEl = document.getElementById('momentum');
    const SECTIONS = ['#belief','#work','#capabilities','#growth'];
    const CONTENT = 'h1,h2,h3,p,a,button,img,video,figure,li,.project-copy,.discipline-stage,.discipline-tabs,.growth-stats,.belief-footer-wordmark,.section-label';
    let mode = null, groups = [], momentumSpots = [], raf = 0, seed = 38;
    let active = false, resizeTimer = 0;
    const clamp = (v) => Math.max(0, Math.min(1, v));
    const smooth = (v) => { const t = clamp(v); return t*t*(3-2*t); };
    const rnd = () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const contentRectangles = (el, localRect, selector) => [...el.querySelectorAll(selector)]
      .map(e => e.getBoundingClientRect()).filter(r => r.width > 0 && r.height > 0)
      .map(r => ({l:r.left-localRect.left,r:r.right-localRect.left,t:r.top-localRect.top,b:r.bottom-localRect.top}));
    const hits = (rects,x,y,r) => rects.some(q =>
      q.r >= x-r && q.l <= x+r && q.b >= y-r && q.t <= y+r);

    function createSpots(W,H,rects,momentum = false) {
      if (W < 10 || H < 10) return [];
      const fit = Math.max(.55,Math.min(1.15,W/1200));
      // Biggest shapes are placed first so they don't get squeezed out by dots.
      const radii = [
        ...Array.from({length:momentum ? 1 : 3}, () => (80+rnd()*90)*fit),
        ...Array.from({length:momentum ? 4 : 8}, () => (34+rnd()*48)*fit),
        ...Array.from({length:momentum ? 7 : 10}, () => (11+rnd()*22)*fit),
        ...Array.from({length:momentum ? 8 : 14}, () => (2.5+rnd()*9)*fit),
      ];
      const out = [];
      for (let i=0;i<radii.length;i++) {
        const radius = Math.min(radii[i], Math.max(20,Math.min(W,H)*.25));
        for(let tries=0;tries<90;tries++) {
          const edge = !momentum && i<10 && rnd()<.34;
          const x = edge ? (rnd()<.5 ? -radius*(.15+rnd()*.42) : W+radius*(.15+rnd()*.42))
            : radius*.32+rnd()*Math.max(1,W-radius*.64);
          const y = radius*.36 + rnd()*Math.max(1,H-radius*.72);
          if (out.some(c => Math.hypot(c.x-x,c.y-y)<(c.r+radius)*(.47 + (i<3 ? .16 : .04)))) continue;
          const overlapsText = hits(rects,x,y,radius*1.16+12);
          if (momentum && overlapsText) continue;
          out.push({x,y,r:radius*(1+rnd()*.20),cur:0,delay:rnd(),onContent:overlapsText});
          break;
        }
      }
      return out;
    }
    const frameGroup = (el, spots) => ({el,spots,last:'',width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height});
    function buildPlan() {
      seed=38; groups=[];
      SECTIONS.forEach(selector => {
        const el=document.querySelector(selector); if (!el) return;
        const b=el.getBoundingClientRect();
        groups.push(frameGroup(el,createSpots(b.width,b.height,contentRectangles(el,b,CONTENT))));
      });
      momentumSpots=[];
      if(sticky){
        const b=sticky.getBoundingClientRect();
        momentumSpots=createSpots(b.width,b.height,contentRectangles(sticky,b,'h2,p,a,.momentum-callout,[data-momentum-progress],.momentum-curve-base'),true);
      }
    }
    function pathFor(group, spots) {
      const W=group.width.toFixed(2), H=group.height.toFixed(2);
      const circles=spots.filter(s=>s.cur>.5).map(s=>{
        const x=s.x.toFixed(2),y=s.y.toFixed(2),r=s.cur.toFixed(2),d=(2*s.cur).toFixed(2);
        return ` M${(s.x-s.cur).toFixed(2)} ${y}a${r} ${r} 0 1 0 ${d} 0a${r} ${r} 0 1 0 -${d} 0Z`;
      }).join('');
      return circles ? `path(evenodd, "M0 0H${W}V${H}H0Z${circles}")` : '';
    }
    function setClip(g,spots){
      if(!g.el) return;
      const p=pathFor(g,spots);
      if(g.last===p) return;
      g.last=p;
      g.el.style.clipPath=p;
      g.el.style.webkitClipPath=p;
    }
    const momentumGroup = {el:sticky,spots:[],width:0,height:0,last:''};
    function animate() {
      raf=0;
      if(!mode) return;
      const vh=innerHeight;
      let moving=false, momentumLive=false;
      if(mode==='black') {
        for(const g of groups) {
          const r=g.el.getBoundingClientRect();
          if(r.bottom < -60 || r.top > vh+80) continue;
          const p=clamp((vh-r.top)/(Math.max(1,r.height)+vh));
          for(const s of g.spots){
            // Large holes remain in safe space at first. Circles which would
            // touch copy wait until ~70% of the section is behind the viewer.
            const from=s.onContent ? .69+s.delay*.06 : .27+s.delay*.12;
            const to=s.onContent ? .96 : .84;
            const screenY=r.top+s.y;
            const safe=s.onContent ? smooth((vh*.33-screenY)/(vh*.24)) : 1;
            const goal=s.r*smooth((p-from)/Math.max(.01,to-from))*safe;
            const difference=goal-s.cur;
            if(Math.abs(difference)>.24){s.cur+=difference*.23; moving=true;}
            else s.cur=goal;
          }
          setClip(g,g.spots);
        }
      }
      if(window.MCHoleShade) window.MCHoleShade(mode==='black'?groups:[]);
      if(sticky && mom){
        const r=mom.getBoundingClientRect();
        if(r.bottom > 0 && r.top < vh){
          momentumLive=true;
          const p=clamp(-r.top/Math.max(1,r.height-vh));
          momentumGroup.width=sticky.getBoundingClientRect().width;
          momentumGroup.height=sticky.getBoundingClientRect().height;
          const local=momentumSpots.map(s=>{
            const goal=mode==='black'?s.r*smooth((p-(.5+s.delay*.16))/.3):0;
            const diff=goal-s.cur;
            if(Math.abs(diff)>.24){s.cur+=diff*.23;moving=true;}
            else s.cur=goal;
            return s;
          });
          const burst=parseFloat(getComputedStyle(momEl).getPropertyValue('--ignite-burst'))||0;
          if(burst>.002 && graph){
            const sr=sticky.getBoundingClientRect(),gr=graph.getBoundingClientRect();
            local.push({x:gr.left-sr.left+gr.width*.765,y:gr.top-sr.top+gr.height*.46,
              cur:burst*burst*Math.hypot(innerWidth,vh)*1.15});
          }
          setClip(momentumGroup,local);
        }
      }
      if(moving) raf=requestAnimationFrame(animate);
    }
    const kick=()=>{if(mode&&!raf)raf=requestAnimationFrame(animate);};
    function clearClips(){
      for(const g of groups.concat([momentumGroup])) if(g.el){
        g.last='';g.el.style.clipPath='';g.el.style.webkitClipPath='';
        g.el.style.maskImage='';g.el.style.webkitMaskImage='';
      }
    }
    const replan=()=>{
      clearTimeout(resizeTimer);
      resizeTimer=setTimeout(()=>{if(mode){clearClips();buildPlan();kick();}},180);
    };
    return {set(m){
      mode=(m==='black'||m==='dark')?m:null;
      if(!active){
        active=true;
        addEventListener('scroll',kick,{passive:true});
        addEventListener('resize',replan,{passive:true});
        addEventListener('load',replan);
      }
      clearClips();
      if(mode){buildPlan();kick();}
    }};
  })();

  const ICON = {
    dark: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" class="fill"/></svg>',
    black: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="10" r="2.2"/><circle cx="15" cy="14.5" r="1.4"/></svg>',
    day: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
    night: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fill" d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/></svg>',
  };
  ICON.sky = ICON.day;
  const LABEL = { sky: 'Sky', day: 'Sky (default)', dark: 'Safe mode: solid black', black: 'Black with sky openings', night: 'Night sky' };
  const start = () => {
    const globe = document.querySelector('.globe-menu-toggle');
    if (!globe) return;
    sw = document.createElement('div');
    sw.className = 'mc-mode-switch'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Appearance');
    sw.innerHTML = MODES.map((m) => `<button type="button" data-mode="${m}" aria-label="${LABEL[m]}" title="${LABEL[m]}">${ICON[m]}</button>`).join('');
    document.body.append(sw);
    sw.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-mode]');
      if (!b) return;
      save(b.dataset.mode);
      apply(resolve(b.dataset.mode));
    });
    const cursor = document.createElement('button');
    cursor.type = 'button';
    cursor.className = 'mc-cursor-toggle';
    cursor.innerHTML = '<img src="assets/brand/mc-emblem-cursor.svg?v=2" width="22" height="24" alt="">';
    cursor.setAttribute('aria-label', 'Emblem cursor');
    const key = 'mc-emblem-cursor';
    const setCursor = (enabled) => {
      root.classList.toggle(key, enabled);
      cursor.setAttribute('aria-pressed', String(enabled));
      cursor.title = `Emblem cursor: ${enabled ? 'on' : 'off'}`;
    };
    let enabled = false;
    try { enabled = localStorage.getItem(key) === 'on'; } catch (_) {}
    setCursor(enabled);
    cursor.addEventListener('click', () => {
      enabled = !enabled;
      setCursor(enabled);
      try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch (_) {}
    });
    sw.append(cursor);
    const place = () => { const r = globe.getBoundingClientRect(); if (!r.width) return; sw.style.top = (r.bottom + 10) + 'px'; sw.style.right = (innerWidth - r.right) + 'px'; };
    place(); addEventListener('resize', place, { passive: true }); addEventListener('load', place);
    apply(resolve(read()));
    // switch between day and night sky when the hour changes
    setInterval(() => { const m = resolve(read()); if (m !== mode) apply(m); }, 5 * 60 * 1000);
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
