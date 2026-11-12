// Modern Climate Supply / Upload 41: earlier-angle continuous silhouette morph
// Opening state = fully formed detailed anvil. Scrolling up reverses the side-view
// transition to the original MC emblem. No source iron textures in this version.
import * as THREE from 'three';
import { GLTFLoader } from '../assets/3d/vendor/GLTFLoader.js';
import { mcNeutralize, mcEase } from '../assets/3d/mc-anvil-handoff.js';
import { createAnvilMorphOverlay } from '../assets/3d/mc-anvil-early-morph.js';
import { makeFinalAnvil } from '../assets/3d/mc-anvil-final-model.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
document.body.classList.toggle('is-overlay', params.get('overlay') === '1');
try { history.scrollRestoration = 'manual'; } catch (_) { /* iframe */ }

document.querySelectorAll('[data-close-supply]').forEach((button) => {
  button.addEventListener('click', () => {
    if (window.parent !== window) window.parent.postMessage('close-mc-supply', location.origin);
    else location.href = '../#contact';
  });
});

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = mcEase;
const lerp = (a, b, t) => a + (b - a) * t;
const hero = document.querySelector('.supply-hero');
const canvas = document.querySelector('.hero-anvil');
const morph = canvas ? createAnvilMorphOverlay(canvas,'../assets/3d/mc-anvil-early-angle-atlas.webp?v=41') : null;

