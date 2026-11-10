// The falling MC emblem.
// - "Modern Climate" stays fixed at the top left. The MC emblem beside it drops a little and turns
//   into the 3D anvil over the first ~3 scroll steps.
// - Scrolling on, the anvil drifts toward the middle of the screen and grows.
// - When the "Modern Climate" wordmark reaches the top of "Let's clear the air", the anvil falls
//   onto the little guy peeking over the footer line and flattens him. Scroll back up and it lifts off.
// Model: assets/3d/modern-climate-logo-base-transition.glb (same one the hidden 515 story uses).
import * as THREE from 'three';
import { GLTFLoader } from './assets/3d/vendor/GLTFLoader.js';

const link = document.querySelector('.mc-static-header-logo');
const img = link?.querySelector(':scope > img');
const word = link?.querySelector(':scope > span');
const clearAir = document.querySelector('#clear-air, .clear-air-section');
const footer = document.querySelector('.site-footer');
const line = footer?.querySelector('.footer-utility');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

// ---------- footer: smaller, no bouncing icon, the peeking guy on the line ----------
// The guy is a rig of separate parts (head, pupils, nose, two gripping hands, a pointing hand,
// two "hurt" arms) so each can move on its own. Drawing is a stand-in: swap the SVG parts (or a
// Lottie with the same states) for the final character without touching the logic.
// States:  idle   looks left, right, down at "Get in touch", then points at it (loops)
//          .is-crushed  hit by the anvil: shoved down behind the bar, only his arms stick up and flail
//          (class removed)  arms drop, head pops back up
const LINE_FRAC = 197 / 251; // where the footer line sits in the rig's 400 x 251 box
const css = document.createElement('style');
css.textContent = `
html body .footer-stage,html body.brand-at-footer .footer-stage{height:auto!important;min-height:0!important}
html body .site-footer,html body.brand-at-footer .site-footer{height:auto!important;min-height:0!important;padding-top:clamp(96px,9vw,130px)!important;padding-bottom:clamp(18px,2vw,28px)!important}
html body .site-footer .mc-footer-easter-trigger{display:none!important}
html body .site-footer .footer-utility{position:relative!important;overflow:visible!important;border-top-color:#fff!important}
.mc-peeker{position:absolute;z-index:3;left:var(--mc-peeker-x,64px);width:clamp(104px,8.6vw,132px);aspect-ratio:400/251;pointer-events:none;
  top:0;transform:translate(-50%,calc(-${(LINE_FRAC * 100).toFixed(2)}% - .5px));--pk-bg:#2463ff}
.mc-peeker svg.pk{display:block;width:100%;height:100%;overflow:visible}
.pk .ln{fill:var(--pk-bg);stroke:#fff;stroke-width:6;stroke-linejoin:round;stroke-linecap:round}
.pk .ln-o{fill:none;stroke:#fff;stroke-width:8;stroke-linecap:round}
.pk .ink{fill:#fff}
.pk *{transform-box:view-box}
/* idle loop: look left, right, down at the sign, point */
.pk-eyes{animation:pk-look 7s cubic-bezier(.45,0,.2,1) infinite}
@keyframes pk-look{0%,8%{transform:none}14%,26%{transform:translate(-9px,1px)}32%,44%{transform:translate(10px,-1px)}50%,80%{transform:translate(4px,9px)}86%,100%{transform:none}}
.pk-head{transform-origin:205px 197px;animation:pk-nod 7s cubic-bezier(.45,0,.2,1) infinite;
  transition:transform .55s cubic-bezier(.34,1.56,.64,1) .2s}
@keyframes pk-nod{0%,8%{rotate:0deg}14%,26%{rotate:-4deg}32%,44%{rotate:4deg}50%,80%{rotate:2deg}86%,100%{rotate:0deg}}
.pk-grip-r{animation:pk-grip 7s steps(1,end) infinite}
.pk-point{opacity:0;animation:pk-pointing 7s steps(1,end) infinite}
@keyframes pk-grip{0%,55%{opacity:1}56%,79%{opacity:0}80%,100%{opacity:1}}
@keyframes pk-pointing{0%,55%{opacity:0}56%,79%{opacity:1}80%,100%{opacity:0}}
.pk-point-arm{transform-origin:300px 196px;transform:rotate(var(--pk-angle,60deg));animation:pk-jab 7s ease-in-out infinite}
@keyframes pk-jab{0%,58%{translate:0 0}62%{translate:4px 3px}66%{translate:0 0}70%{translate:4px 3px}74%,100%{translate:0 0}}
.pk-hands{transition:transform .5s cubic-bezier(.34,1.56,.64,1) .25s,opacity .3s ease .25s}
.pk-arms{transform:translateY(170px);transition:transform .26s cubic-bezier(.55,0,1,.45) 0s}
.pk-arm{transform-origin:0 0}
/* hit */
.is-crushed .pk-head{transform:translateY(185px) scale(1.08,.86);animation:none;transition:transform .24s cubic-bezier(.55,0,1,.45) 0s}
.is-crushed .pk-eyes,.is-crushed .pk-grip-r,.is-crushed .pk-point,.is-crushed .pk-point-arm{animation:none}
.is-crushed .pk-point{opacity:0}
.is-crushed .pk-hands{transform:translateY(40px);opacity:0;transition:transform .2s cubic-bezier(.55,0,1,.45) 0s,opacity .12s ease .08s}
.is-crushed .pk-arms{transform:none;transition:transform .42s cubic-bezier(.34,1.56,.64,1) .26s}
.is-crushed .pk-arm-l{animation:pk-flail-l .46s ease-in-out .6s infinite alternate}
.is-crushed .pk-arm-r{animation:pk-flail-r .42s ease-in-out .64s infinite alternate}
@keyframes pk-flail-l{from{rotate:-24deg}to{rotate:-4deg}}
@keyframes pk-flail-r{from{rotate:22deg}to{rotate:2deg}}
.is-crushed .pk-wave{animation:pk-wave .22s ease-in-out .6s infinite alternate}
@keyframes pk-wave{from{rotate:-14deg}to{rotate:14deg}}
.mc-peeker-hit{position:absolute;left:50%;top:${(LINE_FRAC * 100).toFixed(2)}%;width:150%;height:55%;transform:translate(-50%,-92%);overflow:visible;opacity:0}
.mc-peeker-hit path{fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round}
.mc-peeker.is-crushed .mc-peeker-hit{animation:mc-peeker-hit .45s ease-out .02s both}
@keyframes mc-peeker-hit{0%{opacity:0;transform:translate(-50%,-80%) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translate(-50%,-92%) scale(1.15)}}
.site-footer.mc-thud{animation:mc-thud .34s cubic-bezier(.36,.07,.19,.97)}
@keyframes mc-thud{20%{transform:translateY(6px)}45%{transform:translateY(-3px)}70%{transform:translateY(1.5px)}100%{transform:none}}
.mc-anvil-canvas{position:fixed;left:0;top:0;z-index:129;pointer-events:none;display:block;opacity:0;transition:opacity .2s ease;will-change:transform;mix-blend-mode:difference;transform-origin:50% var(--anvil-foot,50%)}
.mc-anvil-canvas.is-dropped{mix-blend-mode:normal}
.mc-anvil-canvas.is-thud{animation:anvil-squash .3s cubic-bezier(.3,.7,.4,1)}
@keyframes anvil-squash{0%{scale:1 1}22%{scale:1.1 .82}55%{scale:.97 1.05}100%{scale:1 1}}
body.mc-anvil-ready .mc-anvil-canvas{opacity:1}
body.mc-anvil-ready .mc-static-header-logo>img{opacity:0!important}
@media (prefers-reduced-motion:reduce){.pk *,.site-footer.mc-thud,.mc-anvil-canvas{animation:none!important;transition:none!important}}`;
document.head.append(css);

