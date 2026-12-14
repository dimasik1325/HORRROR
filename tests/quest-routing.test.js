import {test} from 'node:test';
import assert from 'node:assert/strict';
import {optionalGoal,routeForOptional} from '../src/quest-routing.js';
import {newGarageState} from '../src/garage-quest.js';
import {newWorkshopState} from '../src/workshop-puzzle.js';

const context=(floor,more={})=>({floor,powerOn:true,mainMarker:[7,-4.5],garage:newGarageState(),workshop:newWorkshopState(),...more});
test('workshop route follows every stage and handles completion',()=>{
  let c=context(0); assert.match(routeForOptional('workshop',c).label,/подвал/i);
  c=context(2); assert.match(routeForOptional('workshop',c).label,/записк/i);
  c.workshop={clue:true,progress:0,claimed:false}; assert.match(optionalGoal('workshop',c).label,/Жёлтый/);
  c.workshop.progress=1; assert.match(optionalGoal('workshop',c).label,/Синий/);
  c.workshop.progress=2; assert.match(optionalGoal('workshop',c).label,/Красный/);
  c.workshop.progress=3; assert.match(optionalGoal('workshop',c).label,/тайник/i);
  c.workshop.claimed=true; assert.ok(routeForOptional('workshop',c).complete);
});
test('garage routes between floors, respects locked stairs and follows saved progress',()=>{
  let c=context(0); assert.match(routeForOptional('garage',c).label,/подвал/i);
  c=context(2); assert.match(routeForOptional('garage',c).label,/Свеча/);
  c.garage.parts=['garage-spark']; assert.match(routeForOptional('garage',c).label,/прихожую/i);
  c=context(0,{powerOn:false,garage:{parts:['garage-spark'],inspected:true,repaired:false}});
  const blocked=routeForOptional('garage',c); assert.match(blocked.label,/питание/); assert.deepEqual([blocked.x,blocked.z],[7,-4.5]);
  c.powerOn=true; assert.match(routeForOptional('garage',c).label,/второй этаж/i);
  c.floor=1; assert.match(routeForOptional('garage',c).label,/чердак/i);
  c.floor=3; assert.match(routeForOptional('garage',c).label,/Ключ от машины/);
  c.garage.parts.push('garage-key'); assert.match(routeForOptional('garage',c).label,/второй этаж/i);
  c.floor=4; assert.match(routeForOptional('garage',c).label,/топлива/i);
  c.garage.parts.push('garage-fuel'); assert.match(routeForOptional('garage',c).label,/Подготовить/);
  c.garage.repaired=true; assert.match(routeForOptional('garage',c).label,/Уехать/);
});

test('defensive flash quest routes to missing parts and bench through floor transitions',async()=>{
 const {newFlashDevice,FLASH_PARTS}=await import('../src/flash-device.js');
 const flashDevice=newFlashDevice();let c=context(0,{flashDevice,powerOn:false});
 assert.match(routeForOptional('flash',c).label,/питание/);
 c.powerOn=true;c.floor=3;assert.match(routeForOptional('flash',c).label,/Линза/);
 flashDevice.parts.push(FLASH_PARTS[0].id);c.floor=4;assert.match(routeForOptional('flash',c).label,/Катушка/);
 flashDevice.parts.push(FLASH_PARTS[1].id);c.floor=2;assert.match(routeForOptional('flash',c).label,/Конденсатор/);
 flashDevice.parts.push(FLASH_PARTS[2].id);assert.match(routeForOptional('flash',c).label,/Собрать/);
 flashDevice.crafted=true;assert.ok(routeForOptional('flash',c).complete);
});

test('nursery route tracks missing notes and guides player to the blue key for the chest',async()=>{
 const {newNursery,NURSERY_NOTES}=await import('../src/nursery.js');
 const nursery=newNursery(), inventory=new Set();let c=context(2,{nursery,inventory});
 assert.match(routeForOptional('nursery',c).label,/записку.*1/);
 nursery.notes=NURSERY_NOTES.map(n=>n.id);c.floor=0;
 assert.match(routeForOptional('nursery',c).label,/синий ключ/);
 inventory.add('blueKey');assert.match(routeForOptional('nursery',c).label,/сундук/i);
 nursery.opened=true;assert.ok(routeForOptional('nursery',c).complete);
});

test('detector route guides part collection and workshop puzzle before assembly',async()=>{
 const {newDetector,DETECTOR_PARTS}=await import('../src/detector.js');
 const detector=newDetector(),c=context(0,{detector,powerOn:false});
 assert.match(routeForOptional('detector',c).label,/питание/);
 detector.parts=DETECTOR_PARTS.map(p=>p.id);c.floor=2;assert.match(routeForOptional('detector',c).label,/записк/i);
 c.workshop={clue:true,progress:3,claimed:true};assert.match(routeForOptional('detector',c).label,/собрать/i);
 detector.built=true;assert.ok(routeForOptional('detector',c).complete);
});

