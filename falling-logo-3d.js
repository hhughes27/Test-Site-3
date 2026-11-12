// Modern Climate footer / Upload 41: earlier-angle, screen-locked soft morph.
import * as THREE from 'three';
import { GLTFLoader } from './assets/3d/vendor/GLTFLoader.js';
import { mcNeutralize, mcEase } from './assets/3d/mc-anvil-handoff.js';
import { createAnvilMorphOverlay } from './assets/3d/mc-anvil-early-morph.js';
import { makeFinalAnvil } from './assets/3d/mc-anvil-final-model.js';

const canvas = document.querySelector('[data-falling-logo-canvas]');
const clamp = value => Math.max(0, Math.min(1, value));
const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const morph = canvas ? createAnvilMorphOverlay(canvas,'./assets/3d/mc-anvil-early-angle-atlas.webp?v=41') : null;

if (canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-130, 130, 112, -112, .1, 1000);
  camera.position.set(0, 0, 320);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x7586ac, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.25);
  key.position.set(-150, 190, 250); scene.add(key);
  const rim = new THREE.DirectionalLight(0xe1ebff, .95);
  rim.position.set(190, -40, -100); scene.add(rim);
  const under = new THREE.DirectionalLight(0x7893c0, .36);
  under.position.set(-40, -180, 40); scene.add(under);

  const qIdentity = new THREE.Quaternion();
  const qRoll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), THREE.MathUtils.degToRad(-90));
  const qTilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(-68));
  const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(7));
  const qFinal = qYaw.clone().multiply(qTilt).multiply(qRoll);
  const qDepth = new THREE.Quaternion();
  const yawAxis = new THREE.Vector3(0, 1, 0);
  const loader = new GLTFLoader();

  let root, normalLogo, connector, base, detail = null;
  let oldMaterials = [], progress = 0;
  let targetBox;

  function resize() {
    const box = canvas.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) return;
    renderer.setSize(Math.round(box.width), Math.round(box.height), false);
    const span = 112;
    camera.left = -span * box.width / box.height;
    camera.right = span * box.width / box.height;
    camera.top = span; camera.bottom = -span;
    camera.updateProjectionMatrix();
    drawProgress(progress);
  }

  function drawProgress(p) {
    progress = clamp(p);
    if (!root) return;
    const turn = mcEase((progress - .08) / .67);
    const reveal = mcEase((progress - .31) / .29);
    const baseGrow = mcEase((progress - .59) / .16);
    const globalScale = .92 - .16 * Math.sin(turn * Math.PI);
    const lastYaw = THREE.MathUtils.degToRad(21 * mcEase((progress - .69) / .07));

    root.quaternion.slerpQuaternions(qIdentity, qFinal, turn);
    qDepth.setFromAxisAngle(yawAxis, lastYaw);
    root.quaternion.premultiply(qDepth);
    normalLogo.visible = true;
    connector.visible = reveal > .001;
    connector.traverse((obj) => {
      if (obj.isMesh && obj.material.userData.mcAnvil) obj.material.userData.mcAnvil.reveal.value = reveal;
    });
    base.visible = reveal >= .999 && baseGrow > .001;
    base.scale.z = Math.max(.001, baseGrow);

    // Preserve the original emblem-to-angular-anvil geometry until the earlier
    // 3/4-view handoff. Then render ONE continuous silhouette: the detailed
    // anvil never appears tiny in front of the old emblem or shares its depth.
    const cutIn=.73, cutOut=.985;
    const bbox=targetBox.getSize(new THREE.Vector3());
    const ctr=targetBox.getCenter(new THREE.Vector3());
    const units=canvas.clientHeight/224;
    if (detail && morph && morph.ready && progress>=cutIn && progress<cutOut) {
      root.visible=false;
      detail.mount.visible=false;
      const factor=globalScale;
      morph.draw((progress-cutIn)/(cutOut-cutIn),
        canvas.clientWidth*.5+ctr.x*units*factor,
        canvas.clientHeight*.5-ctr.y*units*factor,
        bbox.x*units*factor,bbox.y*units*factor);
    } else {
      morph?.hide();
      const finished=Boolean(detail && morph?.ready && progress>=cutOut);
      root.visible=!finished;
      root.scale.setScalar(globalScale);
      root.position.set(0,0,0);
      if (detail) {
        detail.mount.visible=finished;
        detail.mount.scale.setScalar(detail.scale*globalScale);
        detail.mount.position.copy(detail.center).multiplyScalar(globalScale);
        detail.mount.rotation.set(0,0,0);
      }
    }
    renderer.render(scene, camera);
  }

  morph?.overlay.addEventListener('mc-ready',()=>drawProgress(progress));
  window.mcFallingLogo3D = { setProgress: drawProgress };
  new ResizeObserver(resize).observe(canvas);

  loader.load('./assets/3d/modern-climate-logo-base-transition.glb', (gltf) => {
    scene.add(gltf.scene);
    root = gltf.scene.getObjectByName('ROTATION_ROOT');
    normalLogo = gltf.scene.getObjectByName('NORMAL_LOGO_EXACT');
    connector = gltf.scene.getObjectByName('CONNECTOR_FILL_EXACT');
    base = gltf.scene.getObjectByName('HIDDEN_BASE_ONLY');
    if (!root || !normalLogo || !connector || !base) {
      console.warn('[MC Footer] Original emblem missing expected nodes'); return;
    }
    oldMaterials = [
      ...mcNeutralize(normalLogo),
      ...mcNeutralize(connector, {connector: true}),
      ...mcNeutralize(base),
    ];
    root.quaternion.copy(qFinal);
    qDepth.setFromAxisAngle(yawAxis, THREE.MathUtils.degToRad(21));
    root.quaternion.premultiply(qDepth);
    root.scale.setScalar(1);
    connector.visible = true; base.visible = true; base.scale.z = 1;
    gltf.scene.updateMatrixWorld(true);
    targetBox = new THREE.Box3().setFromObject(root, true);
    root.quaternion.identity(); connector.visible = false; base.visible = false;
    resize(); drawProgress(progress);
    // Do not flash the angular anvil at the final scroll position while the
    // detailed model is loading. Reveal the canvas after both assets are ready.

    loader.load('./assets/3d/mc-anvil-high-detail.glb?v=41', (highRes) => {
      detail = makeFinalAnvil(highRes.scene, targetBox);
      scene.add(detail.mount);
      drawProgress(progress);
      document.body.classList.add('falling-logo-3d-ready');
    }, undefined, error => {
      console.warn('[MC Footer] Detailed anvil unavailable; keeping original.', error);
      document.body.classList.add('falling-logo-3d-ready');
    });
  }, undefined, error => console.warn('[MC Footer] Original MC GLB unavailable', error));
}