const RIG = `<svg class="pk" viewBox="0 0 400 251" aria-hidden="true">
<defs><clipPath id="pk-above"><rect x="-200" y="-300" width="800" height="497"/></clipPath></defs>
<g clip-path="url(#pk-above)">
  <g class="pk-arms">
    <g transform="translate(150 262)"><g class="pk-arm pk-arm-l">
      <path class="ln" d="M-13 0 L-13 -118 Q-13 -130 0 -130 Q13 -130 13 -118 L13 0 Z"/>
      <g class="pk-wave" style="transform-origin:0 -128px"><path class="ln" d="M-20 -126 Q-28 -150 -16 -160 L-14 -176 Q-12 -186 -4 -180 L-3 -164 L0 -182 Q4 -192 10 -182 L8 -162 L14 -174 Q20 -182 24 -172 L18 -150 Q22 -132 8 -124 Z"/></g>
    </g></g>
    <g transform="translate(262 262)"><g class="pk-arm pk-arm-r">
      <path class="ln" d="M-13 0 L-13 -118 Q-13 -130 0 -130 Q13 -130 13 -118 L13 0 Z"/>
      <g class="pk-wave" style="transform-origin:0 -128px"><path class="ln" d="M20 -126 Q28 -150 16 -160 L14 -176 Q12 -186 4 -180 L3 -164 L0 -182 Q-4 -192 -10 -182 L-8 -162 L-14 -174 Q-20 -182 -24 -172 L-18 -150 Q-22 -132 -8 -124 Z"/></g>
    </g></g>
  </g>
  <g class="pk-head">
    <path class="ln-o" d="M112 132 C 100 64, 196 26, 276 36 C 318 42, 334 62, 326 90"/>
    <path class="ink" d="M326 22 l4 12 l12 -4 l-9 9 l9 9 l-12 -4 l-4 12 l-4 -12 l-12 4 l9 -9 l-9 -9 l12 4 z"/>
    <circle class="ln" cx="205" cy="168" r="84"/>
    <ellipse class="ln" cx="178" cy="150" rx="25" ry="31"/>
    <ellipse class="ln" cx="236" cy="146" rx="25" ry="31"/>
    <g class="pk-eyes"><ellipse class="ink" cx="182" cy="156" rx="10" ry="14"/><ellipse class="ink" cx="240" cy="152" rx="10" ry="14"/></g>
    <circle class="ln" cx="210" cy="185" r="13"/>
  </g>
</g>
<g class="pk-hands">
  <g class="pk-grip-l"><rect class="ln" x="58" y="176" width="25" height="44" rx="12.5"/><rect class="ln" x="84" y="172" width="25" height="48" rx="12.5"/><rect class="ln" x="110" y="176" width="25" height="44" rx="12.5"/></g>
  <g class="pk-grip-r"><rect class="ln" x="268" y="176" width="25" height="44" rx="12.5"/><rect class="ln" x="294" y="172" width="25" height="48" rx="12.5"/><rect class="ln" x="320" y="176" width="25" height="44" rx="12.5"/></g>
  <g class="pk-point"><g class="pk-point-arm">
    <rect class="ln" x="276" y="180" width="40" height="34" rx="16"/>
    <rect class="ln" x="306" y="186" width="62" height="17" rx="8.5"/>
    <rect class="ln" x="300" y="200" width="24" height="15" rx="7.5"/>
  </g></g>
</g>
</svg>`;

