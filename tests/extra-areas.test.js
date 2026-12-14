import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js';
import {buildWorld} from '../src/world.js';
import {buildExtraAreas,PORTALS,RECORDINGS,BATTERIES} from '../src/extra-areas.js';
import {NavigationGrid} from '../src/navigation.js';
import {addBattery,useBattery,INVENTORY_CAPACITY,difficultyConfig} from '../src/gameplay.js';
const ctx=new Proxy({}, {get:(_,p)=>p==='createImageData'?()=>({data:new Uint8Array()}):()=>{},set:()=>true});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
GLTFLoader.prototype.load=function(){}; FBXLoader.prototype.load=function(){};
function makeWorld(){const scene=new THREE.Scene();const world=buildWorld(scene);const extras=buildExtraAreas(scene,world);for(const door of world.doors) door.collider.disabled=true;return {world,extras};}

test('all extra areas have a safe return and reachable items',()=>{
  const {world}=makeWorld();
  for(const floor of [2,3,4]) {
    const entry=PORTALS.find(p=>p.to===floor), exit=PORTALS.find(p=>p.from===floor);
    const grid=new NavigationGrid(world.colliders,floor);
    const start={x:entry.destX,z:entry.destZ};
    const [x,z]=grid.toCell(start);
    assert.equal(grid.cells[grid.id(x,z)],0,`floor ${floor}: arrival blocked`);
    const reachable=grid.search(start,start,true).cells.map(id=>grid.toPosition(id));
    for (const item of [{x:exit.x,z:exit.z,id:'exit',radius:1.25},...world.interactables.filter(v=>(v.kind==='recording'||v.kind==='battery')&&v.floor===floor).map(v=>({x:v.pos.x,z:v.pos.z,id:v.id,radius:v.radius}))]) {
      assert.ok(reachable.some(p=>Math.hypot(p.x-item.x,p.z-item.z)<item.radius),`${item.id} unreachable`);
    }
  }
});
test('entry and return points are not embedded in solid furniture',()=>{
  const {world}=makeWorld();
  for(const p of PORTALS) {
    const grid=new NavigationGrid(world.colliders,p.to);
    const [x,z]=grid.toCell({x:p.destX,z:p.destZ});
    assert.equal(grid.cells[grid.id(x,z)],0,`${p.label} arrival blocked`);
  }
});
test('inventory capacity, battery consumption and difficulties',()=>{
  let count=0;for(let i=0;i<10;i++)count=addBattery(count);
  assert.equal(count,INVENTORY_CAPACITY);
  assert.deepEqual(useBattery(count,40),{count:2,charge:90,used:true});
  assert.equal(useBattery(1,100).used,false); assert.equal(useBattery(0,10).used,false);
  assert.ok(difficultyConfig('easy').awaken>difficultyConfig('hard').awaken);
  assert.ok(difficultyConfig('hard').speed>difficultyConfig('easy').speed);
  assert.equal(RECORDINGS.length,3);assert.equal(BATTERIES.length,7);
});

test('all fifty memories are unique, reachable and away from other interactions',async()=>{
  const {MEMENTOS}=await import('../src/mementos.js');
  const {world,extras}=makeWorld();
  assert.equal(MEMENTOS.length,50);
  assert.equal(new Set(MEMENTOS.map(m=>m.id)).size,50);
  assert.equal(extras.memories.length,50);
  for(const floor of [2,3,4]) {
    const grid=new NavigationGrid(world.colliders,floor);
    const entry=PORTALS.find(p=>p.to===floor);
    const start={x:entry.destX,z:entry.destZ};
    const reachable=new Set(grid.search(start,start,true).cells);
    for(const item of extras.memories.filter(m=>m.floor===floor)) {
      const [x,z]=grid.toCell(item.pos);
      assert.ok(reachable.has(grid.id(x,z)),`${item.id} unreachable`);
      for(const other of world.interactables.filter(i=>i.floor===floor&&i.kind!=='memory'))
        assert.ok(Math.hypot(item.pos.x-other.pos.x,item.pos.z-other.pos.z)>2,`${item.id} interferes with ${other.id}`);
    }
  }
});

