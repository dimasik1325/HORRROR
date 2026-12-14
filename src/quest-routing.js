import { yardTrialGoal } from './yard-trial.js';
import { WATCHLIGHTS } from './watchlights.js';
import { SMOKE_PARTS, SMOKE_BENCH } from './smoke-device.js';
import { MASK_PARTS, MASK_BENCH } from './gas-mask.js';
import { QUARANTINE_CONSOLE, quarantineMissing } from './quarantine-ending.js';
import { CIRCUITS } from './live-circuits.js';
import { LIFT_ENDPOINTS, liftReady, liftTransitions } from './service-lift.js';
import { CASE_FRAGMENTS, CASE_READER } from './medical-case.js';
import { ECHO_PANEL } from './echo-memory.js';
import { RESCUE_PARTS, RESCUE_CONSOLE, RESCUE_DOOR } from './rescue-call.js';
import { CLINIC_NOTES, CLINIC_VALVES, CLINIC_DIALS, CLINIC_ARCHIVE, CLINIC_ANSWER } from './clinic.js';
import { LOCKET_PIECES, LOCKET_TABLE } from './locket.js';
import { SIGNAL_CLUES, SIGNAL_RELAYS, SIGNAL_RECEIVER, SIGNAL_ANSWER } from './signal-puzzle.js';
import { CLOCK_PARTS, CLOCK_BENCH } from './clock-decoy.js';
import { DETECTOR_PARTS } from './detector.js';
import { NURSERY_NOTES, NURSERY_CHEST } from './nursery.js';
import { FLASH_PARTS, FLASH_BENCH } from './flash-device.js';
import { SECRET_CLUE, SECRET_HATCH, TUNNEL_WHEEL, TUNNEL_EXIT } from './secret-exit.js';
import { PUMP_VALVE, PUMP_PANEL } from './pump-quest.js';
import { ATTIC_OBJECTS, ATTIC_SOLUTION } from './attic-puzzle.js';
import { PORTALS } from './extra-areas.js';
import { GARAGE_PARTS, GARAGE_PANEL } from './garage-quest.js';
import { WORKSHOP_OBJECTS, WORKSHOP_ORDER } from './workshop-puzzle.js';