let peeker = null;
if (line) {
  peeker = document.createElement('div');
  peeker.className = 'mc-peeker';
  peeker.setAttribute('aria-hidden', 'true');
  peeker.innerHTML = RIG + '<svg class="mc-peeker-hit" viewBox="0 0 200 60"><path d="M30 50 L8 40M34 38 L14 22M42 30 L32 8M170 50 L192 40M166 38 L186 22M158 30 L168 8"/></svg>';
  line.append(peeker);
  // the pointing hand aims at the "Get in touch" heading
  const sign = footer.querySelector('.footer-contact h3, .footer-contact strong, .footer-contact');
  const aim = () => {
    if (!sign) return;
    const pr = peeker.getBoundingClientRect(), sr = sign.getBoundingClientRect();
    if (!pr.width) return;
    const u = pr.width / 400;
    const hx = pr.left + 300 * u, hy = pr.top + 196 * u;
    const tx = sr.left + Math.min(sr.width, 140) / 2, ty = sr.top + sr.height / 2;
    const a = Math.atan2(ty - hy, tx - hx) * 180 / Math.PI;
    peeker.style.setProperty('--pk-angle', Math.max(-20, Math.min(110, a)).toFixed(1) + 'deg');
    const bg = getComputedStyle(footer).backgroundColor;
    if (bg && !/rgba?\(0, 0, 0, 0\)/.test(bg)) peeker.style.setProperty('--pk-bg', bg);
  };
  addEventListener('resize', aim, { passive: true });
  addEventListener('load', aim);
  new IntersectionObserver((es) => { if (es[0].isIntersecting) aim(); peeker.style.setProperty('--pk-run', es[0].isIntersecting ? 'running' : 'paused'); }).observe(footer);
  aim();
}