test('optional supplies are reachable from the entrance to each extra area',()=>{
  const {world}=makeWorld();
  const supplies=world.interactables.filter(i=>i.kind==='stoneSupply'||i.kind==='calmSupply');
  assert.equal(supplies.length,6);
  for(const floor of [2,3,4]) {
    const entry=PORTALS.find(p=>p.to===floor), start={x:entry.destX,z:entry.destZ};
    const grid=new NavigationGrid(world.colliders,floor), reachable=new Set(grid.search(start,start,true).cells);
    for(const item of supplies.filter(i=>i.floor===floor)) {
      const [x,z]=grid.toCell(item.pos); assert.ok(reachable.has(grid.id(x,z)),item.id);
    }
  }
});

test('workshop clues, levers and reward are reachable without blocking other interactions',()=>{
  const {world,extras}=makeWorld();
  const entry=PORTALS.find(p=>p.to===2),start={x:entry.destX,z:entry.destZ};
  const grid=new NavigationGrid(world.colliders,2), reachable=new Set(grid.search(start,start,true).cells);
  assert.equal(extras.puzzleItems.length,5);
  for(const item of extras.puzzleItems){
    const [x,z]=grid.toCell(item.pos); assert.ok(reachable.has(grid.id(x,z)),item.id);
    for(const other of world.interactables.filter(v=>v.floor===2 && v!==item))
      assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
  }
});

test('garage route parts and control can be reached without overlapping existing interactions',()=>{
  const {world,extras}=makeWorld();
  const quest=[...extras.garageParts,extras.garageControl]; assert.equal(quest.length,4);
  for(const item of quest){
    const entry=PORTALS.find(p=>p.to===item.floor),start={x:entry.destX,z:entry.destZ};
    const grid=new NavigationGrid(world.colliders,item.floor), reachable=new Set(grid.search(start,start,true).cells);
    const [x,z]=grid.toCell(item.pos); assert.ok(reachable.has(grid.id(x,z)),item.id);
    for(const other of world.interactables.filter(v=>v.floor===item.floor && v!==item))
      assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
  }
});

test('each diversion radio is reachable and does not overlap other interactions',()=>{
  const {world,extras}=makeWorld(); assert.equal(extras.radios.length,3);
  for(const item of extras.radios){
    const entry=PORTALS.find(p=>p.to===item.floor),start={x:entry.destX,z:entry.destZ};
    const grid=new NavigationGrid(world.colliders,item.floor), reachable=new Set(grid.search(start,start,true).cells);
    const [x,z]=grid.toCell(item.pos); assert.ok(reachable.has(grid.id(x,z)),item.id);
    for(const other of world.interactables.filter(v=>v.floor===item.floor && v!==item)) assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
  }
});

test('patrol routes adapt to all three added layouts',async()=>{
  const {buildPatrolRoute}=await import('../src/patrol.js');
  const {world}=makeWorld();
  for(const floor of [2,3,4]) {
    const entry=PORTALS.find(p=>p.to===floor),start={x:entry.destX,z:entry.destZ};
    const grid=new NavigationGrid(world.colliders,floor),route=buildPatrolRoute(grid,start);
    assert.ok(route.points.length>=3,`floor ${floor}`);
    for(const target of route.points) assert.ok(grid.search(start,target).reached,`floor ${floor} unreachable`);
  }
});

