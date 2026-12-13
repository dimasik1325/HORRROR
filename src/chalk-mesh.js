import * as THREE from 'three';
import { MAX_CHALK_MARKS } from './chalk.js';

// Allocate geometry once. Arrows remain attached to the scene and are reused;
// rendering never rebuilds objects while the player moves between floors.
export function createChalkMeshes(scene){
 const stemGeometry=new THREE.BoxGeometry(.055,.015,.52);
 const tipGeometry=new THREE.BoxGeometry(.055,.015,.22);
 const material=new THREE.MeshBasicMaterial({color:0xe8d9ad});
 return Array.from({length:MAX_CHALK_MARKS},()=>{
  const group=new THREE.Group();group.add(new THREE.Mesh(stemGeometry,material));
  for(const side of [-1,1]){
   const tip=new THREE.Mesh(tipGeometry,material);tip.position.set(side*.075,0,-.19);tip.rotation.y=side*.8;group.add(tip);
  }
  group.visible=false;scene.add(group);return group;
 });
}
export function updateChalkMeshes(meshes,marks,floor){
 meshes.forEach((group,i)=>{
  const mark=marks[i];group.visible=Boolean(mark&&mark.floor===floor);
  if(mark){group.position.set(mark.x,mark.floor*3.4+.045,mark.z);group.rotation.y=mark.yaw;}
 });
}
