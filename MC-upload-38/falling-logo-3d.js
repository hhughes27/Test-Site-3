// Modern Climate footer / Upload 38
// Keep the original MC-emblem -> side-profile geometry. When the low-poly
// anvil is formed, replace its silhouette progressively with the same detailed
// 3D anvil used on the Supply page. Scrolling back reverses both stages.
import * as THREE from 'three';
import { GLTFLoader } from './assets/3d/vendor/GLTFLoader.js';
import { mcNeutralize, mcMountDetailed, mcRevealHandoff, mcEase } from './assets/3d/mc-anvil-handoff.js';

const canvas = document.querySelector('[data-falling-logo-canvas]');
const clamp = (value) => Math.max(0, Math.min(1, value));

if (canvas) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true, premultipliedAlpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-130, 130, 112, -112, .1, 1000);
  camera.position.set(0, 0, 320);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x7586ac, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.25); key.position.set(-150, 190, 250); scene.add(key);
  const rim = new THREE.DirectionalLight(0xe1ebff, 0.95); rim.position.set(190, -40, -100); scene.add(rim);
  const under = new THREE.DirectionalLight(0x7893c0, .36); under.position.set(-40, -180, 40); scene.add(under);

  const qIdentity = new THREE.Quaternion();
  const qRoll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1), THREE.MathUtils.degToRad(-90));
  const qTilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0), THREE.MathUtils.degToRad(-68));
  const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), THREE.MathUtils.degToRad(7));
  const qFinal = qYaw.clone().multiply(qTilt).multiply(qRoll);

  let root, normalLogo, connector, base, detail = null, endBox = null;
  let oldMaterials = [], progress = 0;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    renderer.setSize(width, height, false);
    const span = 112;
    camera.left = -span * width / height;
    camera.right = span * width / height;
    camera.top = span;
    camera.bottom = -span;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };

  const drawProgress = (nextProgress) => {
    progress = clamp(nextProgress);
    if (!root) return;
    const turn = mcEase((progress - .10) / .74);
    const reveal = mcEase((progress - .34) / .28);
    const baseGrow = mcEase((progress - .65) / .20);
    const scale = .92 - .16 * Math.sin(turn * Math.PI);
    root.scale.setScalar(scale);
    root.quaternion.slerpQuaternions(qIdentity, qFinal, turn);
    normalLogo.visible = true;
    connector.visible = reveal > .001;
    connector.traverse((o) => {
      if (o.isMesh && o.material.userData.mcAnvil) o.material.userData.mcAnvil.reveal.value = reveal;
    });
    base.visible = reveal >= .999 && baseGrow > .001;
    base.scale.z = Math.max(.001, baseGrow);

    const handoff = detail ? mcEase((progress - .86) / .14) : 0;
    if (detail) {
      detail.mount.scale.setScalar(scale);
      const center = endBox.getCenter(new THREE.Vector3());
      detail.mount.position.copy(center).multiplyScalar(scale);
    }
    mcRevealHandoff(oldMaterials, detail, handoff, endBox || new THREE.Box3(), scale);
    renderer.render(scene, camera);
  };

  window.mcFallingLogo3D = {setProgress:drawProgress};
  new ResizeObserver(resize).observe(canvas);
  const loader = new GLTFLoader();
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
      ...mcNeutralize(connector, {connector:true}),
      ...mcNeutralize(base),
    ];
    root.quaternion.copy(qFinal);
    root.scale.setScalar(1);
    connector.visible = true; base.visible = true; base.scale.z = 1;
    gltf.scene.updateMatrixWorld(true);
    endBox = new THREE.Box3().setFromObject(root, true);
    root.quaternion.identity(); connector.visible = false; base.visible = false;
    resize(); drawProgress(progress);
    document.body.classList.add('falling-logo-3d-ready');

    loader.load('./assets/3d/mc-anvil-high-detail.glb', (detailed) => {
      detail = mcMountDetailed(detailed.scene, endBox);
      scene.add(detail.mount);
      drawProgress(progress);
    }, undefined, (error) => {
      console.warn('[MC Footer] Detailed anvil unavailable; original stays visible.', error);
    });
  }, undefined, (error) => console.warn('[MC Footer] Original emblem GLB unavailable', error));
}
