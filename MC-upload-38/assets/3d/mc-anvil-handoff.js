// MC / 38. A reversible, shape-matched handoff from the original connector mesh
// to the Meshy anvil. Both objects share one neutral, untextured material family.
// The handoff replaces the silhouette from left to right instead of overlaying
// two translucent anvils, so there is no black/white double image.
import * as THREE from 'three';

const clamp = (x) => Math.max(0, Math.min(1, x));
export const mcEase = (x) => { const t = clamp(x); return t*t*(3-2*t); };
const SHARED_COLOR = 0xd7dbe3;

export function mcSolidMaterial({ connector = false, detail = false } = {}) {
  const m = new THREE.MeshStandardMaterial({
    color: SHARED_COLOR, metalness: 0.08, roughness: 0.56,
    side: THREE.DoubleSide, transparent: false, depthWrite: true,
  });
  const reveal = { value: connector ? 0 : 1 };
  const cut = { value: -100000 };
  const enabled = { value: 0 };
  m.userData.mcAnvil = { reveal, cut, enabled, detail };
  m.onBeforeCompile = (shader) => {
    shader.uniforms.mcReveal = reveal;
    shader.uniforms.mcWipe = cut;
    shader.uniforms.mcWipeEnabled = enabled;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vMcWorldX;\nvarying vec3 vMcLocal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMcLocal=position;\nvMcWorldX=(modelMatrix * vec4(transformed,1.0)).x;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vMcWorldX;\nvarying vec3 vMcLocal;\nuniform float mcReveal;\nuniform float mcWipe;\nuniform float mcWipeEnabled;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        ${connector ? 'float diag = vMcLocal.x - vMcLocal.y; float inward = 140.0 * mcReveal; if (!(diag <= -140.0 + inward || diag >= 140.0 - inward)) discard;' : ''}
        if (mcWipeEnabled > 0.5) {
          ${detail ? 'if (vMcWorldX > mcWipe) discard;' : 'if (vMcWorldX <= mcWipe) discard;'}
        }`);
  };
  m.customProgramCacheKey = () => `mc-anvil-neutral-v38-${connector ? 'connector' : 'solid'}-${detail ? 'new' : 'old'}`;
  return m;
}

// Assign an untextured, identical response to studio lighting to both models.
// The material is replaced rather than cloned from the Meshy model to remove
// its source texture / roughness information during this alignment pass.
export function mcNeutralize(group, {connector = null, detail = false} = {}) {
  const materials = [];
  group.traverse((o) => {
    if (!o.isMesh) return;
    const m = mcSolidMaterial({ connector: Boolean(connector), detail });
    o.material = m;
    o.castShadow = false;
    o.receiveShadow = false;
    materials.push(m);
  });
  return materials;
}

export function mcSetConnector(materials, value) {
  materials.forEach(m => { if (m.userData.mcAnvil) m.userData.mcAnvil.reveal.value = clamp(value); });
}

// Create a side-view detailed object in the *same projected envelope* and
// center as the finished low-poly anvil. The supplied Meshy mesh already faces
// across X, with Y vertical. It needs no 90-degree logo roll.
export function mcMountDetailed(gltfScene, targetBox) {
  const mount = new THREE.Group();
  mount.name = 'MC_DETAILED_ANVIL_MOUNT';
  const source = gltfScene;
  mount.add(source);
  source.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(source, true);
  const size = b.getSize(new THREE.Vector3());
  const center = b.getCenter(new THREE.Vector3());
  const endSize = targetBox.getSize(new THREE.Vector3());
  const endCenter = targetBox.getCenter(new THREE.Vector3());
  const scale = Math.min(endSize.x / Math.max(size.x, 0.001), endSize.y / Math.max(size.y, 0.001));
  // A new wrapper normalizes the source without modifying its mesh coordinates.
  const scaled = new THREE.Group();
  mount.remove(source); mount.add(scaled); scaled.add(source);
  source.position.sub(center);
  scaled.scale.setScalar(scale);
  mount.position.copy(endCenter);
  // The low-poly silhouette has a subtle 7-degree viewing yaw.
  mount.rotation.y = THREE.MathUtils.degToRad(7);
  const materials = mcNeutralize(source, { detail:true });
  mount.visible = false;
  return {mount, materials, size:endSize, center:endCenter};
}

export function mcRevealHandoff(oldMaterials, detailed, t, bbox, scale = 1) {
  const fraction = clamp(t);
  const width = bbox.getSize(new THREE.Vector3()).x * scale;
  const center = bbox.getCenter(new THREE.Vector3()).x * scale;
  const margin = Math.max(3, width * 0.045);
  const cutoff = center - width / 2 - margin + (width + 2*margin) * fraction;
  const active = fraction > 0 && fraction < 1;
  for (const m of oldMaterials) {
    const u = m.userData.mcAnvil;
    if (!u) continue;
    u.cut.value = cutoff;
    u.enabled.value = fraction >= 1 || active ? 1 : 0;
  }
  if (!detailed) return;
  detailed.mount.visible = fraction > 0;
  for (const m of detailed.materials) {
    const u = m.userData.mcAnvil;
    u.cut.value = cutoff;
    u.enabled.value = fraction < 1 ? 1 : 0;
  }
}