// Only the next action is marked. Map routes stay on the player's current
// collision layer, so crossing a floor always points to the relevant transfer.
const STAIRS = {0:{x:1.1,z:6.1},1:{x:1.1,z:1.3}};
const TRANSITIONS = [
  ...PORTALS.map(p=>({from:p.from,to:p.to,x:p.x,z:p.z,label:p.label})),
  {from:2,to:5,x:SECRET_HATCH.x,z:SECRET_HATCH.z,label:'Спуститься в старый ход'},
  {from:0,to:1,...STAIRS[0],label:'Подняться на второй этаж'},
  {from:1,to:0,...STAIRS[1],label:'Спуститься на первый этаж'},
];
function nextTransition(from,to,serviceLift) {
  const transitions=[...TRANSITIONS,...liftTransitions(serviceLift)];
  const queue=[{floor:from,first:null}], visited=new Set([from]);
  for(let i=0;i<queue.length;i++) {
    const current=queue[i];
    for(const edge of transitions.filter(e=>e.from===current.floor)) {
      if(visited.has(edge.to)) continue;
      const first=current.first || edge;
      if(edge.to===to) return first;
      visited.add(edge.to); queue.push({floor:edge.to,first});
    }
  }
  return null;
}
export function optionalGoal(kind,{garage,workshop,attic,pump,secret,flashDevice,nursery,floor,detector,locket,signalPuzzle,clockDecoy,clinic,rescue,echo,medicalCase,serviceLift,circuits,gasMask,smokeDevice,watchlights,yardTrial}) {
  if(kind==='yardTrial' && yardTrial)return yardTrialGoal(yardTrial);
  if(kind==='watchlights' && watchlights){const next=WATCHLIGHTS.find(c=>!watchlights.disabled.includes(c.id));return next?{...next,label:`Отключить датчик: ${next.name}`}:{complete:true,label:'Все датчики движения отключены.'};}
  if(kind==='smokeDevice' && smokeDevice){if(smokeDevice.crafted)return {complete:true,label:smokeDevice.used?'Дымовая завеса израсходована.':'Дымовая завеса готова.'};const part=SMOKE_PARTS.find(p=>!smokeDevice.parts.includes(p.id));return part?{...part,label:`Взять: ${part.name}`}:SMOKE_BENCH;}
  if(kind==='gasMask' && gasMask){if(gasMask.built)return {complete:true,label:'Респиратор собран.'};const part=MASK_PARTS.find(p=>!gasMask.parts.includes(p.id));return part?{...part,label:`Взять: ${part.name}`}:MASK_BENCH;}
  if(kind==='quarantine')return QUARANTINE_CONSOLE;
  if(kind==='circuits' && circuits){const next=CIRCUITS.find(c=>!circuits.disabled.includes(c.id));return next?{...next,label:`Отключить кабель: ${next.name}`}:{complete:true,label:'Все повреждённые кабели отключены.'};}
  if(kind==='serviceLift' && serviceLift){if(liftReady(serviceLift))return {complete:true,label:'Служебный подъёмник работает.'};return LIFT_ENDPOINTS.find(p=>!(p.floor===4?serviceLift.yard:serviceLift.clinic));}
  if(kind==='medicalCase' && medicalCase){if(medicalCase.solved)return {complete:true,label:'История пациентки восстановлена.'};const fragment=CASE_FRAGMENTS.find(f=>!medicalCase.fragments.includes(f.id));return fragment?{...fragment,label:`Взять: ${fragment.name}`}:CASE_READER;}
  if(kind==='echo' && echo)return echo.solved?{complete:true,label:'Музыкальный код восстановлен.'}:ECHO_PANEL;
  if(kind==='rescue' && rescue) {
    if(rescue.called)return RESCUE_DOOR;
    const part=RESCUE_PARTS.find(p=>!rescue.parts.includes(p.id));
    return part?{...part,label:`Найти: ${part.name}`}:RESCUE_CONSOLE;
  }
  if(kind==='clinicGas' && clinic) {
    return CLINIC_VALVES.find(v=>!clinic.closed.includes(v.id)) ?? {complete:true,label:'Все утечки лечебницы перекрыты.'};
  }
  if(kind==='clinic' && clinic) {
    if(clinic.solved)return {complete:true,label:'Архив лечебницы открыт.'};
    const note=CLINIC_NOTES.find(n=>!clinic.notes.includes(n.id));if(note)return note;
    const dial=CLINIC_DIALS.find(d=>clinic.dials[d.index]!==CLINIC_ANSWER[d.index]);
    return dial?{...dial,label:`Настроить диск ${dial.index+1} по записям`}:CLINIC_ARCHIVE;
  }
  if(kind==='clock' && clockDecoy) {
    if(clockDecoy.crafted)return {complete:true,label:'Механический будильник собран.'};
    const part=CLOCK_PARTS.find(p=>!clockDecoy.parts.includes(p.id));
    return part?{...part,label:`Найти деталь будильника: ${part.name}`}:CLOCK_BENCH;
  }
  if(kind==='signal' && signalPuzzle) {
    if(signalPuzzle.solved)return {complete:true,label:'Сигнал сестры восстановлен.'};
    const clue=SIGNAL_CLUES.find(c=>!signalPuzzle.clues.includes(c.id));
    if(clue)return {...clue,label:`Найти фрагмент сигнала: ${clue.name}`};
    const relay=SIGNAL_RELAYS.find(r=>signalPuzzle.relays[r.index]!==SIGNAL_ANSWER[r.index]);
    return relay?relay:SIGNAL_RECEIVER;
  }
  if(kind==='locket' && locket) {
    if(locket.assembled)return {complete:true,label:'Медальон восстановлен.'};
    const piece=LOCKET_PIECES.find(p=>!locket.pieces.includes(p.id));
    return piece?{...piece,label:`Найти: ${piece.name}`}:LOCKET_TABLE;
  }
  if(kind==='detector' && detector) {
    if(detector.built)return {complete:true,label:'Детектор Хранителя собран.'};
    const part=DETECTOR_PARTS.find(p=>!detector.parts.includes(p.id));
    if(part)return {...part,label:`Найти деталь детектора: ${part.name}`};
    const cache=WORKSHOP_OBJECTS.find(item=>item.kind==='workshopCache');
    return {floor:2,x:cache.x,z:cache.z,label:'Собрать детектор в тайнике мастерской'};
  }
  if(kind==='nursery' && nursery) {
    if(nursery.opened)return {complete:true,label:'Сундук детской открыт.'};
    const note=NURSERY_NOTES.find(n=>!nursery.notes.includes(n.id));
    return note?{...note,label:`Найти записку детской игры ${note.order} (${note.area})`}:NURSERY_CHEST;
  }
  if(kind==='flash' && flashDevice) {
    if(flashDevice.crafted)return {complete:true,label:flashDevice.used?'Вспышка израсходована.':'Вспышка готова.'};
    const part=FLASH_PARTS.find(p=>!flashDevice.parts.includes(p.id));
    return part?{...part,label:`Найти деталь вспышки: ${part.name}`}:FLASH_BENCH;
  }
  if(kind==='secret' && secret) {
    if(floor===5) return secret.gate?TUNNEL_EXIT:TUNNEL_WHEEL;
    return secret.clue?{...SECRET_HATCH,label:secret.open?'Спуститься в старый ход':SECRET_HATCH.label}:SECRET_CLUE;
  }
  if(kind==='pump' && pump) {
    if(pump.drained) return {complete:true,label:'Подвал уже осушен.'};
    return pump.valve?PUMP_PANEL:PUMP_VALVE;
  }
  if(kind==='attic' && attic) {
    if(attic.solved) return {complete:true,label:'Мелодия сестры восстановлена.'};
    const item=!attic.clue ? ATTIC_OBJECTS[0] : ATTIC_OBJECTS.find(v=>v.kind==='atticDisc' && attic.discs[v.index]!==ATTIC_SOLUTION[v.index]);
    return {...item,label:item.kind==='atticClue'?item.label:`Настроить диск ${item.index+1}`};
  }
  if(kind==='workshop') {
    if(workshop.claimed) return {complete:true,label:'Тайник мастерской уже открыт.'};
    let object;
    if(!workshop.clue) object=WORKSHOP_OBJECTS.find(item=>item.kind==='workshopClue');
    else if(workshop.progress<3) object=WORKSHOP_OBJECTS.find(item=>item.color===WORKSHOP_ORDER[workshop.progress]);
    else object=WORKSHOP_OBJECTS.find(item=>item.kind==='workshopCache');
    return {floor:2,x:object.x,z:object.z,label:object.label};
  }
  if(kind==='garage') {
    const part=GARAGE_PARTS.find(item=>!garage.parts.includes(item.id));
    if(part) return {floor:part.floor,x:part.x,z:part.z,label:`Найти: ${part.name}`};
    return {...GARAGE_PANEL,label:garage.repaired?'Уехать на машине':'Подготовить машину'};
  }
  return null;
}
export function routeForOptional(kind,context) {
  if(kind==='rescue' && context.rescue && !context.rescue.called) {
    const part=RESCUE_PARTS.find(p=>!context.rescue.parts.includes(p.id));
    if((part?.floor===5 || !part) && !context.secret?.open){const route=routeForOptional('secret',context);return route?{...route,label:'Для аварийного сигнала: '+route.label}:null;}
    if(!part && !context.powerOn){
      const edge=context.floor===0?null:nextTransition(context.floor,0,context.serviceLift);
      return edge?{x:edge.x,z:edge.z,label:`${edge.label} → восстановить питание для передатчика`}:{x:context.mainMarker[0],z:context.mainMarker[1],label:'Сначала восстанови питание для передатчика.'};
    }
    if(!part && !context.clinic?.solved){const route=routeForOptional('clinic',context);return route?{...route,label:'Для аварийного сигнала: '+route.label}:null;}
  }
  if(kind==='quarantine'){
    const missing=quarantineMissing(context);
    if(missing==='power'){const edge=context.floor===0?null:nextTransition(context.floor,0,context.serviceLift);return edge?{...edge,label:`${edge.label} → восстановить питание`}:{x:context.mainMarker[0],z:context.mainMarker[1],label:'Для карантина сначала восстанови питание.'};}
    const prerequisite={archive:'clinic',history:'medicalCase',gas:'clinicGas',lift:'serviceLift'}[missing];
    if(prerequisite){const route=routeForOptional(prerequisite,context);return route?{...route,label:'Для карантина: '+route.label}:null;}
  }
  if(kind==='circuits' && context.circuits){
    if(!context.powerOn){const edge=context.floor===0?null:nextTransition(context.floor,0,context.serviceLift);return edge?{...edge,label:`${edge.label} → восстановить питание`}:{x:context.mainMarker[0],z:context.mainMarker[1],label:'Сначала восстанови питание для отключения кабелей.'};}
    if(context.circuits.disabled.includes('circuit-cellar')&&context.circuits.disabled.includes('circuit-attic')&&!context.secret?.open){const route=routeForOptional('secret',context);return route?{...route,label:'Для кабеля: '+route.label}:null;}
  }
  if(kind==='serviceLift' && context.serviceLift && !liftReady(context.serviceLift)){
    if(!context.powerOn){const edge=context.floor===0?null:nextTransition(context.floor,0,context.serviceLift);return edge?{...edge,label:`${edge.label} → восстановить питание подъёмника`}:{x:context.mainMarker[0],z:context.mainMarker[1],label:'Сначала восстанови питание подъёмника.'};}
    if(context.serviceLift.yard && !context.secret?.open){const route=routeForOptional('secret',context);return route?{...route,label:'Для подъёмника: '+route.label}:null;}
  }
  if(kind==='watchlights' && context.watchlights){
    if(!context.powerOn){const edge=context.floor===0?null:nextTransition(context.floor,0,context.serviceLift);return edge?{...edge,label:`${edge.label} → восстановить питание датчиков`}:{x:context.mainMarker[0],z:context.mainMarker[1],label:'Сначала восстанови питание для отключения датчиков.'};}
    if(context.watchlights.disabled.includes('watch-yard')&&!context.secret?.open){const route=routeForOptional('secret',context);return route?{...route,label:'Для датчиков: '+route.label}:null;}
  }
  if(kind==='smokeDevice' && context.smokeDevice && context.smokeDevice.parts.includes('smoke-canister') && !context.secret?.open){const route=routeForOptional('secret',context);return route?{...route,label:'Для дымовой завесы: '+route.label}:null;}
  if(kind==='gasMask' && context.gasMask && context.gasMask.parts.includes('mask-shell') && !context.secret?.open){const route=routeForOptional('secret',context);return route?{...route,label:'Для респиратора: '+route.label}:null;}
  if(kind==='medicalCase' && context.medicalCase && !context.secret?.open && context.medicalCase.fragments.includes('case-flood') && context.medicalCase.fragments.includes('case-treatment')){const route=routeForOptional('secret',context);return route?{...route,label:'Для истории пациентки: '+route.label}:null;}
  if((kind==='clinic'||kind==='clinicGas'||kind==='echo') && !context.secret?.open){const route=routeForOptional('secret',context);return route?{...route,label:'Для лечебницы: '+route.label}:null;}
  if(kind==='detector' && context.detector?.parts.length===DETECTOR_PARTS.length && !context.workshop?.claimed) {
    const route=routeForOptional('workshop',context);return route?{...route,label:'Для детектора: '+route.label}:null;
  }
  if(kind==='secret' && context.secret?.clue && !context.secret.open) {
    if(!context.pump?.drained) { const route=routeForOptional('pump',context); return route?{...route,label:'Для старого хода: '+route.label}:null; }
    if(!context.attic?.solved) { const route=routeForOptional('attic',context); return route?{...route,label:'Для старого хода: '+route.label}:null; }
  }
  const goal=optionalGoal(kind,context);
  if(!goal || goal.complete) return goal;
  const {floor,powerOn,mainMarker}=context;
  if(kind==='pump' && context.pump?.valve && !powerOn) {
    if(floor===0) return {x:mainMarker[0],z:mainMarker[1],label:'Сначала восстанови питание для насоса.'};
    const exit=nextTransition(floor,0,context.serviceLift); return {x:exit.x,z:exit.z,label:`${exit.label} → восстановить питание для насоса`};
  }
  if(kind==='nursery' && goal.kind==='nurseryChest' && !context.inventory?.has('blueKey')) {
    if(floor===0)return {x:7,z:-3.55,label:'Для детской сначала найди синий ключ на кухне.'};
    const edge=nextTransition(floor,0,context.serviceLift);return {x:edge.x,z:edge.z,label:`${edge.label} → синий ключ для детской`};
  }
  if(goal.floor===floor) return {x:goal.x,z:goal.z,label:goal.label};
  const edge=nextTransition(floor,goal.floor,context.serviceLift);
  if(!edge) return {complete:true,label:'Маршрут недоступен.'};
  if(edge.from===0 && edge.to===1 && !powerOn) {
    return {x:mainMarker[0],z:mainMarker[1],label:'Сначала восстанови питание, чтобы попасть на второй этаж.'};
  }
  return {x:edge.x,z:edge.z,label:`${edge.label} → ${goal.label}`};
}
