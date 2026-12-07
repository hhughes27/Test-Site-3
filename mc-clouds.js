// "All clarity. No bull." — two soft, volumetric clouds drift together as you scroll;
// where they meet, sunlight breaks through as the third form.
// Positions come from the existing scroll engine (the two hidden SVG circles), so timing is unchanged.
(() => {
  const ready = (fn) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn());
  // Black mode: the overlap of the two circles is a window onto the same sky that frames the page.
  ready(() => {
    const frameVid = document.querySelector('.mc-sky-frame video');
    const tryLens = () => {
      const lens = document.querySelector('#clarity .mc-glass-lens');
      if (!lens || !frameVid) return false;
      if (lens.querySelector('.mc-lens-sky')) return true;
      const box = document.createElement('div');
      box.className = 'mc-lens-sky';
      const v = frameVid.cloneNode(true);
      v.removeAttribute('id'); v.muted = true; v.autoplay = true; v.loop = true; v.setAttribute('playsinline', '');
      box.appendChild(v); lens.appendChild(box);
      const sync = () => {
        if (!document.documentElement.classList.contains('mc-dark-mode')) return;
        if (Math.abs(v.currentTime - frameVid.currentTime) > 0.15) { try { v.currentTime = frameVid.currentTime; } catch (_) {} }
        if (v.paused && !frameVid.paused) v.play().catch(() => {});
      };
      setInterval(sync, 1000);
      return true;
    };
    if (!tryLens()) { let n = 0; const t = setInterval(() => { if (tryLens() || ++n > 40) clearInterval(t); }, 250); }
  });
  ready(() => {
    const st = document.querySelector('#clarity .clarity-fluid-stage');
    const ca = st && st.querySelector('.mc-venn-fill-a'), cb = st && st.querySelector('.mc-venn-fill-b');
    if (!ca || !cb) return;
    const cv = document.createElement('canvas');
    cv.className = 'mc-clouds';
    cv.setAttribute('aria-hidden', 'true');
    const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) return; // no WebGL: the glass circles stay
    // the canvas sits beside the stage (not inside it) so the stage's bottom fade doesn't cut the light off
    st.parentElement.insertBefore(cv, st);
    document.documentElement.classList.add('mc-has-clouds');
    // sky mode: two banks of real clouds (photographic, transparent) ride the two circles inward
    const base = (document.querySelector('script[src*="mc-clouds.js"]')?.getAttribute('src') || '').replace(/mc-clouds\.js.*$/, '');
    const art = document.createElement('div');
    art.className = 'mc-cloud-art';
    art.setAttribute('aria-hidden', 'true');
    art.innerHTML =
      `<div class="mc-cloud-bank is-a"><img class="back" alt="" src="${base}assets/clouds/cloud-2.webp"><img class="front" alt="" src="${base}assets/clouds/cloud-4.webp"></div>` +
      `<div class="mc-cloud-bank is-b"><img class="back" alt="" src="${base}assets/clouds/cloud-3.webp"><img class="front" alt="" src="${base}assets/clouds/cloud-1.webp"></div>`;
    // a softer field of clouds behind the two banks, so the blurred sky eases into the crisp foreground
    const field = document.createElement('div');
    field.className = 'mc-cloud-field';
    field.setAttribute('aria-hidden', 'true');
    const FIELD = [
      // [image, left %, top %, width %, blur px, opacity, flip, drift s]
      [3, -12, 10, 46, 9, .32, 0, 34], [1, 62, 6, 44, 10, .3, 1, 41], [2, 30, 26, 40, 10, .45, 0, 38], [4, 33, 12, 34, 12, .3, 1, 47], [3, 28, 44, 44, 8, .5, 1, 35],
      [4, 70, 34, 40, 6, .6, 1, 29], [1, -8, 52, 50, 5, .65, 1, 36], [3, 40, 58, 46, 6, .6, 0, 44],
      [2, 76, 66, 42, 5, .65, 1, 31], [4, 6, 80, 48, 4, .7, 0, 39], [1, 48, 86, 52, 4, .72, 1, 33]
    ];
    field.innerHTML = FIELD.map(([n, l, t, w, b, o, f, d], i) =>
      `<img alt="" src="${base}assets/clouds/cloud-${n}.webp" style="left:${l}%;top:${t}%;width:${w}%;filter:blur(${b}px) brightness(.88);opacity:${o};${f ? '--flip:-1;' : ''}animation-duration:${d}s;animation-delay:-${(i * 7) % d}s">`).join('');
    art.appendChild(field);
    st.insertBefore(art, st.firstChild);
    art.appendChild(field); art.insertBefore(field, art.firstChild);
    const bankA = art.querySelector('.mc-cloud-bank.is-a'), bankB = art.querySelector('.mc-cloud-bank.is-b');
    // shape-shifting: a slowly evolving turbulence displaces the cloud edges
    const NS = 'http://www.w3.org/2000/svg';
    const fsvg = document.createElementNS(NS, 'svg');
    fsvg.setAttribute('width', '0'); fsvg.setAttribute('height', '0'); fsvg.setAttribute('aria-hidden', 'true');
    fsvg.style.position = 'absolute';
    fsvg.innerHTML = '<filter id="mc-cloud-morph" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves="2" seed="3" result="n"><animate attributeName="baseFrequency" dur="22s" values="0.006 0.009;0.008 0.007;0.005 0.010;0.006 0.009" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G"/></filter>';
    document.body.appendChild(fsvg);
    const result = st.querySelector('.clarity-fluid-result');
    const srcF = st.querySelector('.clarity-orbit-find .clarity-orbit-copy strong'), srcD = st.querySelector('.clarity-orbit-do .clarity-orbit-copy strong');
    const word = (el, fb) => { const t = (el ? el.innerHTML.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '') : fb).trim().toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); };
    const mkLabel = (txt, cloud) => {
      const l = document.createElement('div');
      l.className = 'mc-bank-label';
      // a few different cloud pieces drifting over the bottom of the letters
      const pick = cloud === 'cloud-4.webp' ? ['cloud-4', 'cloud-2', 'cloud-1'] : ['cloud-1', 'cloud-3', 'cloud-4'];
      l.innerHTML = `<span class="w">${txt}</span>` + pick.map((c, i) => `<img class="veil v${i + 1}" alt="" src="${base}assets/clouds/${c}.webp">`).join('');
      return l;
    };
    const labA = mkLabel(word(srcF, 'Finding what matters'), 'cloud-4.webp');
    const labB = mkLabel(word(srcD, 'Doing what matters'), 'cloud-1.webp');
    bankA.appendChild(labA); bankB.appendChild(labB);
    // extra layers of small clouds around the words: a crisp "mid" layer hugging the ends and underside
    // of the words (never over the letters), and a soft, out-of-focus "near" layer closest to the viewer
    // that drifts a little further as the banks slide (parallax)
    const PUFFS = [
      // [cloud, x%, y%, width%, layer, flip]
      [2, -17, 96, 28, 'mid', 0], [3, 116, 92, 25, 'mid', 1], [1, 26, 132, 34, 'mid', 1], [4, 76, 136, 30, 'mid', 0],
      [1, 2, 168, 58, 'near', 0], [3, 96, 172, 52, 'near', 1], [4, 52, 196, 44, 'near', 0]
    ];
    const mkPuffs = (flipAll) => {
      const d = document.createElement('div');
      d.className = 'mc-bank-puffs'; d.setAttribute('aria-hidden', 'true');
      d.innerHTML = PUFFS.map(([n, x, y, w, layer, f], i) => {
        const fl = (f ^ flipAll) ? -1 : 1;
        return `<img class="puff ${layer}" alt="" src="${base}assets/clouds/cloud-${n}.webp" style="left:${flipAll ? 100 - x : x}%;top:${y}%;width:${w}%;--flip:${fl};animation-delay:${-i * 1.7}s;animation-duration:${8 + (i % 4) * 2.5}s">`;
      }).join('');
      return d;
    };
    const puffA = mkPuffs(0), puffB = mkPuffs(1);
    bankA.appendChild(puffA); bankB.appendChild(puffB);
    const oldLabels = st.querySelector('.mc-venn-labels');
    // a bright sun glow in the gap where the banks meet (sits over the clouds, under the button)
    const glow = document.createElement('div');
    glow.className = 'mc-sun-glow'; glow.setAttribute('aria-hidden', 'true');
    art.appendChild(glow);

    const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    const FS = `
precision highp float;
uniform vec2 uRes; uniform float uDpr, uT, uK, uDark; uniform vec3 uA, uB;
// ---- 3D value noise + fbm (volumetric cloud body)
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm3(vec3 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return v;}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float R;
// cloud mass: a cumulus heap (wide flat base, billowing top) eroded by noise
float shape(vec3 q,vec3 c){
  vec3 d=(q-vec3(c.xy,0.))/c.z;
  d.y=d.y<0.?d.y*.8:d.y*1.9;          // tall billowing top, flatter base
  d.x*=.82;
  return 1.-length(d);
}
float dens(vec3 q){
  float s=max(shape(q,uA),shape(q,uB));
  if(s<-.25) return 0.;
  vec3 w=q/R*1.6+vec3(uT*.02,-uT*.012,uT*.01);
  float n=fbm3(w);
  float d=s*1.35+(n-.55)*1.25;
  return clamp(d*3.2,0.,1.);
}
void main(){
  vec2 p=gl_FragCoord.xy/uDpr; p.y=uRes.y-p.y;
  R=(uA.z+uB.z)*.5;
  vec2 C=(uA.xy+uB.xy)*.5;
  vec2 sun=C+vec2(0.,-R*.05);
  vec3 col=vec3(0.); float T=1.;
  if(uDark<.5){
    // only march where a cloud can be
    float ra=length((p-uA.xy)*vec2(.82,1.))/uA.z, rb=length((p-uB.xy)*vec2(.82,1.))/uB.z;
    if(min(ra,rb)<1.35){
      const int N=22;
      float zr=R*1.1, dz=2.*zr/float(N);
      vec3 Ldir=normalize(vec3(mix(vec2(-.3,-1.),normalize(sun-p+vec2(.001))*1.2,uK),-.7));
      for(int i=0;i<N;i++){
        vec3 q=vec3(p,-zr+(float(i)+.5)*dz);
        float d=dens(q);
        if(d>.01){
          // light: short march toward the sun
          float ld=0.;
          for(int k=1;k<=3;k++) ld+=dens(q+Ldir*R*.12*float(k));
          float beer=exp(-ld*1.15);
          float powder=1.-exp(-d*2.2);
          vec3 sunC=mix(vec3(1.,.98,.95),vec3(1.,.95,.84),uK);
          vec3 amb=mix(vec3(.56,.64,.80),vec3(.80,.85,.93),clamp((uA.y-q.y)/R*.5+.5,0.,1.));
          vec3 c=amb*.75+sunC*beer*powder*1.15;
          float a=1.-exp(-d*dz/R*9.);
          col+=T*a*c; T*=1.-a;
          if(T<.02) break;
        }
      }
    }
  }
  float aCloud=1.-T;
  // sunbeams where the two meet, pouring downward
  vec2 v=p-sun; float r=length(v), ang=atan(v.y,v.x)+sin(uT*.33)*.07+sin(uT*.11)*.04;  // beams sway
  float rays=n2(vec2(ang*7.,uT*.12))*.55+n2(vec2(ang*19.+3.,-uT*.09))*.45;
  rays=pow(rays,2.6)*2.2*(.8+.2*sin(uT*1.3+ang*5.)*sin(uT*.7-ang*2.));  // and shimmer
  float down=.35+.65*smoothstep(-.2,.85,v.y/max(r,1.));
  float beams=rays*down*(exp(-r/(R*1.9))+.35*exp(-r/(R*5.)))*smoothstep(0.,R*.25,r);
  float core=exp(-r/(R*.16))+exp(-r/(R*.5))*.35;
  float light=(beams*.38+core)*uK;
  vec3 lc=vec3(1.,.97,.88);
  col+=lc*core*uK*.5*aCloud;
  vec3 rgb=col+lc*light*(1.-aCloud*.6);
  float a=clamp(aCloud+light*(1.-aCloud),0.,1.);
  gl_FragColor=vec4(rgb,a);
}`;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.remove(); document.documentElement.classList.remove('mc-has-clouds'); return; }
    gl.useProgram(pr);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(pr, n);
    const uRes = U('uRes'), uDpr = U('uDpr'), uT = U('uT'), uK = U('uK'), uA = U('uA'), uB = U('uB'), uDark = U('uDark');
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let live = false, raf = 0, W = 0, H = 0, dpr = 1;
    const SIZE = 0.72; // clouds are a little smaller than the old circles
    const sec = document.getElementById('clarity') || st;
    const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const anim = { p: 0 };
    const frame = (now) => {
      raf = 0;
      const w = st.clientWidth, h = st.clientHeight * 2;
      cv.style.top = st.offsetTop + 'px'; cv.style.left = st.offsetLeft + 'px';
      // the light runs a little past the clarity section and fades out gradually over the top of the footer;
      // the clouds themselves stay inside the section
      {
        const sec = document.getElementById('clarity')?.getBoundingClientRect().bottom || 1e6;
        const sb = sec - cv.getBoundingClientRect().top;
        const m = `linear-gradient(180deg,#000 0px,#000 ${Math.max(0, sb - innerHeight * .28)}px,rgba(0,0,0,.55) ${Math.max(1, sb)}px,rgba(0,0,0,.18) ${sb + innerHeight * .14}px,transparent ${sb + innerHeight * .3}px)`;
        cv.style.webkitMaskImage = cv.style.maskImage = m;
        const ab = sec - art.getBoundingClientRect().top;
        const am = `linear-gradient(180deg,#000 0px,#000 ${Math.max(0, ab - innerHeight * .18)}px,transparent ${Math.max(1, ab)}px)`;
        art.style.webkitMaskImage = art.style.maskImage = am;
      }
      dpr = 0.55;
      if (w !== W || h !== H || cv.width !== Math.round(w * dpr)) {
        W = w; H = h;
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        gl.viewport(0, 0, cv.width, cv.height);
      }
      // black mode: no clouds, the glass circles stay and the sunlight bursts out of their opening
      const isDark = dark(), sz = isDark ? 1 : SIZE;
      let ax = +ca.getAttribute('cx'), ay = +ca.getAttribute('cy'), ar = +ca.getAttribute('r') * sz;
      let bx = +cb.getAttribute('cx'), by = +cb.getAttribute('cy'), br = +cb.getAttribute('r') * sz;
      // sky mode: the clouds don't follow the scroll step by step. Once the section settles in view they
      // glide together as one timed animation (and glide apart again if you scroll back up above it).
      let joinP = 1;
      if (!isDark) {
        const secTop = sec.getBoundingClientRect().top, ih = innerHeight;
        // scroll-driven: the clouds come together over a short stretch of scroll (and part again on the way
        // back up), smoothed a touch so it glides instead of stepping
        const raw = Math.min(1, Math.max(0, (-secTop - ih * .15) / (ih * .45)));
        const dtc = Math.min(100, anim.t ? now - anim.t : 16); anim.t = now;
        anim.p += (raw - anim.p) * ((reduce || window.mcLenis) ? 1 : 1 - Math.exp(-dtc / 110));
        if (Math.abs(raw - anim.p) < .001) anim.p = raw;
        joinP = ease(anim.p);
        const R = +ca.getAttribute('r'), mid = (ax + bx) / 2;
        const mobile = innerWidth <= 800;
        const half = mobile ? W * (.27 - .19 * joinP) : R * (0.95 + (0.297 - 0.95) * joinP);
        const center = mobile ? W / 2 : mid;
        ax = center - half; bx = center + half; by = ay;
      }
      if (ar > 0) {
        const dist = Math.hypot(bx - ax, by - ay);
        let k = Math.min(1, Math.max(0, (ar + br - dist) / (ar * 0.9)));
        // Phones: the banks start too close together for the overlap test, so the sun and the button
        // showed before you scrolled. Tie the light to the scroll progress instead.
        if (!isDark && innerWidth <= 800) k = Math.min(k, Math.max(0, (joinP - .45) / .5));
        gl.uniform2f(uRes, W, H); gl.uniform1f(uDpr, dpr);
        gl.uniform1f(uT, reduce ? 0 : now / 1000);
        gl.uniform1f(uK, k * k * (3 - 2 * k));
        gl.uniform3f(uA, ax, ay, ar); gl.uniform3f(uB, bx, by, br);
        if (!isDark) {
          const R0 = +ca.getAttribute('r');
          const mobile = innerWidth <= 800;
          const wA = mobile ? Math.min(R0 * 2.5, W * .76) : R0 * 2.5;
          const offset = mobile ? 0 : R0 * .5;
          bankA.style.width = bankB.style.width = wA.toFixed(1) + 'px';
          bankA.style.transform = `translate(${(ax - offset - wA / 2).toFixed(1)}px, ${(ay - wA * .27).toFixed(1)}px)`;
          bankB.style.transform = `translate(${(bx + offset - wA / 2).toFixed(1)}px, ${(by - wA * .27).toFixed(1)}px)`;
          const gs = R0 * 2.2, kk = k * k * (3 - 2 * k);
          glow.style.width = glow.style.height = gs.toFixed(1) + 'px';
          glow.style.transform = `translate(${((ax + bx) / 2 - gs / 2).toFixed(1)}px, ${((ay + by) / 2 - gs / 2).toFixed(1)}px)`;
          glow.style.opacity = kk.toFixed(3);
          // words fade as the banks close in (same timing as before)
          const lo = 1 - Math.min(1, Math.max(0, (joinP - .45) / .3));
          // puffs sit exactly over each word and drift with a little parallax as the banks travel
          for (const [pf, lb, dir] of [[puffA, labA, 1], [puffB, labB, -1]]) {
            pf.style.width = lb.offsetWidth + 'px'; pf.style.height = lb.offsetHeight + 'px';
            pf.style.setProperty('--par', ((1 - joinP) * dir * -R0 * .14).toFixed(1) + 'px');
          }
          labA.style.opacity = labB.style.opacity = lo.toFixed(3);
          // Reveal clarity arrives with the sun
          if (result) {
            const ro = Math.min(1, Math.max(0, (kk - 0.18) / 0.32));
            result.style.setProperty('opacity', ro.toFixed(3), 'important');
            result.style.setProperty('pointer-events', ro > 0.5 ? 'auto' : 'none', 'important');
          }
        }
        // black mode: Reveal clarity stays hidden until the sky opens up where the circles overlap
        if (isDark && result) {
          const kd = k * k * (3 - 2 * k), ro = Math.min(1, Math.max(0, (kd - 0.3) / 0.45));
          result.style.setProperty('opacity', ro.toFixed(3), 'important');
          result.style.setProperty('pointer-events', ro > 0.5 ? 'auto' : 'none', 'important');
        }
        gl.uniform1f(uDark, 1);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (live) raf = requestAnimationFrame(frame);
    };
    const dark = () => document.documentElement.classList.contains('mc-dark-mode');
    new IntersectionObserver((es) => {
      live = es[0].isIntersecting;
      if (live && !raf) raf = requestAnimationFrame(frame);
    }).observe(st);
  });
})();
