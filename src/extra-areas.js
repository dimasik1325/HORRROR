import { YARD_START, YARD_POINTS } from './yard-trial.js';
import { createResourceShuffler } from './resource-shuffle.js';
import { MEDICAL_SUPPLIES } from './medical-kit.js';
import { WATCHLIGHTS, WATCH_RANGE, WATCH_HALF_ANGLE, watchAngle } from './watchlights.js';
import { SMOKE_PARTS, SMOKE_BENCH } from './smoke-device.js';
import { MASK_PARTS, MASK_SPARE, MASK_BENCH } from './gas-mask.js';
import { QUARANTINE_CONSOLE } from './quarantine-ending.js';
import { CIRCUITS, circuitPhase } from './live-circuits.js';
import { LIFT_ENDPOINTS, liftReady } from './service-lift.js';
import { CASE_FRAGMENTS, CASE_READER } from './medical-case.js';
import { ECHO_PANEL, ECHO_BUTTONS } from './echo-memory.js';
import { RESCUE_PARTS, RESCUE_CONSOLE, RESCUE_DOOR } from './rescue-call.js';
import { CLINIC_NOTES, CLINIC_VALVES, CLINIC_DIALS, CLINIC_ARCHIVE, CLINIC_SYMBOLS } from './clinic.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { fitGarageModel } from './garage-model.js';
import { LOCKET_PIECES, LOCKET_TABLE } from './locket.js';
import { SIGNAL_CLUES, SIGNAL_RELAYS, SIGNAL_RECEIVER, SIGNAL_SYMBOLS } from './signal-puzzle.js';
import { DYNAMOS } from './dynamos.js';
import { WORK_LIGHTS } from './work-lights.js';
import { CLOCK_PARTS, CLOCK_BENCH } from './clock-decoy.js';
import { STASHES } from './supply-stashes.js';
import { MEMENTOS } from './mementos.js';
import { SUPPLIES } from './supplies.js';
import { WORKSHOP_OBJECTS, WORKSHOP_ORDER } from './workshop-puzzle.js';
import { GARAGE_PARTS, GARAGE_PANEL } from './garage-quest.js';
import { RADIOS } from './radios.js';
import { DETECTOR_PARTS } from './detector.js';
import { WIRES } from './tripwires.js';
import { TUNNEL_NOTES } from './tunnel-notes.js';
import { NURSERY_NOTES, NURSERY_CHEST } from './nursery.js';
import { FLASH_PARTS, FLASH_BENCH } from './flash-device.js';
import { BARRICADE_SUPPLIES } from './barricades.js';
import { WEDGE_SUPPLIES } from './door-wedges.js';
import { RECHARGER } from './battery-recharger.js';
import { SECRET_CLUE, SECRET_HATCH, TUNNEL_WHEEL, TUNNEL_EXIT } from './secret-exit.js';
import { TRAPS } from './traps.js';
import { PUMP_VALVE, PUMP_PANEL } from './pump-quest.js';
import { ATTIC_OBJECTS, ATTIC_SYMBOLS } from './attic-puzzle.js';

// Additional spaces use separate collision/render layers. Transfers are
// explicit interactions, like the existing staircase, not physical slopes.
export const AREA_NAMES = {0:'Этаж 1',1:'Этаж 2',2:'Подвал и мастерская',3:'Чердак',4:'Двор и гараж',5:'Старый ход',6:'Забытая лечебница'};
export const PORTALS = [
  {from:0, to:2, x:3.6, z:2.1, destX:0, destZ:5.5, label:'Спуститься в подвал'},
  {from:2, to:0, x:0, z:6.4, destX:3.6, destZ:2.1, label:'Вернуться в прихожую'},
  {from:1, to:3, x:0, z:6.5, destX:0, destZ:5.5, label:'Подняться на чердак'},
  {from:3, to:1, x:0, z:6.4, destX:0, destZ:5.7, label:'Спуститься на второй этаж'},
  {from:0, to:4, x:-2.3, z:7, destX:0, destZ:5.5, label:'Открыть заднюю дверь', requiresOpen:true},
  {from:4, to:0, x:0, z:6.4, destX:-2.3, destZ:6.6, label:'Вернуться в дом'},
  {from:5, to:2, x:0, z:6.4, destX:-9, destZ:-6.7, label:'Вернуться к люку в подвале'},
  {from:5, to:6, x:8, z:5, destX:0, destZ:5.5, label:'Войти в забытую лечебницу'},
  {from:6, to:5, x:0, z:6.4, destX:8, destZ:5, label:'Вернуться в старый ход'},
];
export const RECORDINGS = [
  {id:'rec-basement',floor:2,x:-6,z:-10,title:'Запись 1: Подвал',text:'Если ты слышишь это, я уже ушла. Папа прятал в подвале записи о Хранителе. Я нашла его мастерскую, но не нашла самого папу. Не верь голосу за стеной.'},
  {id:'rec-attic',floor:3,x:6,z:-9,title:'Запись 2: Чердак',text:'На чердаке лежат наши фотографии. На одной из них за окном стоит человек, хотя в тот день во дворе никого не было. Мама сказала не показывать снимок отцу.'},
  {id:'rec-yard',floor:4,x:6,z:-10,title:'Запись 3: Гараж',text:'Я пыталась выехать через гараж. Двигатель завёлся, но ворота были заперты снаружи. Я оставила здесь диктофон, чтобы ты не искал меня в машине.'},
];
export const BATTERIES = [
  {id:'battery-kitchen',floor:0,x:9,z:-6},
  {id:'battery-library',floor:0,x:-9,z:-12},
  {id:'battery-upstairs',floor:1,x:8,z:4},
  {id:'battery-basement',floor:2,x:6,z:-10},
  {id:'battery-attic',floor:3,x:-6,z:-9},
  {id:'battery-garage',floor:4,x:9.2,z:-12},
  {id:'battery-tunnel',floor:5,x:-6,z:-6},
];