test('attic music box objects are reachable and do not mask other interactions',()=>{
 const {world,extras}=makeWorld(); const entry=PORTALS.find(p=>p.to===3), start={x:entry.destX,z:entry.destZ};
 const grid=new NavigationGrid(world.colliders,3), reachable=new Set(grid.search(start,start,true).cells);
 assert.equal(extras.atticObjects.length,4);
 for(const item of extras.atticObjects) {
   const [x,z]=grid.toCell(item.pos); assert.ok(reachable.has(grid.id(x,z)),item.id);
   for(const other of world.interactables.filter(v=>v.floor===3 && v!==item))
     assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('pump stations and new hiding cabinets are reachable and separate from other interactions',()=>{
 const {world,extras}=makeWorld(); assert.equal(extras.pumpItems.length,2); assert.equal(extras.extraHiding.length,5);
 for(const item of [...extras.pumpItems,...extras.extraHiding]){
  const entry=PORTALS.find(p=>p.to===item.floor),start=item.floor===5?{x:0,z:5.5}:{x:entry.destX,z:entry.destZ};
  const grid=new NavigationGrid(world.colliders,item.floor), accessible=grid.search(start,start,true).cells.map(id=>grid.toPosition(id));
  assert.ok(accessible.some(p=>Math.hypot(p.x-item.pos.x,p.z-item.pos.z)<item.radius-.1),`${item.kind||'hide'} unreachable`);
  for(const other of world.interactables.filter(v=>v.floor===item.floor && v!==item))
   assert.ok(item.pos.distanceTo(other.pos)>2,`${item.kind||'hide'} overlaps ${other.kind||other.id}`);
 }
});

test('snares are reachable on every added floor without masking other interactions',()=>{
 const {world,extras}=makeWorld(); assert.equal(extras.traps.length,3);
 for(const item of extras.traps){
  const entry=PORTALS.find(p=>p.to===item.floor),start={x:entry.destX,z:entry.destZ};
  const grid=new NavigationGrid(world.colliders,item.floor), reachable=new Set(grid.search(start,start,true).cells),[x,z]=grid.toCell(item.pos);
  assert.ok(reachable.has(grid.id(x,z)),item.id);
  for(const other of world.interactables.filter(v=>v.floor===item.floor&&v!==item)) assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('old passage clue and hatch are reachable and do not mask other objects',()=>{
 const {world,extras}=makeWorld(); assert.equal(extras.secretItems.length,2);
 for(const item of extras.secretItems){
  const entry=PORTALS.find(p=>p.to===item.floor), start={x:entry.destX,z:entry.destZ},grid=new NavigationGrid(world.colliders,item.floor);
  const reachable=new Set(grid.search(start,start,true).cells),[x,z]=grid.toCell(item.pos);assert.ok(reachable.has(grid.id(x,z)),item.id);
  for(const other of world.interactables.filter(v=>v.floor===item.floor&&v!==item)) assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('barricade board pickups are reachable and separated from other interactions',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.boards.length,3);
 for(const item of extras.boards){
  const entry=PORTALS.find(p=>p.to===item.floor),start={x:entry.destX,z:entry.destZ},grid=new NavigationGrid(world.colliders,item.floor);
  const reachable=new Set(grid.search(start,start,true).cells),[x,z]=grid.toCell(item.pos);assert.ok(reachable.has(grid.id(x,z)),item.id);
  for(const other of world.interactables.filter(v=>v.floor===item.floor&&v!==item))assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('flash components and bench are reachable and do not mask other objects',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.flashObjects.length,4);
 for(const item of extras.flashObjects){
  const entry=PORTALS.find(p=>p.to===item.floor),start={x:entry.destX,z:entry.destZ},grid=new NavigationGrid(world.colliders,item.floor);
  const reachable=new Set(grid.search(start,start,true).cells),[x,z]=grid.toCell(item.pos);assert.ok(reachable.has(grid.id(x,z)),item.id);
  for(const other of world.interactables.filter(v=>v.floor===item.floor&&v!==item)) assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('nursery treasure clues and chest are reachable without masking other interactions',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.nurseryObjects.length,4);
 for(const item of extras.nurseryObjects){
  const entry=PORTALS.find(p=>p.to===item.floor),start=item.floor===0?{x:0,z:6.2}:{x:entry.destX,z:entry.destZ};
  const grid=new NavigationGrid(world.colliders,item.floor),reachable=new Set(grid.search(start,start,true).cells),[x,z]=grid.toCell(item.pos);
  assert.ok(reachable.has(grid.id(x,z)),item.id);
  for(const other of world.interactables.filter(v=>(v.floor||0)===item.floor&&v!==item)) assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('playable old tunnel has a reachable wheel, blocks the exit, then opens a returnable route',async()=>{
 const {TUNNEL_ENTRY}=await import('../src/secret-exit.js');
 const {world,extras}=makeWorld(),start={x:TUNNEL_ENTRY.x,z:TUNNEL_ENTRY.z};
 let grid=new NavigationGrid(world.colliders,5);
 assert.ok(grid.search(start,extras.tunnelWheel.pos).reached,'wheel not reachable');
 assert.equal(grid.search(start,extras.tunnelExit.pos).reached,false,'closed gate should block exit');
 const back=PORTALS.find(p=>p.from===5);assert.ok(grid.search(start,{x:back.x,z:back.z}).reached);
 extras.updateSecret({clue:true,open:true,gate:true});grid=new NavigationGrid(world.colliders,5);
 assert.ok(grid.search(start,extras.tunnelExit.pos).reached,'open exit not reachable');
 extras.updateSecret({clue:true,open:true});assert.equal(extras.tunnelGate.disabled,false);
});

test('tunnel story notes, battery and hiding place are accessible before opening the gate',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.tunnelNotes.length,3);
 const grid=new NavigationGrid(world.colliders,5),accessible=grid.search({x:0,z:5.5},{x:0,z:5.5},true).cells.map(id=>grid.toPosition(id));
 for(const item of [...extras.tunnelNotes,...extras.extraHiding.filter(i=>i.floor===5),...extras.pickups.filter(i=>i.id==='battery-tunnel')]){
  assert.ok(accessible.some(p=>Math.hypot(p.x-item.pos.x,p.z-item.pos.z)<item.radius-.1),`${item.id} unreachable`);
  for(const other of world.interactables.filter(v=>(v.floor||0)===5&&v!==item))assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('tunnel tripwires can be approached and disarmed without touching their trigger radius',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.wires.length,2);
 const grid=new NavigationGrid(world.colliders,5),reachable=grid.search({x:0,z:5.5},{x:0,z:5.5},true).cells.map(id=>grid.toPosition(id));
 for(const wire of extras.wires){
  assert.ok(reachable.some(p=>{const d=Math.hypot(p.x-wire.pos.x,p.z-wire.pos.z);return d>.8&&d<wire.radius-.05;}),`${wire.id} cannot be disarmed`);
  for(const other of world.interactables.filter(v=>(v.floor||0)===5&&v!==wire)) assert.ok(wire.pos.distanceTo(other.pos)>2,`${wire.id} masks ${other.id}`);
 }
});

test('detector parts are reachable and do not hide other interactions',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.detectorParts.length,2);
 for(const item of extras.detectorParts){
  const entry=PORTALS.find(p=>p.to===item.floor),grid=new NavigationGrid(world.colliders,item.floor),start={x:entry.destX,z:entry.destZ};
  const reachable=new Set(grid.search(start,start,true).cells),[x,z]=grid.toCell(item.pos);assert.ok(reachable.has(grid.id(x,z)),item.id);
  for(const other of world.interactables.filter(v=>v.floor===item.floor&&v!==item))assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('hand generators are reachable, individually visible and do not overlap other interactions',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.dynamoObjects.length,3);
 for(const item of extras.dynamoObjects){
   const entry=PORTALS.find(p=>p.to===item.floor),grid=new NavigationGrid(world.colliders,item.floor);
   const cells=new Set(grid.search({x:entry.destX,z:entry.destZ},item.pos,true).cells),[x,z]=grid.toCell(item.pos);
   assert.ok(cells.has(grid.id(x,z)),`${item.id} unreachable`);
   for(const other of world.interactables.filter(i=>i!==item&&(i.floor||0)===item.floor))
     assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
 const item=extras.dynamoObjects[0];extras.updateDynamos([item.id]);assert.equal(item.taken,true);assert.equal(item.group.visible,true);
 extras.updateDynamos([]);assert.equal(item.taken,false);
});

test('family keepsake objects can be reached without hiding other interactions',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.locketObjects.length,3);
 for(const item of extras.locketObjects){
   const entry=PORTALS.find(p=>p.to===item.floor),grid=new NavigationGrid(world.colliders,item.floor);
   const cells=new Set(grid.search({x:entry.destX,z:entry.destZ},item.pos,true).cells),[x,z]=grid.toCell(item.pos);
   assert.ok(cells.has(grid.id(x,z)),`${item.id} unreachable`);
   for(const other of world.interactables.filter(i=>i!==item&&(i.floor||0)===item.floor))
     assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
 const [piece]=extras.locketObjects;extras.updateLocket({pieces:[piece.id],assembled:false});assert.equal(piece.group.visible,false);
 extras.updateLocket({pieces:[],assembled:false});assert.equal(piece.group.visible,true);
});

test('signal fragments, relay stations and receiver are reachable and separated',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.signalObjects.length,7);
 for(const item of extras.signalObjects){
  const entry=PORTALS.find(p=>p.to===item.floor),grid=new NavigationGrid(world.colliders,item.floor);
  const cells=new Set(grid.search({x:entry.destX,z:entry.destZ},item.pos,true).cells),[x,z]=grid.toCell(item.pos);
  assert.ok(cells.has(grid.id(x,z)),`${item.id} unreachable`);
  for(const other of world.interactables.filter(i=>i!==item&&(i.floor||0)===item.floor))
   assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
 const clue=extras.signalObjects.find(i=>i.kind==='signalClue');
 extras.updateSignal({clues:[clue.id],relays:[2,0,1],solved:false});assert.equal(clue.group.visible,false);
 assert.match(extras.signalObjects.find(i=>i.kind==='signalRelay').label,/звезда/);
});

test('powered work lights are accessible, separately switched and have no dynamic shadows',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.workLightObjects.length,3);
 for(const item of extras.workLightObjects){
  const entry=PORTALS.find(p=>p.to===item.floor),grid=new NavigationGrid(world.colliders,item.floor);
  const cells=new Set(grid.search({x:entry.destX,z:entry.destZ},item.pos,true).cells),[x,z]=grid.toCell(item.pos);
  assert.ok(cells.has(grid.id(x,z)),`${item.id} unreachable`);assert.equal(item.lamp.castShadow,false);assert.equal(item.lamp.visible,false);
  for(const other of world.interactables.filter(i=>i!==item&&(i.floor||0)===item.floor))
   assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
 const item=extras.workLightObjects[0];extras.updateWorkLights([item.id]);assert.equal(item.lamp.visible,true);assert.match(item.label,/Выключить/);
 extras.updateWorkLights([]);assert.equal(item.lamp.visible,false);assert.match(item.label,/Включить/);
});

test('clock parts and bench are reachable and do not mask other interactions',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.clockObjects.length,4);
 for(const item of extras.clockObjects){
  const entry=PORTALS.find(p=>p.to===item.floor),grid=new NavigationGrid(world.colliders,item.floor);
  const cells=new Set(grid.search({x:entry.destX,z:entry.destZ},item.pos,true).cells),[x,z]=grid.toCell(item.pos);
  assert.ok(cells.has(grid.id(x,z)),`${item.id} unreachable`);
  for(const other of world.interactables.filter(i=>i!==item&&(i.floor||0)===item.floor))
   assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
 const part=extras.clockObjects[0];extras.updateClockDecoy({parts:[part.id],crafted:false});assert.equal(part.group.visible,false);
 extras.updateClockDecoy({parts:[],crafted:true});assert.match(extras.clockObjects.at(-1).label,/собранный/);
});

test('personal stashes can be reached and never mask existing interactions',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.stashObjects.length,3);
 for(const item of extras.stashObjects){
  const portal=PORTALS.find(p=>p.to===item.floor),grid=new NavigationGrid(world.colliders,item.floor);
  const reach=new Set(grid.search({x:portal.destX,z:portal.destZ},item.pos,true).cells),[x,z]=grid.toCell(item.pos);
  assert.ok(reach.has(grid.id(x,z)),item.id);
  for(const other of world.interactables.filter(i=>i!==item&&i.floor===item.floor))assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('new tactical supplies and charger are reachable without overlapping interactions',()=>{
 const {world,extras}=makeWorld();const objects=[...extras.wedgeSupplies,extras.rechargerObject];assert.equal(objects.length,4);
 for(const item of objects){
  const entry=PORTALS.find(p=>p.to===item.floor),grid=new NavigationGrid(world.colliders,item.floor);
  const reachable=new Set(grid.search({x:entry.destX,z:entry.destZ},item.pos,true).cells),[x,z]=grid.toCell(item.pos);
  assert.ok(reachable.has(grid.id(x,z)),item.id);
  for(const other of world.interactables.filter(i=>i!==item&&i.floor===item.floor))assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('clinic has a navigable return, three wards and non-overlapping reachable interactions',()=>{
 const {world,extras}=makeWorld();const items=extras.clinicObjects;
 assert.equal(items.length,10);const entry=PORTALS.find(p=>p.to===6),exit=PORTALS.find(p=>p.from===6);
 assert.ok(entry&&exit);const start={x:entry.destX,z:entry.destZ},grid=new NavigationGrid(world.colliders,6);
 const reachable=new Set(grid.search(start,start,true).cells);
 for(const item of [...items,{id:'clinic-exit',pos:{x:exit.x,z:exit.z}}]){
  const [x,z]=grid.toCell(item.pos);assert.ok(reachable.has(grid.id(x,z)),`${item.id} is unreachable`);
 }
 for(const item of items){
  for(const other of world.interactables.filter(v=>v.floor===6&&v!==item))assert.ok(Math.hypot(item.pos.x-other.pos.x,item.pos.z-other.pos.z)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('rescue components, transmitter and exit are reachable and do not mask other interactions',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.rescueObjects.length,4);
 for(const item of extras.rescueObjects){
  const entry=PORTALS.find(p=>p.to===item.floor),start={x:entry.destX,z:entry.destZ},grid=new NavigationGrid(world.colliders,item.floor);
  const reachable=new Set(grid.search(start,start,true).cells),[x,z]=grid.toCell(item.pos);
  assert.ok(reachable.has(grid.id(x,z)),`${item.id} unreachable`);
  for(const other of world.interactables.filter(v=>v.floor===item.floor&&v!==item))assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('music memory controls are separately reachable and do not overlap other interactables',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.echoObjects.length,4);
 const entry=PORTALS.find(p=>p.to===6),start={x:entry.destX,z:entry.destZ},grid=new NavigationGrid(world.colliders,6);
 const reachable=new Set(grid.search(start,start,true).cells);
 for(const item of extras.echoObjects){const [x,z]=grid.toCell(item.pos);assert.ok(reachable.has(grid.id(x,z)),`${item.id} unreachable`);
  for(const other of world.interactables.filter(v=>v.floor===6&&v!==item))assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('observed extra-area hiding entries have a reachable, visible approach rather than tracking through walls',async()=>{
 const {hasLineOfSight}=await import('../src/line-of-sight.js');
 const {guardianSeesPlayer}=await import('../src/exposure.js');
 const {canEnterHiding}=await import('../src/hiding.js');
 const {beginHideSearch,tickHideSearch}=await import('../src/hide-search.js');
 const {world,extras}=makeWorld();
 for(const hide of extras.extraHiding){
  const floor=hide.floor,grid=new NavigationGrid(world.colliders,floor),entry=PORTALS.find(p=>p.to===floor),start={x:entry.destX,z:entry.destZ};
  const cells=grid.search(start,start,true).cells.map(id=>grid.toPosition(id));
  const candidates=cells.filter(p=>Math.hypot(p.x-hide.pos.x,p.z-hide.pos.z)<hide.radius-.1&&hasLineOfSight(world.colliders,floor,p,hide.pos,hide.collider));
  let found=false;
  for(const p of candidates){
   const observer=cells.find(m=>{const d=Math.hypot(p.x-m.x,p.z-m.z);return d>=6.2&&d<6.9&&hasLineOfSight(world.colliders,floor,m,p);});
   if(!observer)continue;
   const distance=Math.hypot(p.x-observer.x,p.z-observer.z),visible=hasLineOfSight(world.colliders,floor,observer,p);
   assert.equal(canEnterHiding({cooldown:0,monsterActive:true,sameFloor:true,distance,visible}),null);
   const perceived=guardianSeesPlayer({hidden:false,distance,sightRange:7,visible,flashlightOn:true,battery:100,areaLit:false});
   let search=beginHideSearch({active:true,sameFloor:true,visible,perceived,graceTimer:0,floor,position:p});assert.ok(search);
   const route=grid.search(observer,p);assert.ok(route.reached,`floor ${floor}: search target must be reachable`);
   const arrival=route.path.at(-1)??observer;
   const sight=hasLineOfSight(world.colliders,floor,arrival,p);
   let result=tickHideSearch(search,{hidden:true,active:true,sameFloor:true,distance:Math.hypot(arrival.x-p.x,arrival.z-p.z),visible:sight,dt:.1});
   assert.equal(result.event,'inspecting');assert.ok(result.search.remaining>4.8);
   result=tickHideSearch(result.search,{hidden:true,active:true,sameFloor:true,distance:0,visible:true,dt:5});assert.equal(result.event,'found');
   found=true;break;
  }
  assert.ok(found,`floor ${floor}: no reachable observation point`);
 }
});

test('patient history fragments and reader are reachable and never mask other interactions',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.medicalCaseObjects.length,4);
 for(const item of extras.medicalCaseObjects){
  const entry=PORTALS.find(p=>p.to===item.floor)||{destX:0,destZ:5.5};
  const grid=new NavigationGrid(world.colliders,item.floor),start={x:entry.destX,z:entry.destZ},cells=new Set(grid.search(start,start,true).cells),[x,z]=grid.toCell(item.pos);
  assert.ok(cells.has(grid.id(x,z)),`${item.id} unreachable`);
  for(const other of world.interactables.filter(v=>(v.floor||0)===item.floor&&v!==item))assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('service lift endpoints are reachable, separated from other interactions and update independently',async()=>{
 const {newServiceLift}=await import('../src/service-lift.js');const {world,extras}=makeWorld();assert.equal(extras.liftObjects.length,2);
 for(const item of extras.liftObjects){
  const entry=PORTALS.find(p=>p.to===item.floor),start={x:entry.destX,z:entry.destZ},grid=new NavigationGrid(world.colliders,item.floor),reachable=new Set(grid.search(start,start,true).cells),[x,z]=grid.toCell(item.pos);
  assert.ok(reachable.has(grid.id(x,z)),`${item.id} unreachable`);
  for(const other of world.interactables.filter(v=>(v.floor||0)===item.floor&&v!==item))assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
 extras.updateServiceLift(newServiceLift());assert.match(extras.liftObjects[0].label,/Осмотреть/);
 extras.updateServiceLift({yard:true,clinic:true});assert.match(extras.liftObjects[0].label,/лечебницу/);assert.match(extras.liftObjects[1].label,/двор/);
});

test('live electrical controls are accessible and do not obscure other interactables',async()=>{
 const {newCircuits}=await import('../src/live-circuits.js');const {world,extras}=makeWorld();assert.equal(extras.circuitObjects.length,3);
 for(const item of extras.circuitObjects){
  const entry=PORTALS.find(p=>p.to===item.floor)||{destX:0,destZ:5.5},start={x:entry.destX,z:entry.destZ},grid=new NavigationGrid(world.colliders,item.floor),reachable=new Set(grid.search(start,start,true).cells),[x,z]=grid.toCell(item.pos);
  assert.ok(reachable.has(grid.id(x,z)),`${item.id} unreachable`);
  for(const other of world.interactables.filter(v=>(v.floor||0)===item.floor&&v!==item))assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
 const s=newCircuits(),item=extras.circuitObjects[0];extras.updateCircuits(s,true,6);assert.equal(item.lastPhase,'warning:false');
 extras.updateCircuits({disabled:[item.id],nextShock:0},true,8);assert.match(item.label,/отключён/);
 extras.updateCircuits(s,false,0);assert.match(item.label,/Отключить/);
});

test('quarantine console is reachable and not masked by other ward objects',()=>{
 const {world,extras}=makeWorld(),item=extras.quarantineDoor,entry=PORTALS.find(p=>p.to===6),grid=new NavigationGrid(world.colliders,6),start={x:entry.destX,z:entry.destZ},reachable=new Set(grid.search(start,start,true).cells),[x,z]=grid.toCell(item.pos);
 assert.ok(reachable.has(grid.id(x,z)));for(const other of world.interactables.filter(v=>(v.floor||0)===6&&v!==item))assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
});

test('respirator components, spare and workbench are reachable without masking other interactions',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.maskObjects.length,4);
 for(const item of extras.maskObjects){
  const entry=PORTALS.find(p=>p.to===item.floor),grid=new NavigationGrid(world.colliders,item.floor),start={x:entry.destX,z:entry.destZ};
  const reachable=new Set(grid.search(start,start,true).cells),[x,z]=grid.toCell(item.pos);
  assert.ok(reachable.has(grid.id(x,z)),`${item.id} unreachable`);
  for(const other of world.interactables.filter(v=>(v.floor||0)===item.floor&&v!==item))assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('obscurant components and bench are reachable and do not mask other interactions',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.smokeObjects.length,4);
 for(const item of extras.smokeObjects){
  const entry=PORTALS.find(p=>p.to===item.floor),grid=new NavigationGrid(world.colliders,item.floor),start={x:entry.destX,z:entry.destZ};
  const reachable=new Set(grid.search(start,start,true).cells),[x,z]=grid.toCell(item.pos);
  assert.ok(reachable.has(grid.id(x,z)),`${item.id} unreachable`);
  for(const other of world.interactables.filter(v=>(v.floor||0)===item.floor&&v!==item))assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('sweeping detector controls are reachable, independent and do not mask other objects',async()=>{
 const {newWatchlights}=await import('../src/watchlights.js');const {world,extras}=makeWorld();assert.equal(extras.watchObjects.length,3);
 for(const item of extras.watchObjects){
  const entry=PORTALS.find(p=>p.to===item.floor),grid=new NavigationGrid(world.colliders,item.floor),start={x:entry.destX,z:entry.destZ};
  const reachable=new Set(grid.search(start,start,true).cells),[x,z]=grid.toCell(item.pos);
  assert.ok(reachable.has(grid.id(x,z)),`${item.id} unreachable`);
  for(const other of world.interactables.filter(v=>(v.floor||0)===item.floor&&v!==item))assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
 const state=newWatchlights();extras.updateWatchlights(state,true,0);assert.ok(extras.watchObjects.every(o=>o.beam.visible));
 state.disabled.push(extras.watchObjects[0].id);extras.updateWatchlights(state,true,0);assert.equal(extras.watchObjects[0].beam.visible,false);assert.equal(extras.watchObjects[1].beam.visible,true);
});

test('portable medical supplies are accessible without masking other interactions',()=>{
 const {world,extras}=makeWorld();assert.equal(extras.medicalSupplies.length,4);
 for(const item of extras.medicalSupplies){
  const entry=PORTALS.find(p=>p.to===item.floor),grid=new NavigationGrid(world.colliders,item.floor),start={x:entry.destX,z:entry.destZ};
  const reachable=new Set(grid.search(start,start,true).cells),[x,z]=grid.toCell(item.pos);
  assert.ok(reachable.has(grid.id(x,z)),`${item.id} unreachable`);
  for(const other of world.interactables.filter(v=>(v.floor||0)===item.floor&&v!==item))assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});

test('shuffled resources remain reachable on their own floor and restore their original locations',()=>{
 const {world,extras}=makeWorld(),items=extras.pickups.filter(item=>['battery-basement','stone-basement','photo-basement','battery-attic','stone-attic','photo-attic','battery-garage','stone-yard','photo-yard'].includes(item.id));assert.equal(items.length,9);
 const original=items.map(item=>[item.pos.x,item.pos.z]);
 for(const seed of [1,42,12345,2147483647]){
  extras.shuffleResources(seed);
  for(const item of items){const entry=PORTALS.find(p=>p.to===item.floor),grid=new NavigationGrid(world.colliders,item.floor),start={x:entry.destX,z:entry.destZ},reachable=new Set(grid.search(start,start,true).cells),[x,z]=grid.toCell(item.pos);assert.ok(reachable.has(grid.id(x,z)),`${item.id} unreachable for seed ${seed}`);assert.equal(item.group.position.x,item.pos.x);assert.equal(item.group.position.z,item.pos.z);}
 }
 extras.shuffleResources(0);assert.deepEqual(items.map(item=>[item.pos.x,item.pos.z]),original);
});

test('three survey cabinets match reachable real hiding places with clear interaction lines',async()=>{
 const {SHELTER_SITES}=await import('../src/shelter-survey.js');const {hasLineOfSight}=await import('../src/line-of-sight.js');const {world,extras}=makeWorld();
 for(const site of SHELTER_SITES){
  const item=extras.extraHiding.find(i=>i.floor===site.floor);assert.ok(item);assert.equal(item.pos.x,site.x);assert.equal(item.pos.z,site.z);
  const entry=PORTALS.find(p=>p.to===site.floor),grid=new NavigationGrid(world.colliders,site.floor),start={x:entry.destX,z:entry.destZ};
  const positions=grid.search(start,start,true).cells.map(id=>grid.toPosition(id));
  const candidate=positions.find(p=>Math.hypot(p.x-site.x,p.z-site.z)<item.radius-.15&&hasLineOfSight(world.colliders,site.floor,p,item.pos,item.collider)&&world.interactables.filter(i=>(i.floor||0)===site.floor&&i!==item&&(!i.group||!i.taken)&&Math.hypot(p.x-i.pos.x,p.z-i.pos.z)<i.radius).every(i=>Math.hypot(p.x-i.pos.x,p.z-i.pos.z)>=Math.hypot(p.x-site.x,p.z-site.z)));
  assert.ok(candidate,`no reachable interaction point for ${site.name}`);console.log(`Survey ${site.floor}: ${candidate.x},${candidate.z}`);
 }
});


test('yard course objects have distinct reachable interaction points and a connected route',()=>{
 const {world,extras}=makeWorld(),entry=PORTALS.find(p=>p.to===4),grid=new NavigationGrid(world.colliders,4),start={x:entry.destX,z:entry.destZ};
 const reachable=new Set(grid.search(start,start,true).cells);assert.equal(extras.yardTrialObjects.length,4);
 for(const item of extras.yardTrialObjects){
  const [x,z]=grid.toCell(item.pos);assert.ok(reachable.has(grid.id(x,z)),item.id);
  for(const other of world.interactables.filter(i=>i.floor===4&&i!==item))assert.ok(item.pos.distanceTo(other.pos)>2,`${item.id} overlaps ${other.id}`);
 }
});
