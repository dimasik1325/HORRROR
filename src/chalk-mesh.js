import * as THREE from 'three';
import { MAX_CHALK_MARKS } from './chalk.js';

// Shapes and materials are shared across a fixed pool; no per-frame creation.
export function createChalkMeshes(scene){
 const stem=new THREE.BoxGeometry(.055,.015,.52),tip=new THREE.BoxGeometry(.055,.015,.22);
 const bar=new THREE.BoxGeometry(.055,.015,.42),circle=new THREE.RingGeometry(.15,.19,16);
 const colors={route:0xe8d9ad,danger:0xe88983,checked:0xa4d4b5};
 const materials=Object.fromEntries(Object.entries(colors).map(([k,color])=>[k,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide})]));
 return Array.from({length:MAX_CHALK_MARKS},()=>{
  const group=new THREE.Group(),route=new THREE.Group(),danger=new THREE.Group(),checked=new THREE.Group();
  route.add(new THREE.Mesh(stem,materials.route));
  for(const side of [-1,1]){
   const point=new THREE.Mesh(tip,materials.route);point.position.set(side*.075,0,-.19);point.rotation.y=side*.8;route.add(point);
   const cross=new THREE.Mesh(bar,materials.danger);cross.rotation.y=side*Math.PI/4;danger.add(cross);
  }
  const ring=new THREE.Mesh(circle,materials.checked);ring.rotation.x=-Math.PI/2;checked.add(ring);
  route.name='route';danger.name='danger';checked.name='checked';group.add(route,danger,checked);
  group.visible=false;scene.add(group);return group;
 });
}
export function updateChalkMeshes(meshes,marks,floor){
 meshes.forEach((group,i)=>{
  const mark=marks[i];group.visible=Boolean(mark&&mark.floor===floor);
  if(mark){
   group.position.set(mark.x,mark.floor*3.4+.045,mark.z);group.rotation.y=mark.yaw;
   for(const shape of group.children)shape.visible=shape.name===(mark.type??'route');
  }
 });
}