test('family keepsake route guides both pieces, assembly and completed state',async()=>{
 const {newLocket,LOCKET_PIECES}=await import('../src/locket.js');const locket=newLocket(),c=context(2,{locket});
 assert.match(routeForOptional('locket',c).label,/Снимок матери/);
 locket.pieces.push(LOCKET_PIECES[0].id);c.floor=0;c.powerOn=false;assert.match(routeForOptional('locket',c).label,/питание/);
 c.powerOn=true;c.floor=3;assert.match(routeForOptional('locket',c).label,/Рамка медальона/);
 locket.pieces.push(LOCKET_PIECES[1].id);c.floor=4;assert.match(routeForOptional('locket',c).label,/Восстановить медальон/);
 locket.assembled=true;assert.ok(routeForOptional('locket',c).complete);
});

test('signal route follows missing fragments, tuning and receiver across floors',async()=>{
 const {newSignalPuzzle,SIGNAL_CLUES}=await import('../src/signal-puzzle.js');
 const signalPuzzle=newSignalPuzzle(),c=context(2,{signalPuzzle});
 assert.match(routeForOptional('signal',c).label,/Подвал/);
 signalPuzzle.clues.push(...SIGNAL_CLUES.map(p=>p.id));
 assert.match(routeForOptional('signal',c).label,/реле 1/i);
 signalPuzzle.relays=[2,0,0];c.floor=4;assert.match(routeForOptional('signal',c).label,/реле 3/i);
 signalPuzzle.relays=[2,0,1];c.floor=2;assert.match(routeForOptional('signal',c).label,/приёмник/i);
 signalPuzzle.solved=true;assert.ok(routeForOptional('signal',c).complete);
});

test('mechanical clock route points to missing parts then bench across areas',async()=>{
 const {newClockDecoy,CLOCK_PARTS}=await import('../src/clock-decoy.js');
 const clockDecoy=newClockDecoy(),c=context(2,{clockDecoy});
 assert.match(routeForOptional('clock',c).label,/Пружина/);
 clockDecoy.parts.push(CLOCK_PARTS[0].id);c.floor=0;c.powerOn=false;assert.match(routeForOptional('clock',c).label,/питание/);
 c.floor=3;c.powerOn=true;assert.match(routeForOptional('clock',c).label,/Колокольчик/);
 clockDecoy.parts.push(CLOCK_PARTS[1].id);c.floor=4;assert.match(routeForOptional('clock',c).label,/Шестерни/);
 clockDecoy.parts.push(CLOCK_PARTS[2].id);c.floor=2;assert.match(routeForOptional('clock',c).label,/Собрать/);
 clockDecoy.crafted=true;assert.ok(routeForOptional('clock',c).complete);
});

test('clinic guidance follows tunnel prerequisites and tracks valves, clues and dials',async()=>{
 const {newClinic,CLINIC_VALVES,CLINIC_NOTES}=await import('../src/clinic.js');
 const context={floor:0,powerOn:false,mainMarker:[0,0],secret:{clue:false,open:false},clinic:newClinic()};
 assert.match(routeForOptional('clinic',context).label,/лечебницы/);
 context.secret={clue:true,open:true};context.floor=6;
 assert.equal(routeForOptional('clinicGas',context).label,CLINIC_VALVES[0].label);
 assert.equal(routeForOptional('clinic',context).label,CLINIC_NOTES[0].label);
 context.clinic.closed=CLINIC_VALVES.map(v=>v.id);assert.equal(routeForOptional('clinicGas',context).complete,true);
 context.clinic.notes=CLINIC_NOTES.map(n=>n.id);assert.match(routeForOptional('clinic',context).label,/диск 1/);
 context.floor=5;assert.match(routeForOptional('clinic',context).label,/лечебницу/);
});


