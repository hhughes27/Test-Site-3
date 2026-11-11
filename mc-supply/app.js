// MC Supply / Merch Drop 001
// The hero is a tall scroll track with a pinned stage: as you scroll through it, the Modern Climate
// emblem (the same 3D model the site header uses) turns into the anvil, then keeps a slow turn.
import * as THREE from 'three';
import { GLTFLoader } from '../assets/3d/vendor/GLTFLoader.js';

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
    m.customProgramCacheKey = () => 'mc-supply-connector';
    return m;
  };

  let root, connectorFill, base, sH, eW, eH, c0, c1, raf = 0;
  const meshes = [];
  const INK = new THREE.Color(0x0d0d0d), STEEL = new THREE.Color(0x5c5f64);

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
    // 0 – .7: emblem turns into the anvil; .7 – 1: the anvil keeps turning slowly
    const turn = smooth(p / .7);
    const spin = THREE.MathUtils.degToRad(-14 * smooth((p - .62) / .38));
    root.quaternion.slerpQuaternions(qIdentity, qFinal, turn);
    root.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(yAxis, spin));
    const rv = smooth((turn - .3) / .3), grow = smooth((turn - .62) / .3);
    connectorFill.visible = rv > .001;
    const sh = connectorFill.material.userData.revealShader;
    if (sh) sh.uniforms.uReveal.value = rv;
    base.visible = rv >= .999 && grow > .001;
    base.scale.z = Math.max(.001, grow);
    // the mark stands about half the stage high; the anvil spans about 60% of its width
    const kMark = (h * .5) / sH, kAnvil = Math.min((w * .6) / eW, (h * .62) / eH);
    const k = lerp(kMark, kAnvil, turn);
    camera.left = -w / 2 / k; camera.right = w / 2 / k; camera.top = h / 2 / k; camera.bottom = -h / 2 / k;
    const c = c0.clone().lerp(c1, turn);
    camera.position.set(c.x, c.y - (h * .04) / k, 1200); camera.lookAt(c.x, c.y - (h * .04) / k, 0);
    camera.updateProjectionMatrix();
    // flat ink like the printed mark, then steel shading as it becomes the anvil
    const col = INK.clone().lerp(STEEL, smooth((turn - .2) / .6));
    for (const m of meshes) {
      m.color.copy(col);
      if (m.emissive) { m.emissive.copy(INK); m.emissiveIntensity = 1 - smooth(turn / .5); }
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
        o.material = o.material.clone();
        if (o.material.color) meshes.push(o.material);
        if ('metalness' in o.material) o.material.metalness = .35;
        if ('roughness' in o.material) o.material.roughness = .48;
      });
    }
    if (connectorFill.isMesh) {
      const i = meshes.indexOf(connectorFill.material);
      connectorFill.material = reveal(connectorFill.material);
      if (i > -1) meshes[i] = connectorFill.material;
    }
    root.quaternion.identity(); gltf.scene.updateMatrixWorld(true);
    const startBox = new THREE.Box3().setFromObject(normalLogo);
    root.quaternion.copy(qFinal); base.scale.z = 1; base.visible = true; connectorFill.visible = true;
    gltf.scene.updateMatrixWorld(true);
    const endBox = new THREE.Box3().setFromObject(root);
    root.quaternion.identity(); connectorFill.visible = false; base.visible = false;
    sH = startBox.max.y - startBox.min.y;
    eW = endBox.max.x - endBox.min.x; eH = endBox.max.y - endBox.min.y;
    c0 = startBox.getCenter(new THREE.Vector3()); c1 = endBox.getCenter(new THREE.Vector3());
    draw();
  });

  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick, { passive: true });
  new ResizeObserver(kick).observe(canvas);
}
