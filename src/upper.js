import * as THREE from 'three';

// A separate collision layer at actual second-storey height. Stairs use an explicit
// interaction, so the player can never fall between storeys or clip into a ceiling.
export function buildUpper(world, colliders, interactables, doors) {
  const group = new THREE.Group(); group.position.y = 3.4; world.add(group);
  const walls = new THREE.MeshStandardMaterial({ color: 0x5b5145, roughness: .95 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x533d2d, roughness: .9 });
  const metal = new THREE.MeshStandardMaterial({ color: 0xb5a16c, metalness: .7, roughness: .35 });
  function box(w,h,d,x,y,z,mat=walls, collision=true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat);
    m.position.set(x,y,z); m.castShadow = true; m.receiveShadow = true; group.add(m);
    if (collision) colliders.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,floor:1});
    return m;
  }
  // Floor is cut around the staircase well, aligned with the ceiling below.
  box(11.4,.15,24,-5.3,-.1,-4,wood,false);
  box(9.2,.15,24,6.4,-.1,-4,wood,false);
  box(1.4,.15,17.4,1.1,-.1,-7.3,wood,false);
  box(1.4,.15,1.7,1.1,-.1,7.15,wood,false);
  box(22,.15,24,0,3.2,-4,walls,false);
  box(.3,3.2,24,-11,1.6,-4); box(.3,3.2,24,11,1.6,-4);
  box(22,3.2,.3,0,1.6,-16); box(22,3.2,.3,0,1.6,8);
  // Straight central corridor; three rooms on either side.
  for (const side of [-1,1]) {
    for (const [a,b] of [[-16,-11.8],[-10.2,-4.8],[-3.2,2.2],[3.8,8]]) box(.3,3.2,b-a,side*2,1.6,(a+b)/2);
    for (const z of [-7.5,-.5]) box(9,3.2,.3,side*6.5,1.6,z);
  }
  const lockedCollider = {minX:1.85,maxX:2.15,minZ:-11.7,maxZ:-10.3,floor:1};
  colliders.push(lockedCollider);
  const hinge = new THREE.Group(); hinge.position.set(2,0,-11.7); hinge.rotation.y=-Math.PI/2; group.add(hinge);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(1.4,2.1,.09),wood); slab.position.set(.7,1.05,0); hinge.add(slab);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.055,8,8),metal); knob.position.set(1.22,1.05,.08); hinge.add(knob);
  const door = { hinge, baseAngle:-Math.PI/2, collider:lockedCollider, open:false, lock:'red', floor:1 };
  doors.push(door); interactables.push({id:'door',door,pos:new THREE.Vector3(2,0,-11),label:'Кабинет — красный замок',radius:1.65,floor:1});
  // Readable furniture blocks and warm guide lights; no maze inside rooms.
  for (const z of [4,-4,-12]) {
    for (const x of [-7,7]) {
      box(2,.75,.8,x,.375,z,wood);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:0xffc892})); lamp.position.set(x,2.7,z); group.add(lamp);
    }
    const corridor = new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),new THREE.MeshBasicMaterial({color:0xffdbad})); corridor.position.set(0,2.7,z); group.add(corridor);
  }
  // Two hiding places on the upper floor. Their collider remains solid: the
  // player stays at the safe entry point while a view mask represents hiding.
  for (const [x,z] of [[-9,4],[9,-4]]) {
    box(1.4,2.1,.6,x,1.05,z,wood,false);
    box(.03,1.8,.04,x,1.05,z+.31,metal,false);
    const collider={minX:x-.7,maxX:x+.7,minZ:z-.3,maxZ:z+.3,floor:1};
    colliders.push(collider);
    interactables.push({id:'hide',label:'Спрятаться в шкафу',pos:new THREE.Vector3(x,0,z),radius:1.7,floor:1,collider});
  }
  // Key and master-key artifacts on tables. Collision is handled by the table.
  const items = [];
  function pickup(id,label,x,z,color,floor=1) {
    const g = new THREE.Group(); g.position.set(x,.9,z);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.12,.035,8,16),new THREE.MeshStandardMaterial({color,metalness:.65,roughness:.3})); ring.rotation.x=Math.PI/2; g.add(ring);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(.32,.05,.06),metal); shaft.position.x=.25; g.add(shaft);
    group.add(g);
    const item={id,label,pos:new THREE.Vector3(x,0,z),radius:2,group:g,floor}; items.push(item); interactables.push(item);
  }
  pickup('redKey','Взять красный ключ',-7,-4,0xb72a24);
  pickup('exitKey','Взять ключ от выхода',7,-12,0xe5c060);
  return { group, items };
}
