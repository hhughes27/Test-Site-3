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

// ---------- footer: smaller, no bouncing icon, the peeker on the line ----------
const LINE_FRAC = 197 / 251; // where the line sits in footer-peeker.png
const css = document.createElement('style');
css.textContent = `
html body .footer-stage,html body.brand-at-footer .footer-stage{height:auto!important;min-height:0!important}
html body .site-footer,html body.brand-at-footer .site-footer{height:auto!important;min-height:0!important;padding-top:clamp(96px,9vw,130px)!important;padding-bottom:clamp(18px,2vw,28px)!important}
html body .site-footer .mc-footer-easter-trigger{display:none!important}
html body .site-footer .footer-utility{position:relative!important;overflow:visible!important;border-top-color:#fff!important}
.mc-peeker{position:absolute;z-index:3;left:var(--mc-peeker-x,64px);width:clamp(96px,8vw,124px);aspect-ratio:400/251;pointer-events:none;
  top:0;transform:translate(-50%,calc(-${(LINE_FRAC * 100).toFixed(2)}% - .5px))}
.mc-peeker img{display:block;width:100%;height:100%;transform-origin:50% ${(LINE_FRAC * 100).toFixed(2)}%;
  transition:transform .55s cubic-bezier(.34,1.56,.64,1)}
.mc-peeker.is-crushed img{transform:scale(1.22,.14);transition:transform .09s cubic-bezier(.55,0,1,.45)}
.mc-peeker-hit{position:absolute;left:50%;top:${(LINE_FRAC * 100).toFixed(2)}%;width:170%;height:60%;transform:translate(-50%,-92%);overflow:visible;opacity:0}
.mc-peeker-hit path{fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round}
.mc-peeker.is-crushed .mc-peeker-hit{animation:mc-peeker-hit .5s ease-out .05s both}
@keyframes mc-peeker-hit{0%{opacity:0;transform:translate(-50%,-80%) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translate(-50%,-92%) scale(1.15)}}
.site-footer.mc-thud{animation:mc-thud .32s cubic-bezier(.36,.07,.19,.97)}
@keyframes mc-thud{20%{transform:translateY(5px)}45%{transform:translateY(-3px)}70%{transform:translateY(1.5px)}100%{transform:none}}
.mc-anvil-canvas{position:fixed;left:0;top:0;z-index:129;pointer-events:none;display:block;opacity:0;transition:opacity .2s ease;will-change:transform;mix-blend-mode:difference}
.mc-anvil-canvas.is-dropped{mix-blend-mode:normal}
body.mc-anvil-ready .mc-anvil-canvas{opacity:1}
body.mc-anvil-ready .mc-static-header-logo>img{opacity:0!important}
@media (prefers-reduced-motion:reduce){.mc-peeker img,.site-footer.mc-thud{transition:none;animation:none}}`;
document.head.append(css);

let peeker = null;
if (line) {
  peeker = document.createElement('div');
  peeker.className = 'mc-peeker';
  peeker.setAttribute('aria-hidden', 'true');
  peeker.innerHTML = '<img alt="" src="assets/brand/footer-peeker.png?v=1"/>'
    + '<svg class="mc-peeker-hit" viewBox="0 0 200 60"><path d="M30 50 L8 40M34 38 L14 22M42 30 L32 8M170 50 L192 40M166 38 L186 22M158 30 L168 8"/></svg>';
  line.append(peeker);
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
  const pathAt = (sy) => {
    const a = smooth(sy / TURN);
    const yA = y0 + DROP * a;
    return {
      turn: a,
      x: x0,
      y: yA,
      w: smallW(),
    };
  };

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
    footer.classList.remove('mc-thud'); void footer.offsetWidth; footer.classList.add('mc-thud');
  };
  const unland = () => { peeker?.classList.remove('is-crushed'); };

  const frame = (now) => {
    raf = 0;
    if (!root) return;
    const sy = scrollY;
    let s;
    if (mode === 'path') {
      s = pathAt(sy);
      if (sy >= T && peeker) { mode = 'fall'; t0 = now; from = s; }
    }
    if (mode === 'fall') {
      const to = landing(from.w);
      const dist = Math.max(1, to.y - from.y);
      const dur = clamp(Math.sqrt(dist) * 26, 260, 620); // longer drop, longer fall
      const p = clamp((now - t0) / dur);
      const g = p * p; // gravity
      s = { turn: 1, x: lerp(from.x, to.x, smooth(p)), y: lerp(from.y, to.y, g), w: from.w };
      if (p >= 1) { mode = 'landed'; land(); }
    } else if (mode === 'landed') {
      s = { turn: 1, ...landing(bigW()) };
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
    if (mode === 'fall' || mode === 'rise' || tinting) raf = requestAnimationFrame(frame);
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
