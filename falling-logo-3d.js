import * as THREE from 'three';
import { GLTFLoader } from './assets/3d/vendor/GLTFLoader.js';

const canvas = document.querySelector('[data-falling-logo-canvas]');
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const smooth = (value) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

if (canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-130, 130, 112, -112, .1, 1000);
  camera.position.set(0, 0, 320);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x102556, .70));
  const key = new THREE.DirectionalLight(0xffffff, 2.8);
  key.position.set(-150, 190, 250);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xdceaff, 1.1);
  rim.position.set(190, -40, -100);
  scene.add(rim);
  const under = new THREE.DirectionalLight(0x18356b, .22);
  under.position.set(-40, -180, 40);
  scene.add(under);

  const qIdentity = new THREE.Quaternion();
  const qRoll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), THREE.MathUtils.degToRad(-90));
  const qTilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(-68));
  const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(7));
  const qFinal = qYaw.clone().multiply(qTilt).multiply(qRoll);
  let root;
  let normalLogo;
  let connectorFill;
  let base;
  let progress = 0;

  const dualRevealMaterial = (source) => {
    const material = source.clone();
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uReveal = { value: 0 };
      material.userData.revealShader = shader;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vRevealLocal;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRevealLocal=position;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vRevealLocal;\nuniform float uReveal;')
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat diagonal=vRevealLocal.x-vRevealLocal.y;\nfloat inward=140.0*uReveal;\nif(!(diagonal<=(-140.0+inward)||diagonal>=(140.0-inward))) discard;');
    };
    material.customProgramCacheKey = () => 'mc-continuous-connector-v1';
    return material;
  };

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
    const turn = smooth((progress - .10) / .74);
    const reveal = smooth((progress - .34) / .28);
    const baseGrow = smooth((progress - .65) / .20);
    const connected = reveal >= .999;
    root.scale.setScalar(.92 - .16 * Math.sin(turn * Math.PI));
    root.quaternion.slerpQuaternions(qIdentity, qFinal, turn);
    normalLogo.visible = true;
    connectorFill.visible = reveal > .001;
    const shader = connectorFill.material.userData.revealShader;
    if (shader) shader.uniforms.uReveal.value = reveal;
    base.visible = connected && baseGrow > .001;
    base.scale.z = Math.max(.001, baseGrow);
    renderer.render(scene, camera);
  };

  window.mcFallingLogo3D = { setProgress: drawProgress };
  new ResizeObserver(resize).observe(canvas);

  new GLTFLoader().load('./assets/3d/modern-climate-logo-base-transition.glb', (gltf) => {
    scene.add(gltf.scene);
    root = gltf.scene.getObjectByName('ROTATION_ROOT');
    normalLogo = gltf.scene.getObjectByName('NORMAL_LOGO_EXACT');
    connectorFill = gltf.scene.getObjectByName('CONNECTOR_FILL_EXACT');
    base = gltf.scene.getObjectByName('HIDDEN_BASE_ONLY');
    for (const target of [normalLogo, connectorFill, base]) {
      target.traverse((object) => {
        if (object.isMesh) {
          object.material = object.material.clone();
          if (object.material.color) object.material.color.set(0xffffff);
          if ('metalness' in object.material) object.material.metalness = 0.05;
          if ('roughness' in object.material) object.material.roughness = 0.68;
          if (object.material.emissive) {object.material.emissive.set(0x000000);object.material.emissiveIntensity = 0;}
        }
      });
    }
    connectorFill.material = dualRevealMaterial(connectorFill.material);
    connectorFill.visible = false;
    base.visible = false;
    resize();
    drawProgress(progress);
    document.body.classList.add('falling-logo-3d-ready');
  });
}