// ---------- the anvil ----------
if (link && img && !reduce) {
  const canvas = document.createElement('canvas');
  canvas.className = 'mc-anvil-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 2000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-150, 190, 250); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, .9); rim.position.set(190, -40, -100); scene.add(rim);

  const qIdentity = new THREE.Quaternion();
  const qRoll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), THREE.MathUtils.degToRad(-90));
  const qTilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(-68));
  const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(7));
  const qFinal = qYaw.clone().multiply(qTilt).multiply(qRoll);

  let root, connectorFill, base, startBox, endBox, sH, eW, eH, c0, c1;
  // layout numbers (viewport px)
  let x0 = 0, y0 = 0, markH = 54, S = 300, T = 1e9, TURN = 300;
  const DROP = 64;
  // state
  let mode = 'path', t0 = 0, from = null, raf = 0;
  // colour: white over dark sections, dark steel over light ones (the sky included), eased between
  const meshes = [];
  const WHITE = new THREE.Color(0xffffff), STEEL = new THREE.Color(0x3b3d40);
  const tint = new THREE.Color(0xffffff);
  let tintGoal = WHITE;
  const lightBehind = (x, y) => {
    let el = document.elementFromPoint(clamp(x, 0, innerWidth - 1), clamp(y, 0, innerHeight - 1));
    for (; el && el !== document.documentElement; el = el.parentElement) {
      if (el.matches('.clear-air-section')) return true;
      if (el.matches('.hero, .site-footer')) return false;
      const c = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      if (c && (c.length < 4 || +c[3] > .5)) return (.2126 * c[0] + .7152 * c[1] + .0722 * c[2]) / 255 > .55;
    }
    return false;
  };

  const reveal = (source) => {
    const m = source.clone();
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uReveal = { value: 0 };
      m.userData.revealShader = shader;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vRevealLocal;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRevealLocal=position;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vRevealLocal;\nuniform float uReveal;')
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat diagonal=vRevealLocal.x-vRevealLocal.y;\nfloat inward=140.0*uReveal;\nif(!(diagonal<=(-140.0+inward)||diagonal>=(140.0-inward))) discard;');
    };
    m.customProgramCacheKey = () => 'mc-anvil-connector-v2';
    return m;
  };

  const peekerW = () => (peeker ? peeker.getBoundingClientRect().width : 160);
  // the anvil keeps the emblem's footprint the whole way down
  const smallW = () => Math.max(40, markH * 1.05);
  const bigW = smallW;

  const layout = () => {
    const r = img.getBoundingClientRect();
    if (!r.height) return;
    markH = r.height;
    x0 = r.left + r.width / 2;
    y0 = r.top + r.height / 2;
    S = Math.ceil(Math.max(markH * 3, bigW() * 1.6));
    if (peeker && line) {
      const lr = line.getBoundingClientRect(), pw = peeker.getBoundingClientRect().width;
      const cx = Math.max(x0, lr.left + pw / 2) - lr.left;
      line.style.setProperty('--mc-peeker-x', cx.toFixed(1) + 'px');
    }
    canvas.style.width = canvas.style.height = S + 'px';
    renderer.setSize(S, S, false);
    // trigger: the wordmark reaches the top of "Let's clear the air" (or the footer line comes into view, whichever is later)
    const top = (el) => el.getBoundingClientRect().top + scrollY;
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    const wordTop = (word || link).getBoundingClientRect().top;
    let trig = clearAir ? top(clearAir) - wordTop : maxScroll;
    if (line) trig = Math.max(trig, top(line) - innerHeight * .88);
    T = Math.min(trig, maxScroll - 4);
    TURN = Math.min(320, innerHeight * .4);
  };

  // where the anvil sits on the footer line (viewport px), for a given size
  const landing = (w) => {
    const pr = peeker.getBoundingClientRect();
    const lineY = pr.top + pr.height * LINE_FRAC;
    const k = w / eW;
    return { x: pr.left + pr.width / 2, y: lineY - (eH / 2) * k + 3, w };
  };

  // shape on the scroll path
  // after the turn it keeps sinking down the side of the screen as you scroll, ending about
  // two thirds of the way down when the fall triggers
  const pathAt = (sy) => {
    const a = smooth(sy / TURN);
    const yA = y0 + DROP * a;
    const b = clamp((sy - TURN) / Math.max(1, T - TURN));
    const sink = 1 - Math.pow(1 - b, 1.6);
    return {
      turn: a,
      x: x0,
      y: lerp(yA, innerHeight * .64, sink),
      w: smallW(),
    };
  };
  // scroll speed pushes it further down for a moment (it feels heavier than the page), then it settles
  let lastY = scrollY, lastT = 0, vel = 0, lead = 0;

  const render = (s) => {
    const turn = s.turn;
    // size: px per model unit, from the flat mark's height to the anvil's width
    const k = lerp(markH / sH, s.w / eW, turn) * (1 - .08 * Math.sin(turn * Math.PI));
    root.quaternion.slerpQuaternions(qIdentity, qFinal, turn);
    const rv = smooth((turn - .3) / .3), grow = smooth((turn - .62) / .3);
    connectorFill.visible = rv > .001;
    const sh = connectorFill.material.userData.revealShader;
    if (sh) sh.uniforms.uReveal.value = rv;
    base.visible = rv >= .999 && grow > .001;
    base.scale.z = Math.max(.001, grow);
    const half = (S / 2) / k;
    camera.left = -half; camera.right = half; camera.top = half; camera.bottom = -half;
    const c = c0.clone().lerp(c1, turn);
    camera.position.set(c.x, c.y, 600); camera.lookAt(c.x, c.y, 0);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    canvas.style.transform = `translate3d(${(s.x - S / 2).toFixed(1)}px,${(s.y - S / 2).toFixed(1)}px,0)`;
  };

  const land = () => {
    if (!peeker) return;
    peeker.classList.add('is-crushed');
    const k = bigW() / eW;
    canvas.style.setProperty('--anvil-foot', (S / 2 + (eH / 2) * k).toFixed(1) + 'px');
    canvas.classList.remove('is-thud'); void canvas.offsetWidth; canvas.classList.add('is-thud');
    footer.classList.remove('mc-thud'); void footer.offsetWidth; footer.classList.add('mc-thud');
  };
  const unland = () => { peeker?.classList.remove('is-crushed'); };

  const frame = (now) => {
    raf = 0;
    if (!root) return;
    const sy = scrollY;
    const dt = lastT ? Math.min(64, now - lastT) : 16;
    lastT = now;
    const v = dt > 0 ? (sy - lastY) / dt : 0; // px per ms
    lastY = sy;
    vel = vel * .75 + v * .25;
    const want = clamp(vel * 70, -40, Math.min(120, innerHeight * .14));
    lead += (want - lead) * .14;
    if (Math.abs(lead) < .2 && Math.abs(vel) < .002) { lead = 0; vel = 0; }
    let s;
    if (mode === 'path') {
      s = pathAt(sy);
      s.y = Math.min(innerHeight - 40, s.y + lead * smooth(s.turn));
      if (sy >= T && peeker) { mode = 'fall'; t0 = now; from = s; }
    }
    if (mode === 'fall') {
      const to = landing(from.w);
      const dist = Math.max(1, to.y - from.y);
      const dur = clamp(Math.sqrt(dist) * 26, 260, 620); // longer drop, longer fall
      const p = clamp((now - t0) / dur);
      const g = p * p; // gravity
      s = { turn: 1, x: lerp(from.x, to.x, smooth(p)), y: lerp(from.y, to.y, g), w: from.w };
      if (p >= 1) { mode = 'landed'; t0 = now; land(); }
    } else if (mode === 'landed') {
      s = { turn: 1, ...landing(bigW()) };
      // one small bounce after the hit
      const q = (now - t0) / 380;
      if (q < 1) s.y -= Math.sin(q * Math.PI) * 14 * (1 - q);
    } else if (mode === 'rise') {
      const p = clamp((now - t0) / 420);
      const e = 1 - Math.pow(1 - p, 3);
      const to = pathAt(sy);
      s = { turn: lerp(1, to.turn, e), x: lerp(from.x, to.x, e), y: lerp(from.y, to.y, e), w: lerp(from.w, to.w, e) };
      if (p >= 1) mode = 'path';
    }
    if ((mode === 'fall' || mode === 'landed') && sy < T - 80) {
      mode = 'rise'; t0 = now; from = s; unland();
    }
    // keep the colour picked at the top of the fall until the anvil lifts off again
    // white like the logo; on the scroll path it blends like the wordmark does
    tintGoal = WHITE; void lightBehind; void STEEL;
    canvas.classList.toggle('is-dropped', mode === 'fall' || mode === 'landed');
    tint.lerp(tintGoal, .2);
    const tinting = Math.abs(tint.r - tintGoal.r) > .004;
    if (!tinting) tint.copy(tintGoal);
    // flat white while it is still the emblem (like the SVG mark), shading comes in as it turns
    const glow = .18 + .82 * (1 - smooth(s.turn / .6));
    for (const m of meshes) { m.color.copy(tint); if (m.emissive) { m.emissive.setRGB(1, 1, 1); m.emissiveIntensity = glow; } }
    render(s);
    const bouncing = mode === 'landed' && now - t0 < 400;
    if (mode === 'fall' || mode === 'rise' || tinting || bouncing || lead !== 0) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  new GLTFLoader().load('./assets/3d/modern-climate-logo-base-transition.glb', (gltf) => {
    scene.add(gltf.scene);
    root = gltf.scene.getObjectByName('ROTATION_ROOT');
    const normalLogo = gltf.scene.getObjectByName('NORMAL_LOGO_EXACT');
    connectorFill = gltf.scene.getObjectByName('CONNECTOR_FILL_EXACT');
    base = gltf.scene.getObjectByName('HIDDEN_BASE_ONLY');
    if (!root || !normalLogo || !connectorFill || !base) return;
    for (const tgt of [normalLogo, connectorFill, base]) {
      tgt.traverse((o) => {
        if (!o.isMesh) return;
        o.material = o.material.clone();
        if (o.material.color) { o.material.color.set(0xffffff); meshes.push(o.material); }
        if ('metalness' in o.material) o.material.metalness = 0.05;
        if ('roughness' in o.material) o.material.roughness = 0.7;
        if (o.material.emissive) { o.material.emissive.set(0x000000); o.material.emissiveIntensity = 0; }
      });
    }
    if (connectorFill.isMesh) { const i = meshes.indexOf(connectorFill.material); connectorFill.material = reveal(connectorFill.material); if (i > -1) meshes[i] = connectorFill.material; }
    root.quaternion.identity(); gltf.scene.updateMatrixWorld(true);
    startBox = new THREE.Box3().setFromObject(normalLogo);
    root.quaternion.copy(qFinal); base.scale.z = 1; base.visible = true; connectorFill.visible = true;
    gltf.scene.updateMatrixWorld(true);
    endBox = new THREE.Box3().setFromObject(root);
    root.quaternion.identity(); connectorFill.visible = false; base.visible = false;
    sH = startBox.max.y - startBox.min.y;
    eW = endBox.max.x - endBox.min.x; eH = endBox.max.y - endBox.min.y;
    c0 = startBox.getCenter(new THREE.Vector3()); c1 = endBox.getCenter(new THREE.Vector3());
    layout();
    if (scrollY >= T && peeker) { mode = 'landed'; peeker.classList.add('is-crushed'); }
    frame(performance.now());
    document.body.classList.add('mc-anvil-ready');
  });

  addEventListener('scroll', kick, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(); kick(); }, 120); }, { passive: true });
  addEventListener('load', () => { layout(); kick(); });
  (document.fonts?.ready || Promise.resolve()).then(() => { layout(); kick(); });
  new ResizeObserver(() => { layout(); kick(); }).observe(document.body);
}
