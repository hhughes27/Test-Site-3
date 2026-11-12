// MC Supply / Merch Drop 001
// The hero is a tall scroll track with a pinned stage: as you scroll through it, the Modern Climate
// emblem (the same 3D model the site header uses) turns into the anvil, then keeps a slow turn.
import * as THREE from 'three';
import { GLTFLoader } from '../assets/3d/vendor/GLTFLoader.js';
import { ironify, setIron, setReveal, studioEnvironment } from '../assets/3d/mc-iron.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
document.body.classList.toggle('is-overlay', params.get('overlay') === '1');

document.querySelectorAll('[data-close-supply]').forEach((button) => {
  button.addEventListener('click', () => {
    if (window.parent !== window) window.parent.postMessage('close-mc-supply', location.origin);
    else location.href = '../#contact';
  });
});

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

const hero = document.querySelector('.supply-hero');
const canvas = document.querySelector('.hero-anvil');
if (hero && canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(renderer);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 4000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6f6a60, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(-160, 220, 260); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.2); rim.position.set(220, -60, -120); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffffff, .6); fill.position.set(200, 80, 200); scene.add(fill);

  // same turn as the header: roll, tilt and a little yaw take the flat mark to the anvil's side view
  const qIdentity = new THREE.Quaternion();
  const qRoll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), THREE.MathUtils.degToRad(-90));
  const qTilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(-68));
  const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(7));
  const qFinal = qYaw.clone().multiply(qTilt).multiply(qRoll);
  const yAxis = new THREE.Vector3(0, 1, 0);

  let root, connectorFill, base, sH, eW, eH, c0, c1, raf = 0;
  let detailRoot = null;
  const detailMats = [];
  let oldReady = false, detailReady = false, initialized = false;
  const meshes = [];

  const progress = () => {
    const r = hero.getBoundingClientRect();
    const run = Math.max(1, r.height - innerHeight);
    return clamp(-r.top / run);
  };

  const draw = () => {
    raf = 0;
    if (!root) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * renderer.getPixelRatio())) renderer.setSize(w, h, false);
    const p = reduceMotion ? 1 : progress();
    // On entry we start near p=1 (fully detailed anvil). Scroll UP to undo the transition.
    const turn = smooth(p / .7);
    const spin = THREE.MathUtils.degToRad(-14 * smooth((p - .62) / .38));
    root.quaternion.slerpQuaternions(qIdentity, qFinal, turn);
    root.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(yAxis, spin));
    const rv = smooth((turn - .3) / .3), grow = smooth((turn - .62) / .3);
    connectorFill.visible = rv > .001;
    setReveal(connectorFill.material, rv);
    base.visible = rv >= .999 && grow > .001;
    base.scale.z = Math.max(.001, grow);
    // the mark stands about half the stage high; the anvil spans about 60% of its width
    const kMark = (h * .5) / sH, kAnvil = Math.min((w * .6) / eW, (h * .62) / eH);
    const k = lerp(kMark, kAnvil, turn);
    camera.left = -w / 2 / k; camera.right = w / 2 / k; camera.top = h / 2 / k; camera.bottom = -h / 2 / k;
    const c = c0.clone().lerp(c1, turn);
    camera.position.set(c.x, c.y - (h * .04) / k, 1200); camera.lookAt(c.x, c.y - (h * .04) / k, 0);
    camera.updateProjectionMatrix();
    // flat black like the printed mark; as it turns into the anvil it forges into iron
    const iron = smooth((turn - .35) / .55);
    // Detailed replacement enters only after the low-poly anvil has reached its side view.
    // Keeping both in the same scene/camera makes the hand-off reversible on scroll.
    const handoff = detailReady ? smooth((p - .73) / .16) : 0;
    for (const m of meshes) {
      setIron(m, iron);
      m.transparent = handoff > .001;
      m.opacity = 1 - handoff;
      m.depthWrite = handoff < .999;
    }
    if (detailRoot) {
      detailRoot.visible = handoff > .001;
      // The Meshy model is supplied in anvil-side orientation already. Keep that
      // orientation, applying only the final subtle yaw instead of the emblem's roll.
      detailRoot.quaternion.setFromAxisAngle(yAxis, THREE.MathUtils.degToRad(7) + spin);
      detailMats.forEach((m) => {m.transparent = true; m.opacity = handoff; m.depthWrite = handoff > .99;});
    }
    renderer.render(scene, camera);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };

  new GLTFLoader().load('../assets/3d/modern-climate-logo-base-transition.glb', (gltf) => {
    scene.add(gltf.scene);
    root = gltf.scene.getObjectByName('ROTATION_ROOT');
    const normalLogo = gltf.scene.getObjectByName('NORMAL_LOGO_EXACT');
    connectorFill = gltf.scene.getObjectByName('CONNECTOR_FILL_EXACT');
    base = gltf.scene.getObjectByName('HIDDEN_BASE_ONLY');
    if (!root || !normalLogo || !connectorFill || !base) return;
    for (const tgt of [normalLogo, connectorFill, base]) {
      tgt.traverse((o) => {
        if (!o.isMesh) return;
        const m = new THREE.MeshStandardMaterial({ color: 0x0d0d0d, metalness: 0, roughness: 1, envMapIntensity: 0 });
        o.material = ironify(m, { reveal: tgt === connectorFill });
        meshes.push(o.material);
      });
    }
    root.quaternion.identity(); gltf.scene.updateMatrixWorld(true);
    const startBox = new THREE.Box3().setFromObject(normalLogo, true);
    root.quaternion.copy(qFinal); base.scale.z = 1; base.visible = true; connectorFill.visible = true;
    gltf.scene.updateMatrixWorld(true);
    const endBox = new THREE.Box3().setFromObject(root, true);
    root.quaternion.identity(); connectorFill.visible = false; base.visible = false;
    sH = startBox.max.y - startBox.min.y;
    eW = endBox.max.x - endBox.min.x; eH = endBox.max.y - endBox.min.y;
    c0 = startBox.getCenter(new THREE.Vector3()); c1 = endBox.getCenter(new THREE.Vector3());
    oldReady = true;
    prepareDetail();
  });

  // On opening the store, position the scroll inside the pinned anvil hero at its
  // finished state. Users can immediately scroll upward to recover the MC emblem.
  const initializeAtAnvil = () => {
    if (initialized || !oldReady || !detailReady) return;
    initialized = true;
    if (params.get('emblem') !== '1') {
      const r = hero.getBoundingClientRect();
      const run = Math.max(1, r.height - innerHeight);
      // .94 is beyond the crossfade yet leaves the object stage pinned and visible.
      window.scrollTo({ top: window.scrollY + r.top + run * .94, behavior: 'instant' });
    }
    kick();
  };
  const prepareDetail = () => {
    if (!oldReady) return;
    new GLTFLoader().load('../assets/3d/mc-anvil-high-detail.glb', (gltf) => {
      detailRoot = new THREE.Group();
      scene.add(detailRoot);
      const geometryRoot = gltf.scene;
      detailRoot.add(geometryRoot);
      // A Meshy model has very different source units from the original emblem;
      // normalize its geometry and align its projected envelope to the final anvil.
      geometryRoot.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(geometryRoot, true);
      const size = b.getSize(new THREE.Vector3());
      const ctr = b.getCenter(new THREE.Vector3());
      // Center in source units; the scale is then applied to the entire geometry.
      geometryRoot.position.copy(ctr).multiplyScalar(-1);
      // Parent is rotated using the same quaternion as the original at the transition.
      // Fit the detailed mesh within the low-poly final silhouette, avoiding a jump.
      const targetSize = Math.min(eW / Math.max(size.x, .001), eH / Math.max(size.y, .001));
      geometryRoot.scale.setScalar(targetSize);
      detailRoot.position.copy(c1);
      detailRoot.visible = false;
      geometryRoot.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = false;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        const cloned = mats.map((m) => {
          const n = m.clone();
          n.transparent = true; n.opacity = 0; n.depthWrite = false;
          detailMats.push(n); return n;
        });
        o.material = Array.isArray(o.material) ? cloned : cloned[0];
      });
      detailReady = true;
      requestAnimationFrame(() => { initializeAtAnvil(); kick(); });
    }, undefined, (err) => {console.warn('[MC Supply] detailed anvil model failed to load', err); detailReady = true; initializeAtAnvil(); draw();});
  };

  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick, { passive: true });
  new ResizeObserver(kick).observe(canvas);
}