if (hero && canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 4000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6f7583, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.25); key.position.set(-160, 220, 260); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.95); rim.position.set(220, -60, -120); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xe2edff, 0.45); fill.position.set(200, 80, 200); scene.add(fill);

  const qIdentity = new THREE.Quaternion();
  const qRoll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), THREE.MathUtils.degToRad(-90));
  const qTilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(-68));
  const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(7));
  const qFinal = qYaw.clone().multiply(qTilt).multiply(qRoll);
  const axisY = new THREE.Vector3(0, 1, 0);
  const spinQ = new THREE.Quaternion();

  let root, connector, base, normal, startHeight, endWidth, endHeight, c0, c1, endBox;
  let detail = null, oldMaterials = [], oldReady = false, detailReady = false;
  let pendingEntry = true, entryPlaced = false, hasUserInput = false;
  let raf = 0, entryRaf = 0;

  function progress() {
    const r = hero.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - innerHeight));
  }

  function draw() {
    raf = 0;
    if (!root || !startHeight || !endBox) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w < 2 || h < 2) return;
    if (canvas.width !== Math.round(w * renderer.getPixelRatio()) ||
        canvas.height !== Math.round(h * renderer.getPixelRatio())) renderer.setSize(w, h, false);

    // While the parent dialog is still revealing the iframe, show the final anvil,
    // not the untransformed emblem. The actual scroll position takes over on entry.
    const p = reduceMotion ? 1 : (pendingEntry && !hasUserInput ? 1 : progress());
    const turn = smooth(p / .69);
    const spin = THREE.MathUtils.degToRad(21 * smooth((p - .60) / .12));
    root.quaternion.slerpQuaternions(qIdentity, qFinal, turn);
    spinQ.setFromAxisAngle(axisY, spin);
    root.quaternion.premultiply(spinQ);

    const reveal = smooth((turn - .3) / .3);
    const grow = smooth((turn - .62) / .3);
    connector.visible = reveal > .001;
    connector.traverse((o) => { if (o.isMesh && o.material.userData.mcAnvil) o.material.userData.mcAnvil.reveal.value = reveal; });
    base.visible = reveal >= .999 && grow > .001;
    base.scale.z = Math.max(.001, grow);

    const kMark = (h * .50) / startHeight;
    const kAnvil = Math.min((w * .67) / endWidth, (h * .61) / endHeight);
    const k = lerp(kMark, kAnvil, turn);
    camera.left = -w/2/k; camera.right = w/2/k;
    camera.top = h/2/k; camera.bottom = -h/2/k;
    const center = c0.clone().lerp(c1, turn);
    camera.position.set(center.x, center.y - (h*.04)/k, 1200);
    camera.lookAt(center.x, center.y - (h*.04)/k, 0);
    camera.updateProjectionMatrix();

    // Stage 1 stays the existing exact MC-emblem rotation. At the earlier
    // anvil angle, one matched continuous silhouette resolves into the new
    // detailed model; the old model is NEVER visible underneath a small one.
    const cutIn=.67, cutOut=.98;
    if (detail && morph && morph.ready && p>=cutIn && p<cutOut) {
      root.visible=false;
      detail.mount.visible=false;
      morph.draw((p-cutIn)/(cutOut-cutIn),w*.5,h*.46,
                 endWidth*k,endHeight*k);
    } else {
      morph?.hide();
      const finished=Boolean(detail && morph?.ready && p>=cutOut);
      root.visible=!finished;
      root.scale.setScalar(1);
      root.position.set(0,0,0);
      if (detail) {
        detail.mount.visible=finished;
        detail.mount.scale.setScalar(detail.scale);
        detail.mount.position.copy(detail.center);
        detail.mount.rotation.set(0,0,0);
      }
    }
    renderer.render(scene, camera);
    if (detailReady && !document.body.classList.contains('mc-anvil-ready')) {
      document.body.classList.add('mc-anvil-ready');
    }
  }
  const requestDraw = () => { if (!raf) raf = requestAnimationFrame(draw); };
  morph?.overlay.addEventListener('mc-ready',requestDraw);

  // A hidden dialog can load its iframe with a zero-size canvas. Initializing
  // scroll at that moment did nothing in v37, leaving the emblem on screen.
  // Retry only when visible and both models are ready, and again on dialog open.
  function setEntryPosition() {
    entryRaf = 0;
    if (!pendingEntry || hasUserInput) return;
    const r = hero.getBoundingClientRect();
    if (canvas.clientWidth < 100 || canvas.clientHeight < 100 || r.height < innerHeight * 1.1) return;
    const run = Math.max(1, r.height - innerHeight);
    const dest = scrollY + r.top + run * .985;
    window.scrollTo({top: dest, behavior: 'auto'});
    requestAnimationFrame(() => {
      if (progress() > .88) {
        pendingEntry = false;
        entryPlaced = true;
      }
      requestDraw();
    });
  }
  const scheduleEntry = () => { if (!entryRaf) entryRaf = requestAnimationFrame(setEntryPosition); };
  const markInput = () => {
    // If the popup was hidden when loaded, ensure its starting scroll location
    // is set before consuming the visitor's first reverse-scroll gesture.
    if (!entryPlaced) setEntryPosition();
    if (!entryPlaced) return;
    hasUserInput = true;
    pendingEntry = false;
  };
  addEventListener('wheel', markInput, { passive: true });
  addEventListener('touchstart', markInput, { passive: true });
  addEventListener('keydown', markInput, { passive: true });
  addEventListener('message', (event) => {
    if (event.origin !== location.origin || !event.data || event.data.type !== 'mc-supply-show') return;
    // Each popup entry should open on the *finished* 3D object, even on revisit.
    hasUserInput = false; pendingEntry = true; entryPlaced = false;
    scheduleEntry(); requestDraw();
  });

  const loader = new GLTFLoader();
  loader.load('../assets/3d/modern-climate-logo-base-transition.glb', (gltf) => {
    scene.add(gltf.scene);
    root = gltf.scene.getObjectByName('ROTATION_ROOT');
    normal = gltf.scene.getObjectByName('NORMAL_LOGO_EXACT');
    connector = gltf.scene.getObjectByName('CONNECTOR_FILL_EXACT');
    base = gltf.scene.getObjectByName('HIDDEN_BASE_ONLY');
    if (!root || !normal || !connector || !base) {
      console.warn('[MC Supply] Original 3D model has missing nodes'); return;
    }
    oldMaterials = [
      ...mcNeutralize(normal),
      ...mcNeutralize(connector, {connector:true}),
      ...mcNeutralize(base),
    ];
    root.quaternion.identity(); gltf.scene.updateMatrixWorld(true);
    const startBox = new THREE.Box3().setFromObject(normal, true);
    root.quaternion.copy(qFinal);
    spinQ.setFromAxisAngle(axisY, THREE.MathUtils.degToRad(21));
    root.quaternion.premultiply(spinQ);
    connector.visible = true; base.visible = true; base.scale.z = 1;
    gltf.scene.updateMatrixWorld(true);
    endBox = new THREE.Box3().setFromObject(root, true);
    root.quaternion.identity(); connector.visible = false; base.visible = false;
    startHeight = startBox.getSize(new THREE.Vector3()).y;
    endWidth = endBox.getSize(new THREE.Vector3()).x;
    endHeight = endBox.getSize(new THREE.Vector3()).y;
    c0 = startBox.getCenter(new THREE.Vector3());
    c1 = endBox.getCenter(new THREE.Vector3());
    oldReady = true;
    requestDraw(); scheduleEntry();

    loader.load('../assets/3d/mc-anvil-high-detail.glb?v=41', (g) => {
      detail = makeFinalAnvil(g.scene, endBox);
      scene.add(detail.mount);
      detailReady = true;
      requestDraw(); scheduleEntry();
    }, undefined, (error) => {
      // Still show the original anvil if the Meshy file cannot load.
      console.warn('[MC Supply] High-detail anvil could not load', error);
      detailReady = true; requestDraw(); scheduleEntry();
    });
  }, undefined, (error) => console.warn('[MC Supply] Original emblem failed to load', error));

  addEventListener('scroll', requestDraw, {passive:true});
  addEventListener('resize', () => { scheduleEntry(); requestDraw(); }, {passive:true});
  new ResizeObserver(() => { scheduleEntry(); requestDraw(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) {scheduleEntry(); requestDraw();} });
  addEventListener('pageshow', () => {scheduleEntry(); requestDraw();});
}
