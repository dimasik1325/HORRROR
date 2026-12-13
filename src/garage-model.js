import * as THREE from 'three';

// Fit the selected Sketchfab sedan inside the unchanged gameplay collider.
// This only changes visual geometry, never navigation or collision bounds.
export function fitGarageModel(model){
  const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3());
  if(![size.x,size.y,size.z].every(n=>Number.isFinite(n)&&n>0))return false;
  const scale=Math.min(2.5/size.x,1.8/size.y,3.6/size.z);
  model.scale.multiplyScalar(scale);
  const fitted=new THREE.Box3().setFromObject(model),center=fitted.getCenter(new THREE.Vector3());
  if(![center.x,center.z,fitted.min.y].every(Number.isFinite))return false;
  model.position.sub(new THREE.Vector3(center.x,fitted.min.y,center.z));
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  return true;
}