test('rescue and music routes guide prerequisites, stages, power and completion',async()=>{
 const {newRescue,RESCUE_PARTS,RESCUE_CONSOLE,RESCUE_DOOR}=await import('../src/rescue-call.js');
 const {newEcho,ECHO_PANEL}=await import('../src/echo-memory.js');
 const {newClinic}=await import('../src/clinic.js');
 const c=context(4,{rescue:newRescue(),echo:newEcho(),clinic:newClinic(),secret:{clue:true,open:true}});
 assert.match(routeForOptional('rescue',c).label,/Катушка/);
 c.rescue.parts.push(RESCUE_PARTS[0].id);c.floor=5;assert.match(routeForOptional('rescue',c).label,/Микрофон/);
 c.rescue.parts.push(RESCUE_PARTS[1].id);c.floor=6;c.powerOn=false;assert.match(routeForOptional('rescue',c).label,/питание/);
 c.floor=0;assert.deepEqual([routeForOptional('rescue',c).x,routeForOptional('rescue',c).z],c.mainMarker);
 c.powerOn=true;c.floor=6;assert.match(routeForOptional('rescue',c).label,/архив|запись|лечебниц/i);
 c.clinic.solved=true;assert.equal(routeForOptional('rescue',c).label,RESCUE_CONSOLE.label);
 c.rescue.called=true;assert.equal(routeForOptional('rescue',c).label,RESCUE_DOOR.label);
 assert.equal(routeForOptional('echo',c).label,ECHO_PANEL.label);c.echo={round:3,solved:true};assert.equal(routeForOptional('echo',c).complete,true);
});

test('patient history route tracks all three pieces, tunnel access, reader and completion',async()=>{
 const {newMedicalCase,CASE_FRAGMENTS,CASE_READER}=await import('../src/medical-case.js');
 const c=context(2,{medicalCase:newMedicalCase(),secret:{clue:false,open:false}});
 assert.equal(routeForOptional('medicalCase',c).label,CASE_FRAGMENTS[0].name?`Взять: ${CASE_FRAGMENTS[0].name}`:CASE_FRAGMENTS[0].label);
 c.medicalCase.fragments.push(CASE_FRAGMENTS[0].id);c.floor=3;assert.equal(routeForOptional('medicalCase',c).x,CASE_FRAGMENTS[1].x);
 c.medicalCase.fragments.push(CASE_FRAGMENTS[1].id);assert.match(routeForOptional('medicalCase',c).label,/истории пациентки/);
 c.secret={clue:true,open:true};c.floor=5;assert.equal(routeForOptional('medicalCase',c).x,CASE_FRAGMENTS[2].x);
 c.medicalCase.fragments.push(CASE_FRAGMENTS[2].id);c.floor=6;assert.equal(routeForOptional('medicalCase',c).label,CASE_READER.label);
 c.medicalCase.solved=true;assert.equal(routeForOptional('medicalCase',c).complete,true);
});

test('service lift routes to both controls and becomes a shorter route only when ready',async()=>{
 const {newServiceLift,LIFT_ENDPOINTS}=await import('../src/service-lift.js');const {newClinic}=await import('../src/clinic.js');
 const c=context(0,{serviceLift:newServiceLift(),secret:{clue:false,open:false},clinic:newClinic(),powerOn:false});
 assert.match(routeForOptional('serviceLift',c).label,/питание/);c.powerOn=true;c.floor=4;
 assert.equal(routeForOptional('serviceLift',c).x,LIFT_ENDPOINTS[0].x);
 c.serviceLift.yard=true;assert.match(routeForOptional('serviceLift',c).label,/подъёмника/);
 c.secret={clue:true,open:true};c.floor=6;assert.equal(routeForOptional('serviceLift',c).x,LIFT_ENDPOINTS[1].x);
 c.serviceLift.clinic=true;c.floor=4;assert.equal(routeForOptional('serviceLift',c).complete,true);
 assert.match(routeForOptional('clinicGas',c).label,/Подъёмник.*лечебницу/);
 c.serviceLift.clinic=false;assert.doesNotMatch(routeForOptional('clinicGas',c).label,/Подъёмник/);
});

test('electrical hazard route follows power, disabled controls and tunnel prerequisites',async()=>{
 const {newCircuits,CIRCUITS}=await import('../src/live-circuits.js');const c=context(0,{powerOn:false,circuits:newCircuits(),secret:{clue:false,open:false}});
 assert.match(routeForOptional('circuits',c).label,/питание/);c.powerOn=true;c.floor=2;assert.equal(routeForOptional('circuits',c).x,CIRCUITS[0].x);
 c.circuits.disabled.push(CIRCUITS[0].id);c.floor=3;assert.equal(routeForOptional('circuits',c).x,CIRCUITS[1].x);
 c.circuits.disabled.push(CIRCUITS[1].id);assert.match(routeForOptional('circuits',c).label,/кабеля/);
 c.secret={clue:true,open:true};c.floor=5;assert.equal(routeForOptional('circuits',c).x,CIRCUITS[2].x);
 c.circuits.disabled.push(CIRCUITS[2].id);assert.equal(routeForOptional('circuits',c).complete,true);
});