export function buildExtraAreas(scene, world) {
  const groups = new Map(), pickups = [];
  const materials = {
    concrete:new THREE.MeshStandardMaterial({color:0x4e4b45,roughness:1}),
    plaster:new THREE.MeshStandardMaterial({color:0x665c4e,roughness:1}),
    timber:new THREE.MeshStandardMaterial({color:0x594334,roughness:.95}),
    ground:new THREE.MeshStandardMaterial({color:0x343d31,roughness:1}),
    metal:new THREE.MeshStandardMaterial({color:0x77746b,metalness:.55,roughness:.6}),
    glow:new THREE.MeshBasicMaterial({color:0xc9ab69}),
    water:new THREE.MeshStandardMaterial({color:0x506b71,roughness:.22,metalness:.35,transparent:true,opacity:.68}),
    blue:new THREE.MeshStandardMaterial({color:0x5d9eb7,metalness:.45,roughness:.4}),
  };
  const level = (floor) => {
    const group = new THREE.Group(); group.position.y=floor*3.4; scene.add(group); group.visible=false; groups.set(floor,group); return group;
  };
  function box(group,floor,x,z,w,h,d,mat,y=h/2,solid=false) {
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; group.add(mesh);
    if(solid) world.colliders.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,floor});
    return mesh;
  }
  function room(floor, base, wall) {
    const g=level(floor);
    box(g,floor,0,-4,22,.15,24,base,-.08);
    if (floor !== 4) box(g,floor,0,-4,22,.15,24,wall,3.2);
    box(g,floor,-10.85,-4,.3,3.2,24,wall,1.6,true);
    box(g,floor,10.85,-4,.3,3.2,24,wall,1.6,true);
    box(g,floor,0,-15.85,22,3.2,.3,wall,1.6,true);
    box(g,floor,0,7.85,22,3.2,.3,wall,1.6,true);
    return g;
  }
  const basement=room(2,materials.concrete,materials.concrete);
  // Shallow flood water; the player can wade through it without getting stuck.
  const floodWater=box(basement,2,-5,-10,10,.04,11,materials.water,.025);
  // Doorway through partition connects cellar to the father's workshop.
  for(const [z,d] of [[-12,8], [2,11]]) box(basement,2,1,z,.25,3.2,d,materials.plaster,1.6,true);
  for(const [x,z] of [[-8,-10],[-6,-3],[6,-11],[6,-3]]) {
    box(basement,2,x,z,2,.7,.9,materials.timber,.35,true);
    box(basement,2,x,z,1.6,.08,.65,materials.metal,.73);
  }
  for(const [x,z] of [[-9,-14],[-9,-13],[-9,-12]]) box(basement,2,x,z,1.4,1.8,.7,materials.metal,.9,true);
  // Pipe and valve are visual props, not hidden quest requirements.
  const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,17,10),materials.metal); pipe.rotation.x=Math.PI/2; pipe.position.set(-9,2.8,-4); basement.add(pipe);
  const valve=new THREE.Mesh(new THREE.TorusGeometry(.3,.04,8,18),materials.metal); valve.position.set(-9,1.8,-5); basement.add(valve);
  const attic=room(3,materials.timber,materials.plaster);
  for(const z of [-12,-6,0,6]) box(attic,3,0,z,21,.2,.22,materials.timber,2.8);
  for(const [x,z] of [[-7,-10],[-5,-4],[5,-11],[7,-3],[-7,3],[7,3]]) {
    box(attic,3,x,z,1.3,.9,1.1,materials.timber,.45,true);
    box(attic,3,x,z,1.35,.08,1.15,materials.metal,.94);
  }
  const yard=room(4,materials.ground,materials.plaster);
  const moon=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0xaeb7c5})); moon.position.set(-6,12,-20); yard.add(moon);
  // Garage occupies the back right; the wide opening is visibly unobstructed.
  for(const [x,w] of [[2.25,4.5],[9.25,3.5]]) box(yard,4,x,-7,w,3.1,.22,materials.metal,1.55,true);
  // The original static collider remains in place during play. The grouped
  // model moves only during the non-interactive garage ending.
  const garageCar=new THREE.Group();garageCar.position.set(7,0,-11.5);yard.add(garageCar);
  const carFallback=new THREE.Group();garageCar.add(carFallback);
  const carBody=new THREE.Mesh(new THREE.BoxGeometry(2.8,1.1,4),materials.metal);carBody.position.y=.65;carBody.castShadow=true;carBody.receiveShadow=true;carFallback.add(carBody);
  world.colliders.push({minX:5.6,maxX:8.4,minZ:-13.5,maxZ:-9.5,floor:4});
  for(const x of [-1.2,1.2]) for(const z of [-1.5,1.5]) {
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.18,12),materials.concrete); wheel.rotation.z=Math.PI/2; wheel.position.set(x,.35,z); carFallback.add(wheel);
  }
  const carReady=new Promise(resolve=>{
    new GLTFLoader().load(`${import.meta.env?.BASE_URL || './'}models/family-sedan.glb`,gltf=>{
      try{
        if(!fitGarageModel(gltf.scene))throw Error('Invalid sedan geometry');
        garageCar.add(gltf.scene);carFallback.visible=false;garageCar.userData.sketchfab=true;resolve(true);
      }catch(error){console.warn('Garage car model:',error);resolve(false);}
    },undefined,error=>{console.warn('Garage car model:',error);resolve(false);});
  });
  for(const [x,z] of [[-8,-11],[-7,-5],[-8,2]]) {
    box(yard,4,x,z,.35,2.3,.35,materials.timber,1.15,true);
    const leaves=new THREE.Mesh(new THREE.ConeGeometry(1.2,2.2,8),materials.ground); leaves.position.set(x,2.4,z); yard.add(leaves);
  }
  // The old passage is a traversable collision layer with bends and a mechanical gate.
  const tunnel=room(5,materials.concrete,materials.concrete);
  for(const [z,leftEnd,rightStart] of [[1,-2,2],[-4,1,5],[-9,-5,-1],[-12,-1.2,1.2]]){
    box(tunnel,5,(-11+leftEnd)/2,z,leftEnd+11,3.2,.3,materials.plaster,1.6,true);
    box(tunnel,5,(rightStart+11)/2,z,11-rightStart,3.2,.3,materials.plaster,1.6,true);
  }
  for(const [x,z] of [[-7,-7],[5,-2],[-5,3]])box(tunnel,5,x,z,1.2,.4,.8,materials.timber,.2,false);
  // Rusted crossbeams and pipes are non-solid dressing, kept clear of the route.
  for(const z of [5,0,-5,-10,-14]){
    box(tunnel,5,0,z,21,.16,.18,materials.metal,2.85,false);
    for(const x of [-10.5,10.5]) box(tunnel,5,x,z,.16,2.8,.18,materials.metal,1.4,false);
  }
  const tunnelPipe=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,22,8),materials.metal);
  tunnelPipe.rotation.x=Math.PI/2;tunnelPipe.position.set(-10.5,2.45,-4);tunnel.add(tunnelPipe);

  // Three connected wards with alternating doorways and an unobstructed exit.
  // The ward is a distinct collision and visibility layer, not a teleporting prop.
  const clinic=room(6,materials.concrete,materials.plaster);
  for(const [z,leftEnd,rightStart] of [[0,-2,2],[-7,-2,2]]){
    box(clinic,6,(-11+leftEnd)/2,z,leftEnd+11,3.2,.3,materials.concrete,1.6,true);
    box(clinic,6,(rightStart+11)/2,z,11-rightStart,3.2,.3,materials.concrete,1.6,true);
  }
  for(const [x,z] of [[-9,5],[9,5],[-9,-3],[9,-3],[-9,-10],[9,-10]]){
    box(clinic,6,x,z,1.4,.5,2,materials.metal,.25,true);
    box(clinic,6,x,z,1.3,.12,1.9,materials.plaster,.56,false);
  }
  for(const z of [3,-4,-11]) box(clinic,6,0,z,.1,.1,20,materials.metal,2.8,false);
  const clinicObjects=[...CLINIC_NOTES,...CLINIC_VALVES,...CLINIC_DIALS,CLINIC_ARCHIVE].map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);clinic.add(group);
    const indicator=new THREE.Mesh(new THREE.SphereGeometry(.10,8,6),new THREE.MeshStandardMaterial({color:0xd4a968,emissive:0x694112}));
    const body=new THREE.Mesh(spec.kind==='clinicValve'?new THREE.TorusGeometry(.25,.06,8,16):new THREE.BoxGeometry(.55,.35,.3),materials.metal);
    body.position.y=.8;group.add(body);indicator.position.set(0,1.08,.12);group.add(indicator);
    if(spec.kind==='clinicValve'){
      const plume=new THREE.Mesh(new THREE.ConeGeometry(.65,1.5,10,1,true),new THREE.MeshBasicMaterial({color:0x96aa8a,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}));
      plume.position.y=1.4;group.add(plume);group.userData.plume=plume;
    }
    const item={...spec,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.2,group,indicator,taken:false};world.interactables.push(item);return item;
  });
  function updateClinic(state){
    for(const item of clinicObjects){
      if(item.kind==='clinicNote'){item.taken=state.notes.includes(item.id);item.group.visible=!item.taken;}
      if(item.kind==='clinicValve'){
        const closed=state.closed.includes(item.id);item.label=closed?'Вентиль перекрыт':CLINIC_VALVES.find(v=>v.id===item.id).label;
        item.group.userData.plume.visible=!closed;item.indicator.material.color.setHex(closed?0x78bb8b:0xd4a968);
      }
      if(item.kind==='clinicDial')item.label=`Диск ${item.index+1}: ${CLINIC_SYMBOLS[state.dials[item.index]]}`;
      if(item.kind==='clinicArchive')item.label=state.solved?'Архив лечебницы открыт':CLINIC_ARCHIVE.label;
    }
  }

  const quarantineDoor=(()=>{
    const spec=QUARANTINE_CONSOLE,group=new THREE.Group();group.position.set(spec.x,0,spec.z);clinic.add(group);
    const panel=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.8,.18),materials.metal);panel.position.y=.9;group.add(panel);
    const marker=new THREE.Mesh(new THREE.BoxGeometry(.25,.25,.04),materials.glow);marker.position.set(0,1.15,.12);group.add(marker);
    const item={...spec,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.2,group};world.interactables.push(item);return item;
  })();
  const circuitObjects=CIRCUITS.map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);groups.get(spec.floor).add(group);
    const cable=new THREE.Mesh(new THREE.BoxGeometry(1.25,.05,.12),materials.metal);cable.position.y=.05;group.add(cable);
    const indicator=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),new THREE.MeshStandardMaterial({color:0x6c8172,emissive:0x203527}));indicator.position.y=.18;group.add(indicator);
    const item={...spec,label:`Отключить кабель: ${spec.name}`,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.2,group,indicator,lastPhase:null};world.interactables.push(item);return item;
  });
  function updateCircuits(s,powerOn,seconds){for(const item of circuitObjects){
    const phase=circuitPhase(item,seconds,powerOn,s.disabled).phase,key=phase+':'+s.disabled.includes(item.id);if(item.lastPhase===key)continue;item.lastPhase=key;
    const colors={off:[0x6c8172,0x203527],safe:[0x6cc183,0x164f27],warning:[0xe9bf4f,0x6e490b],live:[0xe0634f,0x792417]};
    item.indicator.material.color.setHex(colors[phase][0]);item.indicator.material.emissive.setHex(colors[phase][1]);
    item.label=s.disabled.includes(item.id)?`Кабель отключён: ${item.name}`:`Отключить кабель: ${item.name}`;
  }}
  const liftObjects=LIFT_ENDPOINTS.map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);groups.get(spec.floor).add(group);
    const platform=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,.1,12),materials.metal);platform.position.y=.06;group.add(platform);
    const post=new THREE.Mesh(new THREE.BoxGeometry(.2,1.3,.2),materials.metal);post.position.set(.5,.65,0);group.add(post);
    const indicator=new THREE.Mesh(new THREE.SphereGeometry(.11,8,6),new THREE.MeshStandardMaterial({color:0xad6f50,emissive:0x542011}));indicator.position.set(.5,1.35,0);group.add(indicator);
    const item={...spec,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.05,group,indicator};world.interactables.push(item);return item;
  });
  function updateServiceLift(s){for(const item of liftObjects){
    const enabled=item.floor===4?s.yard:s.clinic;item.label=enabled?(liftReady(s)?`Поехать на подъёмнике: ${item.floor===4?'в лечебницу':'во двор'}`:'Осмотреть включённую сторону подъёмника'):LIFT_ENDPOINTS.find(e=>e.id===item.id).label;
    item.indicator.material.color.setHex(enabled?0x7abf91:0xad6f50);item.indicator.material.emissive.setHex(enabled?0x225b35:0x542011);
  }}
  const yardTrialObjects=[YARD_START,...YARD_POINTS].map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);yard.add(group);
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,1,8),materials.metal);pole.position.y=.5;group.add(pole);
    const indicator=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),new THREE.MeshStandardMaterial({color:0xd5af68,emissive:0x503616}));indicator.position.y=1.08;group.add(indicator);
    const item={...spec,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.05,group,indicator};world.interactables.push(item);return item;
  });
  function updateYardTrialObjects(s){for(const item of yardTrialObjects){
    const next=s.status==='active'&&(item.kind==='yardTrialStart'?s.stage===3:item.index===s.stage);
    item.indicator.material.emissive.setHex(next?0x238048:0x503616);
    item.label=item.kind==='yardTrialStart'?(s.status==='complete'?'Тренировка двора завершена':s.status==='active'?(s.stage===3?'Завершить тренировку':'Тренировка идёт'):'Начать тренировку обхода двора'):item.label;
  }}
  const medicalSupplies=MEDICAL_SUPPLIES.map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);groups.get(spec.floor).add(group);
    const body=new THREE.Mesh(new THREE.BoxGeometry(.42,.27,.28),materials.metal);body.position.y=.55;group.add(body);
    const marker=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),spec.type==='calm'?materials.blue:materials.glow);marker.position.y=.76;group.add(marker);
    const item={...spec,label:`Взять: ${spec.name}`,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.05,group,taken:false};world.interactables.push(item);return item;
  });
  function updateMedicalSupplies(state){for(const item of medicalSupplies){item.taken=state.collected.includes(item.id);item.group.visible=!item.taken;}}
  const watchObjects=WATCHLIGHTS.map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);groups.get(spec.floor).add(group);
    const post=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,1.2,8),materials.metal);post.position.y=.6;group.add(post);
    const eye=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),new THREE.MeshStandardMaterial({color:0xeab75b,emissive:0x503010}));eye.position.y=1.3;group.add(eye);
    const coords=[];for(let i=0;i<16;i++){const a=-WATCH_HALF_ANGLE+2*WATCH_HALF_ANGLE*i/16,b=-WATCH_HALF_ANGLE+2*WATCH_HALF_ANGLE*(i+1)/16;coords.push(0,0,0,Math.sin(a)*WATCH_RANGE,0,Math.cos(a)*WATCH_RANGE,Math.sin(b)*WATCH_RANGE,0,Math.cos(b)*WATCH_RANGE);}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    const beam=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:0xffbc52,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false}));beam.position.y=.06;group.add(beam);
    const item={...spec,label:`Отключить датчик: ${spec.name}`,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.05,group,eye,beam};world.interactables.push(item);return item;
  });
  function updateWatchlights(state,powerOn,seconds){for(const item of watchObjects){const enabled=powerOn&&!state.disabled.includes(item.id);item.beam.visible=enabled;item.beam.rotation.y=watchAngle(item,seconds);item.eye.material.emissive.setHex(enabled?0x503010:0x080808);item.label=state.disabled.includes(item.id)?`Датчик отключён: ${item.name}`:`Отключить датчик: ${item.name}`;}}
  const smokeObjects=[...SMOKE_PARTS,SMOKE_BENCH].map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);groups.get(spec.floor).add(group);
    const body=new THREE.Mesh(new THREE.CylinderGeometry(.17,.2,.38,10),materials.metal);body.position.y=.55;group.add(body);
    const marker=new THREE.Mesh(new THREE.SphereGeometry(.11,8,6),materials.glow);marker.position.y=.85;group.add(marker);
    const item={...spec,label:spec.label||`Взять: ${spec.name}`,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.05,group,taken:false};world.interactables.push(item);return item;
  });
  function updateSmokeParts(state){for(const item of smokeObjects)if(item.kind==='smokePart'){item.taken=state.parts.includes(item.id);item.group.visible=!item.taken;}}
  const maskObjects=[...MASK_PARTS,MASK_SPARE,MASK_BENCH].map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);groups.get(spec.floor).add(group);
    const body=new THREE.Mesh(new THREE.BoxGeometry(.55,.32,.4),materials.metal);body.position.y=.65;group.add(body);
    const marker=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),materials.blue);marker.position.y=.94;group.add(marker);
    const item={...spec,label:spec.label||`Взять: ${spec.name}`,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.05,group,taken:false};world.interactables.push(item);return item;
  });
  function updateGasMask(state){for(const item of maskObjects){if(item.kind==='maskPart'||item.kind==='maskSpare'){item.taken=item.kind==='maskSpare'?state.spareFound:state.parts.includes(item.id);item.group.visible=!item.taken;}}}
  const medicalCaseObjects=[...CASE_FRAGMENTS,CASE_READER].map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);groups.get(spec.floor).add(group);
    const body=new THREE.Mesh(new THREE.BoxGeometry(.55,.25,.4),spec.kind==='caseReader'?materials.metal:materials.timber);body.position.y=.6;group.add(body);
    const marker=new THREE.Mesh(new THREE.BoxGeometry(.35,.04,.25),materials.glow);marker.position.y=.76;group.add(marker);
    const item={...spec,label:spec.label||`Взять: ${spec.name}`,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.05,group,taken:false};world.interactables.push(item);return item;
  });
  function updateMedicalCase(state){for(const item of medicalCaseObjects){if(item.kind==='caseFragment'){item.taken=state.fragments.includes(item.id);item.group.visible=!item.taken;}}}
  const echoObjects=[ECHO_PANEL,...ECHO_BUTTONS].map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);clinic.add(group);
    const body=new THREE.Mesh(new THREE.BoxGeometry(.6,.45,.35),materials.metal);body.position.y=.65;group.add(body);
    const color=spec.kind==='echoPanel'?0xc9ab69:[0x75a2b7,0xd3b276,0xc77e7e][spec.index];
    const marker=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),new THREE.MeshBasicMaterial({color}));marker.position.set(0,.98,0);group.add(marker);
    const item={...spec,label:spec.label||`Нота: ${spec.name}`,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.05,group};world.interactables.push(item);return item;
  });
  const rescueObjects=[...RESCUE_PARTS,RESCUE_CONSOLE,RESCUE_DOOR].map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);groups.get(spec.floor).add(group);
    const door=spec.kind==='rescueDoor';
    const body=new THREE.Mesh(new THREE.BoxGeometry(door?1.2:.55,door?2.0:.4,door?.12:.3),door?materials.timber:materials.metal);
    body.position.set(door?.55:0,door?1:.8,0);group.add(body);
    const indicator=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),materials.glow);indicator.position.set(door?.8:0,door?1.2:1.08,.2);group.add(indicator);
    const item={...spec,label:spec.label||`Взять: ${spec.name}`,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.15,group,taken:false};
    world.interactables.push(item);return item;
  });
  function updateRescue(state){for(const item of rescueObjects){
    if(item.kind==='rescuePart'){item.taken=state.parts.includes(item.id);item.group.visible=!item.taken;}
    if(item.kind==='rescueConsole')item.label=state.called?'Сигнал спасателям передан':'Осмотреть аварийный передатчик';
  }}
  const rescueDoor=rescueObjects.find(item=>item.kind==='rescueDoor');

  const gateMesh=box(tunnel,5,0,-12,2.2,2.5,.18,materials.metal,1.25,false);
  const gateCollider={minX:-1.1,maxX:1.1,minZ:-12.09,maxZ:-11.91,floor:5,disabled:false};world.colliders.push(gateCollider);
  const wheelGroup=new THREE.Group();wheelGroup.position.set(TUNNEL_WHEEL.x,0,TUNNEL_WHEEL.z);tunnel.add(wheelGroup);
  const wheel=new THREE.Mesh(new THREE.TorusGeometry(.38,.07,8,20),materials.metal);wheel.position.y=1;wheelGroup.add(wheel);
  const wheelItem={...TUNNEL_WHEEL,pos:new THREE.Vector3(TUNNEL_WHEEL.x,0,TUNNEL_WHEEL.z),radius:1.3,group:wheelGroup};world.interactables.push(wheelItem);
  const exitGroup=new THREE.Group();exitGroup.position.set(TUNNEL_EXIT.x,0,TUNNEL_EXIT.z);tunnel.add(exitGroup);
  box(exitGroup,5,0,0,1.4,2.2,.12,materials.timber,1.1,false);
  const exitItem={...TUNNEL_EXIT,pos:new THREE.Vector3(TUNNEL_EXIT.x,0,TUNNEL_EXIT.z),radius:1.4,group:exitGroup};world.interactables.push(exitItem);
  // Lamps are emissive meshes, not additional expensive per-pixel lights.
  for(const [floor,g] of groups) for(const [x,z] of [[-6,-8],[6,-8],[0,2]]) box(g,floor,x,z,.2,.06,.2,materials.glow,3.0);
  function addPickup(spec,id,label,kind) {
    const parent=spec.floor===0 ? world.lower : spec.floor===1 ? world.upper.group : groups.get(spec.floor);
    const group=new THREE.Group(); group.position.set(spec.x,.8,spec.z); parent.add(group);
    if(kind==='battery') {
      const body=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.28,10),materials.blue); body.rotation.z=Math.PI/2; group.add(body);
    } else {
      const body=new THREE.Mesh(new THREE.BoxGeometry(.35,.12,.22),materials.metal); group.add(body);
      const button=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),materials.glow); button.position.set(0,.075,0); group.add(button);
    }
    const item={id,kind,label,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.65,floor:spec.floor,group,taken:false};
    world.interactables.push(item); pickups.push(item);
  }
  for(const rec of RECORDINGS) addPickup(rec,rec.id,'Взять запись: '+rec.title,'recording');
  for(const battery of BATTERIES) addPickup(battery,battery.id,'Взять батарейку','battery');
  for(const p of PORTALS) {
    const parent=p.from===0 ? world.lower : p.from===1 ? world.upper.group : groups.get(p.from);
    const sign = new THREE.Group(); sign.position.set(p.x,0,p.z); parent.add(sign);
    const panel=new THREE.Mesh(new THREE.BoxGeometry(p.requiresOpen ? 1.1 : .5,p.requiresOpen ? 2.0 : .6,.12),materials.metal);
    panel.position.y=p.requiresOpen ? 1 : 1.4; sign.add(panel);
    const mark=new THREE.Mesh(new THREE.BoxGeometry(.25,.08,.04),materials.glow); mark.position.set(0,p.requiresOpen ? 1.4 : 1.4,.08); sign.add(mark);
    const entry={id:'portal',portal:p,label:p.label,pos:new THREE.Vector3(p.x,0,p.z),radius:1.25,floor:p.from,sign};
    world.interactables.push(entry);
  }
  // Shared geometry and materials keep the fifty optional details inexpensive.
  const memoryGeometries=[new THREE.BoxGeometry(.28,.10,.20),new THREE.CylinderGeometry(.11,.11,.08,12),new THREE.BoxGeometry(.24,.04,.30),new THREE.SphereGeometry(.12,10,7)];
  const memoryNew=new THREE.MeshStandardMaterial({color:0xb99c6c,emissive:0x594a2b,roughness:.8});
  const memorySeen=new THREE.MeshStandardMaterial({color:0x6d6759,roughness:.9});
  const memories=MEMENTOS.map((spec,index)=>{
    const mesh=new THREE.Mesh(memoryGeometries[index % memoryGeometries.length],memoryNew);
    mesh.position.set(spec.x,.12,spec.z); mesh.rotation.y=(index%4)*Math.PI/4;
    groups.get(spec.floor).add(mesh);
    const item={id:spec.id,kind:'memory',label:'Осмотреть: '+spec.title,pos:new THREE.Vector3(spec.x,0,spec.z),radius:.9,floor:spec.floor,mesh,spec};
    world.interactables.push(item); return item;
  });
  const stoneGeo=new THREE.DodecahedronGeometry(.14,0), photoGeo=new THREE.BoxGeometry(.3,.025,.22);
  const stoneMat=new THREE.MeshStandardMaterial({color:0x929189,roughness:1});
  const photoMat=new THREE.MeshStandardMaterial({color:0xe7d5ae,emissive:0x5d4c2f,roughness:.9});
  for(const spec of SUPPLIES) {
    const group=new THREE.Group(); group.position.set(spec.x,.16,spec.z); groups.get(spec.floor).add(group);
    group.add(new THREE.Mesh(spec.kind==='stoneSupply'?stoneGeo:photoGeo,spec.kind==='stoneSupply'?stoneMat:photoMat));
    const item={id:spec.id,kind:spec.kind,label:spec.kind==='stoneSupply'?'Подобрать камень':'Взглянуть на семейное фото',pos:new THREE.Vector3(spec.x,0,spec.z),radius:1,floor:spec.floor,group,taken:false};
    world.interactables.push(item); pickups.push(item);
  }
  const shuffleResources=createResourceShuffler(pickups);
  // Workshop switches and cache are non-solid: they do not obstruct navigation.
  const switchColors={amber:0xd59f3e,blue:0x4c9acb,red:0xb85449};
  const puzzleItems=[];
  for (const spec of WORKSHOP_OBJECTS) {
    const group=new THREE.Group(); group.position.set(spec.x,0,spec.z); basement.add(group);
    const base=new THREE.Mesh(new THREE.BoxGeometry(.65,.65,.4),materials.timber); base.position.y=.4; group.add(base);
    let indicator=null;
    if(spec.kind==='workshopSwitch') {
      const lever=new THREE.Mesh(new THREE.CylinderGeometry(.05,.07,.5,8),materials.metal); lever.position.y=.85; lever.rotation.z=.35; group.add(lever);
      indicator=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),new THREE.MeshStandardMaterial({color:switchColors[spec.color],emissive:switchColors[spec.color],emissiveIntensity:.25}));
      indicator.position.set(.1,1.15,0); group.add(indicator);
    } else if(spec.kind==='workshopClue') {
      const paper=new THREE.Mesh(new THREE.BoxGeometry(.43,.025,.3),materials.glow); paper.position.y=.74; group.add(paper);
    } else {
      base.material=materials.metal;
      indicator=new THREE.Mesh(new THREE.BoxGeometry(.13,.13,.06),new THREE.MeshStandardMaterial({color:0xb35f3e,emissive:0x732000}));
      indicator.position.set(0,.45,.21); group.add(indicator);
    }
    const item={...spec,pos:new THREE.Vector3(spec.x,0,spec.z),floor:2,radius:1.15,group,indicator};
    puzzleItems.push(item); world.interactables.push(item);
  }
  function updateWorkshop(state) {
    for (const item of puzzleItems) {
      if(item.kind==='workshopSwitch') {
        const activated=WORKSHOP_ORDER.indexOf(item.color)<state.progress;
        item.indicator.material.emissiveIntensity=activated?1:.25;
      }
      if(item.kind==='workshopCache') {
        item.indicator.material.color.setHex(state.claimed?0x77776a:state.progress===3?0x72cc8e:0xb35f3e);
        item.indicator.material.emissive.setHex(state.claimed?0x111111:state.progress===3?0x226a39:0x732000);
        item.label=state.claimed?'Осмотреть открытый тайник':'Открыть тайник мастерской';
      }
    }
  }
  // The three independent discs show their current symbol in the interaction prompt.
  const atticObjects=ATTIC_OBJECTS.map(spec=>{
    const group=new THREE.Group(); group.position.set(spec.x,0,spec.z); attic.add(group);
    const base=new THREE.Mesh(new THREE.BoxGeometry(.65,.5,.45),materials.timber); base.position.y=.3; group.add(base);
    const marker=new THREE.Mesh(spec.kind==='atticClue'?new THREE.BoxGeometry(.45,.03,.3):new THREE.TorusGeometry(.22,.05,8,20),
      new THREE.MeshStandardMaterial({color:0xd3b071,emissive:0x604119}));
    marker.position.y=.6; marker.rotation.x=-Math.PI/2; group.add(marker);
    const item={...spec,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group,marker}; world.interactables.push(item); return item;
  });
  function updateAttic(state){
    for(const item of atticObjects) if(item.kind==='atticDisc') {
      item.label=`Диск ${item.index+1}: ${ATTIC_SYMBOLS[state.discs[item.index]]}${state.solved?' (настроен)':' — повернуть'}`;
      item.marker.rotation.z=state.discs[item.index]*Math.PI/2;
      item.marker.material.emissive.setHex(state.solved?0x236b36:0x604119);
    }
  }
  const pumpItems=[PUMP_VALVE,PUMP_PANEL].map(spec=>{
    const group=new THREE.Group(); group.position.set(spec.x,0,spec.z); basement.add(group);
    const body=new THREE.Mesh(new THREE.BoxGeometry(.7,.8,.4),materials.metal); body.position.y=.45; group.add(body);
    const indicator=new THREE.Mesh(spec.kind==='pumpValve'?new THREE.TorusGeometry(.22,.055,8,20):new THREE.SphereGeometry(.1,10,8),
      new THREE.MeshStandardMaterial({color:0xc66b50,emissive:0x813519}));
    indicator.position.set(0,.85,.23); group.add(indicator);
    const item={...spec,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group,indicator}; world.interactables.push(item); return item;
  });
  function updatePump(state){
    floodWater.visible=!state.drained;
    for(const item of pumpItems){
      const done=item.kind==='pumpValve'?state.valve:state.drained;
      item.label=item.kind==='pumpValve'?(done?'Впускной клапан закрыт':'Перекрыть впускной клапан'):(done?'Насос работает':'Осмотреть насос');
      item.indicator.material.color.setHex(done?0x79ce90:0xc66b50); item.indicator.material.emissive.setHex(done?0x24683a:0x813519);
      if(item.kind==='pumpValve') item.indicator.rotation.z=done?Math.PI/2:0;
    }
  }
  // Solid hiding cabinets use the same rules as the wardrobes in the house.
  const extraHiding=[];
  for(const spec of [{floor:2,x:-7,z:2},{floor:3,x:9,z:-5},{floor:4,x:8,z:-2},{floor:5,x:8,z:-2},{floor:6,x:-8,z:-5.4}]) {
    const group=new THREE.Group(); group.position.set(spec.x,0,spec.z); groups.get(spec.floor).add(group);
    const body=new THREE.Mesh(new THREE.BoxGeometry(1.2,2,.6),materials.timber); body.position.y=1; group.add(body);
    const seam=new THREE.Mesh(new THREE.BoxGeometry(.025,1.7,.03),materials.metal); seam.position.set(0,1,.32); group.add(seam);
    const collider={minX:spec.x-.6,maxX:spec.x+.6,minZ:spec.z-.3,maxZ:spec.z+.3,floor:spec.floor}; world.colliders.push(collider);
    const item={id:'hide',label:'Спрятаться в шкафу',floor:spec.floor,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.7,collider,group};
    world.interactables.push(item); extraHiding.push(item);
  }
  const traps=TRAPS.map(spec=>{
    const group=new THREE.Group(); group.position.set(spec.x,.08,spec.z); groups.get(spec.floor).add(group);
    const base=new THREE.Mesh(new THREE.BoxGeometry(.85,.12,.55),materials.metal); group.add(base);
    const indicator=new THREE.Mesh(new THREE.SphereGeometry(.10,10,8),new THREE.MeshStandardMaterial({color:0xb88c55,emissive:0x553312})); indicator.position.y=.14; group.add(indicator);
    const item={...spec,kind:'snare',label:'Взвести сигнальную ловушку',pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group,indicator};
    world.interactables.push(item); return item;
  });
  function updateTraps(state){
    for(const item of traps){
      const armed=state.armed.includes(item.id), spent=state.spent.includes(item.id);
      item.label=spent?'Ловушка разряжена':armed?'Ловушка взведена':'Взвести сигнальную ловушку';
      item.indicator.material.color.setHex(spent?0x555555:armed?0x8ee3a3:0xb88c55);
      item.indicator.material.emissive.setHex(spent?0x111111:armed?0x256a36:0x553312);
    }
  }
  const secretItems=[SECRET_CLUE,SECRET_HATCH].map(spec=>{
    const group=new THREE.Group(); group.position.set(spec.x,0,spec.z); groups.get(spec.floor).add(group);
    const mesh=new THREE.Mesh(spec.kind==='secretClue'?new THREE.BoxGeometry(.55,.05,.4):new THREE.CylinderGeometry(.55,.55,.12,20),
      spec.kind==='secretClue'?materials.glow:materials.metal);
    mesh.position.y=spec.kind==='secretClue'?.6:.07; group.add(mesh);
    const item={...spec,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group,mesh}; world.interactables.push(item); return item;
  });
  function updateSecret(state){
    const hatch=secretItems.find(item=>item.kind==='secretHatch');
    hatch.label=state.open?'Спуститься в старый ход':'Осмотреть люк старого хода';
    hatch.mesh.rotation.z=state.open?.6:0;
    gateCollider.disabled=Boolean(state.gate);gateMesh.visible=!state.gate;wheel.rotation.z=state.gate?Math.PI/2:0;
    wheelItem.label=state.gate?'Решётка поднята':'Повернуть колесо решётки';
  }
  const boards=BARRICADE_SUPPLIES.map(spec=>{
    const group=new THREE.Group(); group.position.set(spec.x,.15,spec.z); groups.get(spec.floor).add(group);
    const plank=new THREE.Mesh(new THREE.BoxGeometry(.95,.12,.22),materials.timber); plank.rotation.y=.5; group.add(plank);
    const item={...spec,kind:'board',label:'Подобрать доску для баррикады',pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group,taken:false};
    world.interactables.push(item); return item;
  });
  function updateBoards(state){for(const item of boards){item.taken=state.collected.includes(item.id);item.group.visible=!item.taken;}}
  const wedgeSupplies=WEDGE_SUPPLIES.map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,.1,spec.z);groups.get(spec.floor).add(group);
    const piece=new THREE.Mesh(new THREE.ConeGeometry(.18,.35,4),materials.timber);piece.rotation.z=Math.PI/2;group.add(piece);
    const item={...spec,kind:'wedgeSupply',label:'Подобрать дверной клин',pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group,taken:false};
    world.interactables.push(item);return item;
  });
  function updateWedgeSupplies(state){for(const item of wedgeSupplies){item.taken=state.collected.includes(item.id);item.group.visible=!item.taken;}}
  const rechargerGroup=new THREE.Group();rechargerGroup.position.set(RECHARGER.x,0,RECHARGER.z);basement.add(rechargerGroup);
  const rechargerBody=new THREE.Mesh(new THREE.BoxGeometry(.75,.55,.5),materials.metal);rechargerBody.position.y=.3;rechargerGroup.add(rechargerBody);
  const rechargerLamp=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),materials.blue);rechargerLamp.position.set(0,.53,.26);rechargerGroup.add(rechargerLamp);
  const rechargerObject={...RECHARGER,pos:new THREE.Vector3(RECHARGER.x,0,RECHARGER.z),radius:1.1,group:rechargerGroup};world.interactables.push(rechargerObject);
  const wires=WIRES.map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,.06,spec.z);tunnel.add(group);
    const cable=new THREE.Mesh(new THREE.BoxGeometry(1.35,.06,.08),materials.blue);group.add(cable);
    const marker=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshStandardMaterial({color:0xe6b65c,emissive:0x88520a}));marker.position.set(.62,.08,0);group.add(marker);
    const item={...spec,kind:'tripwire',label:'Обезвредить сигнальную растяжку',pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.5,group,marker};
    world.interactables.push(item);return item;
  });
  function updateWires(state){for(const item of wires){const spent=state.disabled.includes(item.id)||state.tripped.includes(item.id);item.group.visible=!spent;item.taken=spent;}}
  const tunnelNotes=TUNNEL_NOTES.map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,.55,spec.z);tunnel.add(group);
    const paper=new THREE.Mesh(new THREE.BoxGeometry(.4,.04,.3),materials.glow);group.add(paper);
    const item={...spec,kind:'tunnelNote',label:'Прочитать: '+spec.title,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group,taken:false};
    world.interactables.push(item);return item;
  });
  function updateTunnelNotes(seen){for(const item of tunnelNotes){item.taken=seen.includes(item.id);item.group.visible=!item.taken;}}
  const nurseryObjects=[...NURSERY_NOTES,NURSERY_CHEST].map(spec=>{
    const parent=spec.floor===0?world.lower:groups.get(spec.floor);
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);parent.add(group);
    const chest=spec.kind==='nurseryChest';
    const mesh=new THREE.Mesh(chest?new THREE.BoxGeometry(.95,.6,.6):new THREE.BoxGeometry(.36,.05,.26),chest?materials.timber:materials.glow);
    mesh.position.y=chest?.35:.55;group.add(mesh);
    if(chest){const lock=new THREE.Mesh(new THREE.BoxGeometry(.12,.16,.05),materials.blue);lock.position.set(0,.4,.32);group.add(lock);}
    const item={...spec,label:spec.label||`Прочитать записку детской игры ${spec.order}`,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.15,group,mesh,taken:false};
    world.interactables.push(item);return item;
  });
  function updateNursery(state){for(const item of nurseryObjects){
    if(item.kind==='nurseryNote'){item.taken=state.notes.includes(item.id);item.group.visible=!item.taken;}
    else {item.label=state.opened?'Сундук детской открыт':'Осмотреть сундук в детской';item.mesh.rotation.x=state.opened?-.2:0;}
  }}
  // Distinct hand-crank silhouette and indicator; used units stay in the world.
  const dynamoObjects=DYNAMOS.map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);groups.get(spec.floor).add(group);
    const base=new THREE.Mesh(new THREE.BoxGeometry(.55,.75,.42),materials.metal);base.position.y=.38;group.add(base);
    const wheel=new THREE.Mesh(new THREE.TorusGeometry(.24,.04,8,16),materials.timber);wheel.position.set(.37,.62,0);wheel.rotation.y=Math.PI/2;group.add(wheel);
    const lamp=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial({color:0x9be0a1}));lamp.position.set(0,.7,.22);group.add(lamp);
    const item={...spec,kind:'dynamo',label:'Завести ручной генератор (+35% заряда, шум)',pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group,lamp,taken:false};
    world.interactables.push(item);return item;
  });
  function updateDynamos(used){for(const item of dynamoObjects){item.taken=used.includes(item.id);item.lamp.material.color.setHex(item.taken?0x353535:0x9be0a1);}}
  // Independent receiver, tuning relays and fragments are non-solid and remain
  // separate from existing interactions. Each relay shows its current symbol.
  const signalObjects=[...SIGNAL_CLUES,...SIGNAL_RELAYS,SIGNAL_RECEIVER].map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);groups.get(spec.floor).add(group);
    const isClue=spec.kind==='signalClue';
    const body=new THREE.Mesh(new THREE.BoxGeometry(isClue?.38:.55,isClue?.06:.7,isClue?.3:.42),isClue?materials.glow:materials.metal);
    body.position.y=isClue?.45:.35;group.add(body);
    const dial=new THREE.Mesh(new THREE.TorusGeometry(.12,.025,8,16),materials.glow);dial.position.set(0,.52,.22);if(!isClue)group.add(dial);
    const item={...spec,label:spec.label||`Прочитать фрагмент сигнала: ${spec.name}`,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group,dial,taken:false};
    world.interactables.push(item);return item;
  });
  function updateSignal(state){for(const item of signalObjects){
    if(item.kind==='signalClue'){item.taken=state.clues.includes(item.id);item.group.visible=!item.taken;}
    if(item.kind==='signalRelay'){item.label=`Реле ${item.index+1}: ${SIGNAL_SYMBOLS[state.relays[item.index]]}`;item.dial.rotation.z=state.relays[item.index]*Math.PI*2/3;}
    if(item.kind==='signalReceiver')item.label=state.solved?'Осмотреть работающий приёмник':'Проверить приёмник сестры';
  }}
  // One unshadowed local light per area; disabled lamps do not contribute to
  // rendering. Labels and emissive indicator work without color perception.
  const workLightObjects=WORK_LIGHTS.map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);groups.get(spec.floor).add(group);
    const post=new THREE.Mesh(new THREE.BoxGeometry(.12,1.6,.12),materials.metal);post.position.y=.8;group.add(post);
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.16,12,8),new THREE.MeshBasicMaterial({color:0x49463b}));bulb.position.y=1.68;group.add(bulb);
    const lamp=new THREE.PointLight(0xffdf9b,25,6,2);lamp.position.y=1.68;lamp.castShadow=false;lamp.visible=false;group.add(lamp);
    const item={...spec,kind:'workLight',label:'Включить рабочую лампу',pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group,bulb,lamp,taken:false};
    world.interactables.push(item);return item;
  });
  function updateWorkLights(active){for(const item of workLightObjects){
    const on=active.includes(item.id);item.lamp.visible=on;item.bulb.material.color.setHex(on?0xffe3a5:0x49463b);
    item.label=on?'Выключить рабочую лампу':'Включить рабочую лампу';
  }}
  // Clock parts use different silhouettes; the workbench is an interaction,
  // not a solid obstacle that could block paths or overlap other stations.
  const clockObjects=[...CLOCK_PARTS,CLOCK_BENCH].map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);groups.get(spec.floor).add(group);
    const bench=spec.kind==='clockBench';
    const body=new THREE.Mesh(bench?new THREE.BoxGeometry(.7,.7,.5):new THREE.TorusGeometry(.15,.04,8,16),bench?materials.timber:materials.metal);
    body.position.y=bench?.35:.45;if(!bench)body.rotation.x=Math.PI/2;group.add(body);
    const item={...spec,label:spec.label||`Взять деталь будильника: ${spec.name}`,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group,taken:false};
    world.interactables.push(item);return item;
  });
  function updateClockDecoy(state){for(const item of clockObjects){
    if(item.kind==='clockPart'){item.taken=state.parts.includes(item.id);item.group.visible=!item.taken;}
    else item.label=state.crafted?'Осмотреть собранный будильник':CLOCK_BENCH.label;
  }}
  // Small objects have different silhouettes; the work surface remains visible.
  const locketObjects=[...LOCKET_PIECES,LOCKET_TABLE].map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);groups.get(spec.floor).add(group);
    const isTable=spec.kind==='locketTable';
    const body=new THREE.Mesh(isTable?new THREE.BoxGeometry(.8,.65,.55):new THREE.BoxGeometry(.28,.05,.22),isTable?materials.timber:materials.glow);
    body.position.y=isTable?.325:.35;group.add(body);
    if(isTable){const frame=new THREE.Mesh(new THREE.TorusGeometry(.13,.025,8,16),materials.metal);frame.rotation.x=Math.PI/2;frame.position.y=.69;group.add(frame);}
    const item={...spec,label:spec.label||`Взять: ${spec.name}`,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group,taken:false};
    world.interactables.push(item);return item;
  });
  function updateLocket(state){for(const item of locketObjects){
    if(item.kind==='locketPiece'){item.taken=state.pieces.includes(item.id);item.group.visible=!item.taken;}
    else item.label=state.assembled?'Осмотреть восстановленный медальон':LOCKET_TABLE.label;
  }}
  const detectorParts=DETECTOR_PARTS.map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,.35,spec.z);groups.get(spec.floor).add(group);
    const body=new THREE.Mesh(new THREE.TorusGeometry(.16,.045,8,16),materials.metal);group.add(body);
    const item={...spec,label:`Взять деталь детектора: ${spec.name}`,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group,taken:false};
    world.interactables.push(item);return item;
  });
  function updateDetector(state){for(const item of detectorParts){item.taken=state.parts.includes(item.id);item.group.visible=!item.taken;}}
  const flashObjects=[...FLASH_PARTS,FLASH_BENCH].map(spec=>{
    const group=new THREE.Group(); group.position.set(spec.x,.35,spec.z); groups.get(spec.floor).add(group);
    const body=new THREE.Mesh(spec.kind==='flashBench'?new THREE.BoxGeometry(.65,.45,.5):new THREE.CylinderGeometry(.13,.13,.35,12),materials.blue); group.add(body);
    const item={...spec,label:spec.label || `Взять деталь вспышки: ${spec.name}`,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group,taken:false};
    world.interactables.push(item);return item;
  });
  function updateFlash(state){for(const item of flashObjects){if(item.kind==='flashPart'){item.taken=state.parts.includes(item.id);item.group.visible=!item.taken;}else item.label=state.crafted?'Осмотреть устройство вспышки':'Собрать защитную вспышку';}}
  const stashObjects=STASHES.map(spec=>{
    const group=new THREE.Group();group.position.set(spec.x,0,spec.z);groups.get(spec.floor).add(group);
    const body=new THREE.Mesh(new THREE.BoxGeometry(.8,.5,.55),materials.timber);body.position.y=.25;group.add(body);
    const band=new THREE.Mesh(new THREE.BoxGeometry(.82,.07,.57),materials.metal);band.position.y=.48;group.add(band);
    const item={...spec,kind:'stash',label:'Открыть личный тайник',pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group};
    world.interactables.push(item);return item;
  });
  // Objects belonging to the optional garage route have their own saved state.
  const partGeometries=[new THREE.CylinderGeometry(.08,.08,.35,10),new THREE.TorusGeometry(.12,.035,8,16),new THREE.BoxGeometry(.26,.34,.16)];
  const partMaterial=new THREE.MeshStandardMaterial({color:0xd3b071,emissive:0x5b3e1c,roughness:.65});
  const garageParts=GARAGE_PARTS.map((spec,index)=>{
    const group=new THREE.Group(); group.position.set(spec.x,.3,spec.z); groups.get(spec.floor).add(group);
    const mesh=new THREE.Mesh(partGeometries[index],partMaterial); group.add(mesh);
    const item={...spec,kind:'garagePart',label:`Взять: ${spec.name}`,pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group};
    world.interactables.push(item); return item;
  });
  const garageGroup=new THREE.Group(); garageGroup.position.set(GARAGE_PANEL.x,0,GARAGE_PANEL.z); yard.add(garageGroup);
  const panel=new THREE.Mesh(new THREE.BoxGeometry(.65,1.2,.3),materials.metal); panel.position.y=.6; garageGroup.add(panel);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),new THREE.MeshStandardMaterial({color:0xc66b50,emissive:0x813519})); lamp.position.set(0,.9,.17); garageGroup.add(lamp);
  const garageControl={id:'garage-control',kind:'garageControl',label:'Осмотреть гараж и машину',floor:4,pos:new THREE.Vector3(GARAGE_PANEL.x,0,GARAGE_PANEL.z),radius:1.1,group:garageGroup};
  world.interactables.push(garageControl);
  function updateGarage(state) {
    for(const item of garageParts) { item.taken=state.parts.includes(item.id); item.group.visible=!item.taken; }
    garageControl.label=state.repaired?'Уехать на машине':'Осмотреть гараж и машину';
    lamp.material.color.setHex(state.repaired?0x7bd89c:0xc66b50);
    lamp.material.emissive.setHex(state.repaired?0x266e3d:0x813519);
  }
  const radios=RADIOS.map(spec=>{
    const group=new THREE.Group(); group.position.set(spec.x,.55,spec.z); groups.get(spec.floor).add(group);
    const body=new THREE.Mesh(new THREE.BoxGeometry(.6,.38,.25),materials.metal); group.add(body);
    const speaker=new THREE.Mesh(new THREE.CircleGeometry(.12,16),materials.concrete); speaker.position.set(-.12,0,.13); group.add(speaker);
    const indicator=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),new THREE.MeshStandardMaterial({color:0x91b974,emissive:0x355720})); indicator.position.set(.17,.05,.14); group.add(indicator);
    const item={...spec,kind:'radio',label:'Включить радио (отвлечь)',pos:new THREE.Vector3(spec.x,0,spec.z),radius:1.1,group,indicator};
    world.interactables.push(item); return item;
  });
  function updateRadios(used) {
    for(const radio of radios) {
      const spent=used.has(radio.id); radio.label=spent?'Радио разряжено':'Включить радио (отвлечь)';
      radio.indicator.material.color.setHex(spent?0x555555:0x91b974);
      radio.indicator.material.emissive.setHex(spent?0x101010:0x355720);
    }
  }
  function markMemories(seen) { for(const item of memories) item.mesh.material=seen.has(item.id)?memorySeen:memoryNew; }
  return {groups,shuffleResources,yardTrialObjects,updateYardTrialObjects,medicalSupplies,updateMedicalSupplies,watchObjects,updateWatchlights,smokeObjects,updateSmokeParts,maskObjects,updateGasMask,quarantineDoor,circuitObjects,updateCircuits,liftObjects,updateServiceLift,medicalCaseObjects,updateMedicalCase,echoObjects,rescueObjects,rescueDoor,updateRescue,clinicObjects,updateClinic,pickups,memories,markMemories,puzzleItems,updateWorkshop,garageParts,garageControl,updateGarage,radios,updateRadios,atticObjects,updateAttic,pumpItems,updatePump,extraHiding,traps,updateTraps,secretItems,updateSecret,tunnelGate:gateCollider,tunnelWheel:wheelItem,tunnelExit:exitItem,tunnelNotes,updateTunnelNotes,wires,updateWires,boards,updateBoards,wedgeSupplies,updateWedgeSupplies,rechargerObject,flashObjects,updateFlash,detectorParts,updateDetector,nurseryObjects,updateNursery,dynamoObjects,updateDynamos,locketObjects,updateLocket,signalObjects,updateSignal,workLightObjects,updateWorkLights,clockObjects,updateClockDecoy,stashObjects,garageCar,carReady};
}
