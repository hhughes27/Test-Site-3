// Header logo → anvil.
// The MC mark in the fixed top-left logo turns into the 3D anvil as the page scrolls.
// It reaches full anvil form within the first ~3 scroll steps and turns back on the way up.
// Uses the same model as the hidden footer story (assets/3d/modern-climate-logo-base-transition.glb).
import * as THREE from 'three';
import { GLTFLoader } from './assets/3d/vendor/GLTFLoader.js';

const link = document.querySelector('.mc-static-header-logo');
const img = link?.querySelector(':scope > img');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

if (link && img && !reduce.matches) {
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smooth = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
  const K = 3; // canvas is K × the mark's height, square, centred on the mark, so the turn never clips

  const style = document.createElement('style');
  style.textContent = `
.mc-header-anvil{position:absolute;pointer-events:none;display:block;opacity:0;transition:opacity .2s ease}
body.mc-header-anvil-ready .mc-header-anvil{opacity:1}
body.mc-header-anvil-ready .mc-static-header-logo>img{opacity:0!important}`;
  document.head.append(style);

  const canvas = document.createElement('canvas');
  canvas.className = 'mc-header-anvil';
  canvas.setAttribute('aria-hidden', 'true');
  link.append(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 2000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(-150, 190, 250);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, .9);
  rim.position.set(190, -40, -100);
  scene.add(rim);

  const qIdentity = new THREE.Quaternion();
  const qRoll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), THREE.MathUtils.degToRad(-90));
  const qTilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(-68));
  const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(7));
  const qFinal = qYaw.clone().multiply(qTilt).multiply(qRoll);

  let root, normalLogo, connectorFill, base;
  let startBox, endBox; // model-space boxes of the flat mark and the finished anvil
  let target = 0, shown = 0, raf = 0;
  let pxPerUnit = 1, markH = 54, markW = 44;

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
    m.customProgramCacheKey = () => 'mc-header-connector-v1';
    return m;
  };

  // place the canvas over the mark and size the camera so the flat model matches the SVG mark exactly
  const layout = () => {
    const r = img.getBoundingClientRect(), l = link.getBoundingClientRect();
    if (!r.height) return;
    // the SVG mark is drawn "contain" inside the img box: its height is the box height
    markH = r.height; markW = r.width;
    const size = Math.round(markH * K);
    canvas.style.width = canvas.style.height = size + 'px';
    canvas.style.left = (r.left - l.left + r.width / 2 - size / 2) + 'px';
    canvas.style.top = (r.top - l.top + r.height / 2 - size / 2) + 'px';
    renderer.setSize(size, size, false);
    if (startBox) {
      const h = startBox.max.y - startBox.min.y;
      pxPerUnit = markH / h;
      const half = (size / 2) / pxPerUnit;
      camera.left = -half; camera.right = half; camera.top = half; camera.bottom = -half;
      camera.updateProjectionMatrix();
    }
    draw();
  };

  const draw = () => {
    if (!root) return;
    const p = clamp(shown);
    const turn = smooth((p - .02) / .8);
    const rv = smooth((p - .3) / .3);
    const grow = smooth((p - .62) / .3);
    // finished anvil keeps to the mark's footprint so it never runs into the wordmark
    const endW = (endBox.max.x - endBox.min.x) * pxPerUnit;
    const endScale = Math.min(1, (markW + 6) / endW);
    const s = (1 + (endScale - 1) * turn) * (1 - .1 * Math.sin(turn * Math.PI));
    root.scale.setScalar(s);
    root.quaternion.slerpQuaternions(qIdentity, qFinal, turn);
    connectorFill.visible = rv > .001;
    const sh = connectorFill.material.userData.revealShader;
    if (sh) sh.uniforms.uReveal.value = rv;
    base.visible = rv >= .999 && grow > .001;
    base.scale.z = Math.max(.001, grow);
    // keep the shape centred on the mark while it turns
    const c0 = startBox.getCenter(new THREE.Vector3()), c1 = endBox.getCenter(new THREE.Vector3()).multiplyScalar(endScale);
    const c = c0.lerp(c1, turn);
    camera.position.set(c.x, c.y, 600);
    camera.lookAt(c.x, c.y, 0);
    renderer.render(scene, camera);
  };

  const tick = () => {
    raf = 0;
    shown += (target - shown) * .22;
    if (Math.abs(target - shown) < .001) shown = target;
    draw();
    if (shown !== target) raf = requestAnimationFrame(tick);
  };
  const onScroll = () => {
    // ~300px of scroll (about three wheel steps) takes the mark all the way to the anvil
    target = clamp(scrollY / Math.min(320, innerHeight * .4));
    if (!raf) raf = requestAnimationFrame(tick);
  };

  new GLTFLoader().load('./assets/3d/modern-climate-logo-base-transition.glb', (gltf) => {
    scene.add(gltf.scene);
    root = gltf.scene.getObjectByName('ROTATION_ROOT');
    normalLogo = gltf.scene.getObjectByName('NORMAL_LOGO_EXACT');
    connectorFill = gltf.scene.getObjectByName('CONNECTOR_FILL_EXACT');
    base = gltf.scene.getObjectByName('HIDDEN_BASE_ONLY');
    if (!root || !normalLogo || !connectorFill || !base) return;
    for (const t of [normalLogo, connectorFill, base]) {
      t.traverse((o) => {
        if (!o.isMesh) return;
        o.material = o.material.clone();
        if (o.material.color) o.material.color.set(0xffffff);
        if ('metalness' in o.material) o.material.metalness = 0.05;
        if ('roughness' in o.material) o.material.roughness = 0.7;
        if (o.material.emissive) { o.material.emissive.set(0x000000); o.material.emissiveIntensity = 0; }
      });
    }
    connectorFill.material = reveal(connectorFill.material);
    // measure the flat mark, then the finished anvil
    root.scale.setScalar(1); root.quaternion.identity(); gltf.scene.updateMatrixWorld(true);
    startBox = new THREE.Box3().setFromObject(normalLogo);
    root.quaternion.copy(qFinal); base.scale.z = 1; gltf.scene.updateMatrixWorld(true);
    endBox = new THREE.Box3().setFromObject(root);
    root.quaternion.identity();
    connectorFill.visible = false; base.visible = false;
    layout();
    onScroll(); shown = target; draw();
    document.body.classList.add('mc-header-anvil-ready');
  });

  addEventListener('scroll', onScroll, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 120); }, { passive: true });
  (document.fonts?.ready || Promise.resolve()).then(layout);
}