test('quarantine route explains and follows each independent prerequisite',async()=>{
 const {newClinic}=await import('../src/clinic.js');const {newMedicalCase,CASE_ANSWER}=await import('../src/medical-case.js');const {QUARANTINE_CONSOLE}=await import('../src/quarantine-ending.js');
 const c=context(0,{powerOn:false,secret:{clue:true,open:true},clinic:newClinic(),medicalCase:newMedicalCase(),serviceLift:{yard:true,clinic:true}});
 assert.match(routeForOptional('quarantine',c).label,/питание/);c.powerOn=true;c.floor=6;assert.match(routeForOptional('quarantine',c).label,/карантина/);
 c.clinic={notes:['clinic-note-1','clinic-note-2','clinic-note-3'],dials:[1,2,3],solved:true,closed:[]};assert.match(routeForOptional('quarantine',c).label,/карантина/);
 c.medicalCase={fragments:[...CASE_ANSWER],sequence:[...CASE_ANSWER],solved:true};assert.match(routeForOptional('quarantine',c).label,/вентиль/);
 c.clinic.closed=['clinic-valve-1','clinic-valve-2','clinic-valve-3'];assert.equal(routeForOptional('quarantine',c).x,QUARANTINE_CONSOLE.x);
});


test('respirator route follows parts, locked passage and ward bench',async()=>{
 const {newGasMask}=await import('../src/gas-mask.js');const gasMask=newGasMask();
 const c=context(3,{gasMask,secret:{clue:false,open:false}});
 assert.match(routeForOptional('gasMask',c).label,/Корпус/);
 gasMask.parts.push('mask-shell');assert.match(routeForOptional('gasMask',c).label,/респиратора/);
 c.secret.open=true;c.floor=5;assert.match(routeForOptional('gasMask',c).label,/Фильтр/);
 gasMask.parts.push('mask-filter');c.floor=6;assert.match(routeForOptional('gasMask',c).label,/стол респиратора/);
 gasMask.built=true;assert.ok(routeForOptional('gasMask',c).complete);
});

test('obscurant routing visits parts, passage prerequisite and bench',async()=>{
 const {newSmokeDevice}=await import('../src/smoke-device.js');const smokeDevice=newSmokeDevice();
 const c=context(4,{smokeDevice,secret:{clue:false,open:false}});
 assert.match(routeForOptional('smokeDevice',c).label,/Пустой баллон/);
 smokeDevice.parts.push('smoke-canister');assert.match(routeForOptional('smokeDevice',c).label,/дымовой завесы/);
 c.secret.open=true;c.floor=5;assert.match(routeForOptional('smokeDevice',c).label,/Дымовой состав/);
 smokeDevice.parts.push('smoke-powder');c.floor=6;assert.match(routeForOptional('smokeDevice',c).label,/Запал/);
 smokeDevice.parts.push('smoke-igniter');assert.match(routeForOptional('smokeDevice',c).label,/Собрать дымовую завесу/);
 smokeDevice.crafted=true;assert.ok(routeForOptional('smokeDevice',c).complete);
});

test('movement detector route handles power, passage and completed network',async()=>{
 const {newWatchlights}=await import('../src/watchlights.js');const watchlights=newWatchlights(),c=context(0,{watchlights,powerOn:false,secret:{clue:false,open:false}});
 assert.match(routeForOptional('watchlights',c).label,/питание/);c.powerOn=true;c.floor=4;assert.match(routeForOptional('watchlights',c).label,/Двор/);
 watchlights.disabled.push('watch-yard');assert.match(routeForOptional('watchlights',c).label,/датчиков/);c.secret.open=true;c.floor=5;
 assert.match(routeForOptional('watchlights',c).label,/Старый ход/);watchlights.disabled.push('watch-tunnel');c.floor=6;assert.match(routeForOptional('watchlights',c).label,/Лечебница/);
 watchlights.disabled.push('watch-clinic');assert.ok(routeForOptional('watchlights',c).complete);
});

test('yard trial routes to the start, each point and the return',async()=>{
 const {newYardTrial,YARD_POINTS,YARD_START}=await import('../src/yard-trial.js');let yardTrial=newYardTrial(),c=context(4,{yardTrial});
 assert.deepEqual([routeForOptional('yardTrial',c).x,routeForOptional('yardTrial',c).z],[YARD_START.x,YARD_START.z]);
 yardTrial.status='active';yardTrial.deadline=90;for(let i=0;i<3;i++){yardTrial.stage=i;assert.deepEqual([routeForOptional('yardTrial',c).x,routeForOptional('yardTrial',c).z],[YARD_POINTS[i].x,YARD_POINTS[i].z]);}
 yardTrial.stage=3;assert.match(routeForOptional('yardTrial',c).label,/Вернуться/);yardTrial.status='complete';yardTrial.deadline=0;assert.ok(routeForOptional('yardTrial',c).complete);
 c.floor=0;c.yardTrial=newYardTrial();assert.match(routeForOptional('yardTrial',c).label,/двор/i);
});
