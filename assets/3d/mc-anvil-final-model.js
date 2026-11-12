/** Modern Climate / final detailed Meshy anvil, no scale growth or shape splicing. */
import * as THREE from 'three';
export function makeFinalAnvil(scene, targetBox) {
  const mount=new THREE.Group();mount.name='MC_FINAL_ANVIL_V41';
  mount.add(scene);
  scene.updateMatrixWorld(true);
  const srcBox=new THREE.Box3().setFromObject(scene,true);
  const size=srcBox.getSize(new THREE.Vector3());
  const center=srcBox.getCenter(new THREE.Vector3());
  const tgtSize=targetBox.getSize(new THREE.Vector3());
  const tgtCenter=targetBox.getCenter(new THREE.Vector3());
  // Fit final side-on height, avoiding the previous tiny-in-front failure.
  const scale=tgtSize.y/Math.max(0.0001,size.y);
  scene.position.sub(center);
  mount.scale.setScalar(scale);
  mount.position.copy(tgtCenter);
  scene.traverse(obj=>{
    if (!obj.isMesh)return;
    obj.material=new THREE.MeshStandardMaterial({
      color:0xd7dbe3,roughness:0.56,metalness:0.07,
      side:THREE.DoubleSide,depthTest:true,depthWrite:true
    });
    obj.frustumCulled=false;obj.castShadow=false;obj.receiveShadow=false;
  });
  mount.visible=false;
  return {mount,center:tgtCenter,size:tgtSize,scale};
}
