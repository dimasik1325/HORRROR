import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseCheckpoint,slotKey,backupKey,writeWithBackup,restoreBackup,SAVE_KEY} from '../src/save.js';
const sample = () => ({version:1, player:{x:0,z:6.2,floor:0,yaw:0,pitch:0,stamina:90,sanity:85,battery:50,flashlightOn:true,crouch:false},monster:{x:8,z:6.5,floor:0,active:false,enraged:false},inventory:[],powerOn:false,doors:[false,false],pages:[false,true],scared:[],awakenTimer:20,upperTimer:-1});
const parse = d=>parseCheckpoint(JSON.stringify(d),2,2);
test('checkpoint round trips progress without modifying it',()=>{
  const d=sample(); d.inventory=['blueKey','fuse']; d.powerOn=true; d.doors[1]=true; d.scared=['shadow'];
  assert.deepEqual(parse(d),d);
});
test('rejects corrupted, incompatible, and inconsistent saves',()=>{
  assert.equal(parseCheckpoint('{',2,2),null);
  for (const mutate of [d=>d.version=2,d=>d.player.x=100,d=>d.player.battery=NaN,d=>d.doors.pop(),d=>d.inventory=['other'],d=>d.powerOn=true,d=>d.inventory=['exitKey'],d=>d.scared=['x'],d=>d.distractions=4,d=>d.distractions=-1]) {
    const d=sample(); mutate(d); assert.equal(parse(d),null);
  }
});

test('older checkpoints without distraction count are still accepted',()=>{
  assert.ok(parse(sample()));
  const d=sample(); d.distractions=1; assert.equal(parse(d).distractions,1);
});

test('saves extra areas, collected items and difficulty; rejects invalid additions',()=>{
  const d=sample(); d.player.floor=2; d.monster.floor=4; d.batteries=3; d.collectedExtras=['rec-basement','battery-garage']; d.difficulty='hard';
  assert.deepEqual(parse(d),d);
  d.batteries=4; assert.equal(parse(d),null); d.batteries=1; d.collectedExtras=['unknown']; assert.equal(parse(d),null);
  d.collectedExtras=[]; d.player.floor=5; assert.equal(parse(d),null);
});

test('memory progress is optional, validated and round-trips',()=>{
  const d=sample(); d.seenMemories=['memory-2-1','memory-4-16'];
  assert.deepEqual(parse(d),d);
  d.seenMemories=['memory-2-1','memory-2-1']; assert.equal(parse(d),null);
  d.seenMemories=['not-a-memory']; assert.equal(parse(d),null);
  delete d.seenMemories; assert.deepEqual(parse(d),d);
});

test('supply collection saves and rejects duplicates',()=>{
  const d=sample(); d.collectedExtras=['stone-basement','photo-attic'];
  assert.deepEqual(parse(d),d);
  d.collectedExtras.push('stone-basement'); assert.equal(parse(d),null);
});

test('three independent slots preserve the legacy key and validate dates',()=>{
  assert.equal(slotKey(1),SAVE_KEY);
  assert.notEqual(slotKey(2),slotKey(3));
  for(const invalid of [0,4,1.1,'1']) assert.throws(()=>slotKey(invalid),RangeError);
  const d=sample(); d.savedAt=Date.now(); assert.deepEqual(parse(d),d);
  d.savedAt=-1; assert.equal(parse(d),null);
  d.savedAt=8640000000000001; assert.equal(parse(d),null);
});

test('workshop puzzle saves only consistent states, while old saves still load',()=>{
  const d=sample(); assert.ok(parse(d));
  d.workshop={clue:true,progress:2,claimed:false}; assert.deepEqual(parse(d),d);
  d.workshop={clue:true,progress:3,claimed:true}; assert.deepEqual(parse(d),d);
  d.workshop={clue:false,progress:3,claimed:true}; assert.equal(parse(d),null);
  d.workshop={clue:true,progress:2,claimed:true}; assert.equal(parse(d),null);
});

test('garage progress round-trips and old saves remain compatible',()=>{
  const d=sample(); assert.ok(parse(d));
  d.garage={parts:['garage-key'],inspected:true,repaired:false}; assert.deepEqual(parse(d),d);
  d.garage={parts:['garage-key','garage-fuel','garage-spark'],inspected:true,repaired:true}; assert.deepEqual(parse(d),d);
  d.garage={parts:['garage-key'],inspected:true,repaired:true}; assert.equal(parse(d),null);
});

test('radio usage is validated while old saves remain supported',()=>{
  const d=sample(); assert.ok(parse(d)); d.usedRadios=['radio-basement','radio-yard']; assert.deepEqual(parse(d),d);
  d.usedRadios=['radio-yard','radio-yard']; assert.equal(parse(d),null);
  d.usedRadios=['invalid']; assert.equal(parse(d),null);
});

test('valid backups are preserved across failures and restored only on request',()=>{
  const values=new Map(); let failKey=null;
  const storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>{if(key===failKey) throw Error('quota');values.set(key,value);}};
  const validate=raw=>parseCheckpoint(raw,2,2);
  const original=JSON.stringify(sample()), next=JSON.stringify({...sample(),distractions:1});
  writeWithBackup(storage,1,original,validate); assert.equal(storage.getItem(backupKey(1)),null);
  writeWithBackup(storage,1,next,validate); assert.equal(storage.getItem(backupKey(1)),original);
  assert.equal(restoreBackup(storage,1,validate),true); assert.equal(storage.getItem(slotKey(1)),original);
  assert.throws(()=>writeWithBackup(storage,1,'invalid',validate)); assert.equal(storage.getItem(slotKey(1)),original);
  values.set(slotKey(1),'broken'); writeWithBackup(storage,1,next,validate); assert.equal(storage.getItem(backupKey(1)),original);
  failKey=slotKey(1); assert.throws(()=>writeWithBackup(storage,1,original,validate)); assert.equal(storage.getItem(slotKey(1)),next);
  failKey=null; assert.equal(restoreBackup(storage,2,validate),false);
});

test('attic puzzle state round trips without breaking older checkpoints',()=>{
 const d=sample(); assert.ok(parse(d));
 d.attic={clue:true,discs:[1,2,3],solved:true}; assert.deepEqual(parse(d),d);
 d.attic={clue:false,discs:[1,2,3],solved:true}; assert.equal(parse(d),null);
 d.attic={clue:true,discs:[1,2,3],solved:false}; assert.equal(parse(d),null);
 d.attic={clue:true,discs:[1,2,-1],solved:false}; assert.equal(parse(d),null);
});

test('pump and run statistics validate while old saves remain compatible',()=>{
 const d=sample(); assert.ok(parse(d));
 d.pump={valve:true,drained:false}; d.stats={seconds:30,distance:5.5,visited:[0,2],hides:1,throws:0,encounters:2};
 assert.deepEqual(parse(d),d);
 d.pump.drained=true; assert.equal(parse(d),null);
 d.inventory=['blueKey','fuse']; d.powerOn=true; assert.deepEqual(parse(d),d);
 d.stats.visited=[0,0]; assert.equal(parse(d),null);
});

test('personal map pins are optional and validated',()=>{
 const d=sample(); assert.ok(parse(d)); d.mapPins=[null,null,{x:2,z:-4},null,null]; assert.deepEqual(parse(d),d);
 d.mapPins[2]={x:999,z:0}; assert.equal(parse(d),null);
 d.mapPins=[null]; assert.equal(parse(d),null);
});

test('trap states are optional, unique and mutually exclusive',()=>{
 const d=sample(); assert.ok(parse(d)); d.traps={armed:['snare-basement'],spent:['snare-yard']}; assert.deepEqual(parse(d),d);
 d.traps.spent.push('snare-basement'); assert.equal(parse(d),null);
});

test('secret hatch is rejected when its prerequisites are inconsistent',()=>{
 const d=sample(); assert.ok(parse(d)); d.secret={clue:true,open:true}; assert.equal(parse(d),null);
 d.inventory=['blueKey','fuse']; d.powerOn=true; d.pump={valve:true,drained:true}; d.attic={clue:true,discs:[1,2,3],solved:true}; assert.deepEqual(parse(d),d);
});

test('optional map discovery and tracked goal round trip; malformed states rejected',()=>{
 const d=sample();assert.ok(parse(d));d.exploration=[[0,1],[],[12],[],[]];d.mapGoal='garage';assert.deepEqual(parse(d),d);
 d.exploration[0].push(0);assert.equal(parse(d),null);d.exploration[0]=[0];d.mapGoal='bad';assert.equal(parse(d),null);
});

test('barricades must be consistent with collected boards and closed doors',()=>{
 const d=sample();assert.ok(parse(d)); d.doors=[false,false,false,false,false];
 const parse5=x=>parseCheckpoint(JSON.stringify(x),5,2);
 d.barricades={boards:0,collected:['board-basement'],doors:[3]};assert.deepEqual(parse5(d),d);
 d.doors[3]=true;assert.equal(parse5(d),null);d.doors[3]=false;d.barricades.boards=2;assert.equal(parse5(d),null);
});

test('defensive flash progress is optional, persisted and validated',()=>{
 const d=sample();assert.ok(parse(d));
 d.flashDevice={parts:['flash-lens','flash-coil','flash-cell'],crafted:true,used:true};assert.deepEqual(parse(d),d);
 d.flashDevice.parts=['flash-lens'];assert.equal(parse(d),null);
 d.flashDevice={parts:['flash-lens','flash-lens'],crafted:false,used:false};assert.equal(parse(d),null);
 d.flashDevice={parts:[],crafted:false,used:true};assert.equal(parse(d),null);
});

test('nursery treasure is backward compatible and validates expanded battery capacity',()=>{
 const d=sample();assert.ok(parse(d));
 d.batteries=4;assert.equal(parse(d),null);
 d.nursery={notes:['nursery-note-1','nursery-note-2','nursery-note-3'],opened:true};assert.deepEqual(parse(d),d);
 d.nursery.opened=false;assert.equal(parse(d),null);
 d.batteries=3;assert.deepEqual(parse(d),d);
 d.nursery={notes:['nursery-note-1'],opened:true};assert.equal(parse(d),null);
});

test('old five-floor saves migrate and tunnel checkpoints require the open hatch',()=>{
 const d=sample();d.mapPins=[null,null,null,null,null];d.exploration=[[],[],[],[],[]];assert.ok(parse(d));
 d.player.floor=5;assert.equal(parse(d),null);
 d.secret={clue:true,open:true,gate:true};d.pump={valve:true,drained:true};d.attic={clue:true,discs:[1,2,3],solved:true};d.inventory=['blueKey','fuse'];d.powerOn=true;
 assert.deepEqual(parse(d),d);d.stats={seconds:0,distance:0,visited:[0,5],hides:0,throws:0,encounters:0};assert.deepEqual(parse(d),d);
 d.secret.gate='yes';assert.equal(parse(d),null);
});

test('tunnel notes are validated and cannot precede opening the hatch',()=>{
 const d=sample();d.tunnelNotes=['tunnel-note-entry'];assert.equal(parse(d),null);
 d.secret={clue:true,open:true};d.pump={valve:true,drained:true};d.attic={clue:true,discs:[1,2,3],solved:true};d.inventory=['blueKey','fuse'];d.powerOn=true;
 assert.deepEqual(parse(d),d);d.tunnelNotes=['tunnel-note-entry','tunnel-note-entry'];assert.equal(parse(d),null);
});

test('tripwire progress is optional but requires a valid opened passage',()=>{
 const d=sample();d.wires={disabled:['wire-entry'],tripped:['wire-bend']};assert.equal(parse(d),null);
 d.secret={clue:true,open:true};d.pump={valve:true,drained:true};d.attic={clue:true,discs:[1,2,3],solved:true};d.inventory=['blueKey','fuse'];d.powerOn=true;
 assert.deepEqual(parse(d),d);d.wires.tripped=['wire-entry'];assert.equal(parse(d),null);
});

test('detector checkpoint preserves charge and cooldown while rejecting impossible upgrades',()=>{
 const d=sample();assert.ok(parse(d));d.detector={parts:['detector-coil','detector-meter'],built:true,remaining:4,cooldown:18};assert.equal(parse(d),null);
 d.workshop={clue:true,progress:3,claimed:true};assert.deepEqual(parse(d),d);
 d.detector.remaining=30;assert.equal(parse(d),null);d.detector.remaining=4;d.detector.cooldown=2;assert.equal(parse(d),null);
});

test('emergency generator use round trips and older saves remain supported',()=>{
 const d=sample();assert.ok(parse(d));d.dynamos=['dynamo-basement'];assert.deepEqual(parse(d),d);
 d.dynamos=['dynamo-basement','dynamo-basement'];assert.equal(parse(d),null);
 d.dynamos=['unknown'];assert.equal(parse(d),null);
});

test('family keepsake is optional in old saves and validates progress',()=>{
 const d=sample();assert.ok(parse(d));d.locket={pieces:['locket-frame'],assembled:false};assert.deepEqual(parse(d),d);
 d.locket.assembled=true;assert.equal(parse(d),null);d.locket.pieces.push('locket-photo');assert.deepEqual(parse(d),d);
 d.locket.pieces=['locket-photo','locket-photo'];assert.equal(parse(d),null);
});

test('player notes round-trip, are optional in older saves, and reject malformed input',()=>{
 const d=sample(); assert.ok(parse(d));
 d.playerNotes=['<b>код</b>','','чердак','','',''];assert.deepEqual(parse(d),d);
 d.playerNotes=['x'.repeat(1001),'','','','',''];assert.equal(parse(d),null);
 d.playerNotes=['','','','',''];assert.equal(parse(d),null);
 d.playerNotes=['','','','','',null];assert.equal(parse(d),null);
});

test('signal puzzle saves valid progress and rejects forged completions while old saves load',()=>{
 const d=sample();assert.ok(parse(d));
 d.signalPuzzle={clues:['signal-attic'],relays:[2,0,1],solved:false};assert.deepEqual(parse(d),d);
 d.signalPuzzle.solved=true;assert.equal(parse(d),null);
 d.signalPuzzle.clues=['signal-attic','signal-basement','signal-yard'];assert.deepEqual(parse(d),d);
 d.signalPuzzle.relays=[0,0,0];assert.equal(parse(d),null);
});

test('floor marks round-trip, validate bounds and accept legacy checkpoints',()=>{
 const d=sample();assert.ok(parse(d));d.chalkMarks=[{floor:0,x:0,z:6,yaw:1.5},{floor:3,x:-5,z:2,yaw:0}];
 assert.deepEqual(parse(d),d);d.chalkMarks[0].x=100;assert.equal(parse(d),null);
 d.chalkMarks=[{floor:5,x:0,z:0,yaw:0}];assert.equal(parse(d),null);
 d.chalkMarks=[{floor:0,x:0,z:0,yaw:10}];assert.equal(parse(d),null);
 d.chalkMarks=[{floor:0,x:0,z:0,yaw:0,type:'danger'}];assert.deepEqual(parse(d),d);
 d.chalkMarks[0].type='invalid';assert.equal(parse(d),null);
});

test('powered work lights round-trip while legacy and unpowered states are validated',()=>{
 const d=sample();assert.ok(parse(d));d.workLights=['light-basement'];assert.equal(parse(d),null);
 d.powerOn=true;d.inventory=['fuse'];assert.deepEqual(parse(d),d);
 d.workLights.push('light-basement');assert.equal(parse(d),null);
 d.workLights=['unknown'];assert.equal(parse(d),null);
});

test('clock crafting and cooldown survive saves; incomplete or forged states are rejected',()=>{
 const d=sample();assert.ok(parse(d));d.clockDecoy={parts:['clock-spring','clock-bell','clock-gears'],crafted:true,cooldown:13};assert.deepEqual(parse(d),d);
 d.clockDecoy.parts.pop();assert.equal(parse(d),null);
 d.clockDecoy={parts:[],crafted:false,cooldown:1};assert.equal(parse(d),null);
 d.clockDecoy={parts:['clock-spring','clock-spring'],crafted:false,cooldown:0};assert.equal(parse(d),null);
});

test('chronicle round-trips and legacy saves load; malformed events reject the checkpoint',()=>{
 const d=sample();assert.ok(parse(d));d.chronicle=[{id:'blueKey',time:12,floor:0},{id:'floor2',time:22,floor:2}];assert.deepEqual(parse(d),d);
 d.chronicle.push({id:'blueKey',time:23,floor:0});assert.equal(parse(d),null);
 d.chronicle=[{id:'<script>',time:1,floor:0}];assert.equal(parse(d),null);
});

test('stash state is validated and old saves remain compatible',async()=>{
 const {newStashes}=await import('../src/supply-stashes.js');const d=sample();assert.ok(parse(d));
 d.stashes=newStashes();d.stashes['stash-basement'].stones=2;assert.deepEqual(parse(d),d);
 d.stashes['stash-basement'].stones=999;assert.equal(parse(d),null);
});

test('grounding cooldown round-trips and old checkpoints remain valid',()=>{
 const d=sample();assert.ok(parse(d));d.grounding={cooldown:89.5};assert.deepEqual(parse(d),d);
 d.grounding={cooldown:91};assert.equal(parse(d),null);d.grounding={cooldown:-1};assert.equal(parse(d),null);
});

test('wedges, alarms and charger are bounded, cross-checked and legacy-compatible',async()=>{
 const {newWedges}=await import('../src/door-wedges.js'),{newMotionAlarms}=await import('../src/motion-alarms.js'),{newRecharger}=await import('../src/battery-recharger.js');
 const d=sample();assert.ok(parse(d));d.wedges=newWedges();d.motionAlarms=newMotionAlarms();d.recharger=newRecharger();assert.deepEqual(parse(d),d);
 d.wedges={carried:0,collected:['wedge-basement'],doors:[1]};d.doors[1]=true;assert.deepEqual(parse(d),d);
 d.doors[1]=false;assert.equal(parse(d),null);d.doors[1]=true;
 d.motionAlarms={spare:1,spent:0,armed:[{floor:5,x:0,z:0}]};assert.equal(parse(d),null);
 d.motionAlarms=newMotionAlarms();d.recharger={empty:0,cycles:1,ready:true};assert.equal(parse(d),null);
 d.inventory=['fuse'];d.powerOn=true;assert.deepEqual(parse(d),d);
});

test('new clinic progress is validated and requires the tunnel; old checkpoints still load',async()=>{
 const {newClinic}=await import('../src/clinic.js');const {newPlayerNotes,normalizePlayerNotes}=await import('../src/player-notes.js');
 const d=sample();d.clinic=newClinic();d.playerNotes=newPlayerNotes().slice(0,6);assert.deepEqual(parse(d),d);
 assert.equal(normalizePlayerNotes(d.playerNotes).length,7);
 d.clinic.notes=['clinic-note-1'];assert.equal(parse(d),null);
 d.secret={clue:true,open:true};d.pump={valve:true,drained:true};d.powerOn=true;d.inventory=['fuse'];
 d.attic={clue:true,discs:[1,2,3],solved:true};
 // Use the canonical attic solution rather than an invented unlock state.
 const {ATTIC_SOLUTION}=await import('../src/attic-puzzle.js');d.attic.discs=[...ATTIC_SOLUTION];
 assert.deepEqual(parse(d),d);d.player.floor=6;assert.deepEqual(parse(d),d);
 d.clinic.solved=true;assert.equal(parse(d),null);d.clinic=newClinic();d.secret.open=false;assert.equal(parse(d),null);
});

test('rescue quest is optional and rejects forged prerequisite states',async()=>{
 const {newRescue}=await import('../src/rescue-call.js');const d=sample();d.rescue=newRescue();assert.deepEqual(parse(d),d);
 d.rescue.parts=['rescue-coil'];assert.deepEqual(parse(d),d);d.rescue.parts.push('rescue-mic');assert.equal(parse(d),null);
 d.secret={clue:true,open:true};d.pump={valve:true,drained:true};d.powerOn=true;d.inventory=['fuse'];
 const {ATTIC_SOLUTION}=await import('../src/attic-puzzle.js');d.attic={clue:true,discs:[...ATTIC_SOLUTION],solved:true};assert.deepEqual(parse(d),d);
 d.rescue.called=true;assert.equal(parse(d),null);
 const {newClinic,CLINIC_NOTES,CLINIC_ANSWER}=await import('../src/clinic.js');d.clinic={...newClinic(),notes:CLINIC_NOTES.map(n=>n.id),dials:[...CLINIC_ANSWER],solved:true};assert.deepEqual(parse(d),d);
});

test('music memory checkpoints preserve completed rounds and reject inaccessible progress',async()=>{
 const {newEcho}=await import('../src/echo-memory.js');const d=sample();d.echo=newEcho();assert.deepEqual(parse(d),d);
 d.echo={round:1,solved:false};assert.equal(parse(d),null);d.echo={round:0,solved:true};assert.equal(parse(d),null);
 d.secret={clue:true,open:true};d.pump={valve:true,drained:true};d.powerOn=true;d.inventory=['fuse'];
 const {ATTIC_SOLUTION}=await import('../src/attic-puzzle.js');d.attic={clue:true,discs:[...ATTIC_SOLUTION],solved:true};
 d.echo={round:1,solved:false};assert.deepEqual(parse(d),d);d.echo={round:3,solved:true};assert.deepEqual(parse(d),d);
});

test('medical case saves reject forged sequences and require the old tunnel when needed',async()=>{
 const {CASE_ANSWER,newMedicalCase}=await import('../src/medical-case.js');const d=sample();d.medicalCase=newMedicalCase();assert.deepEqual(parse(d),d);
 d.medicalCase.fragments=CASE_ANSWER.slice(0,2);assert.deepEqual(parse(d),d);d.medicalCase.fragments.push(CASE_ANSWER[2]);assert.equal(parse(d),null);
 d.secret={clue:true,open:true};d.pump={valve:true,drained:true};d.powerOn=true;d.inventory=['fuse'];
 const {ATTIC_SOLUTION}=await import('../src/attic-puzzle.js');d.attic={clue:true,discs:[...ATTIC_SOLUTION],solved:true};
 d.medicalCase.sequence=[CASE_ANSWER[0]];assert.deepEqual(parse(d),d);
 d.medicalCase.sequence=[CASE_ANSWER[1]];assert.equal(parse(d),null);
 d.medicalCase.sequence=[...CASE_ANSWER];d.medicalCase.solved=true;assert.deepEqual(parse(d),d);
});

test('contract checkpoints validate actual actions and migrate old games without a contract',async()=>{
 const d=sample();assert.ok(parse(d));d.stats={seconds:20,distance:1,visited:[0],hides:1,throws:2,encounters:0};
 d.contract={id:'noHiding',violations:1};assert.deepEqual(parse(d),d);d.contract.violations=0;assert.equal(parse(d),null);
 d.contract={id:'noStones',violations:2};assert.deepEqual(parse(d),d);d.contract.violations=0;assert.equal(parse(d),null);
 d.contract={id:'noCells',violations:1};assert.deepEqual(parse(d),d);d.contract.id='forged';assert.equal(parse(d),null);
});

test('service lift cannot be forged without power or a route to the clinic',async()=>{
 const d=sample();d.serviceLift={yard:false,clinic:false};assert.deepEqual(parse(d),d);
 d.serviceLift.yard=true;assert.equal(parse(d),null);d.powerOn=true;d.inventory=['fuse'];assert.deepEqual(parse(d),d);
 d.serviceLift.clinic=true;assert.equal(parse(d),null);
 d.secret={clue:true,open:true};d.pump={valve:true,drained:true};const {ATTIC_SOLUTION}=await import('../src/attic-puzzle.js');d.attic={clue:true,discs:[...ATTIC_SOLUTION],solved:true};
 assert.deepEqual(parse(d),d);d.serviceLift.clinic='true';assert.equal(parse(d),null);
});

test('electrical hazards require power and tunnel access and preserve cooldown',async()=>{
 const d=sample();d.circuits={disabled:[],nextShock:0};assert.deepEqual(parse(d),d);
 d.circuits.disabled=['circuit-cellar'];assert.equal(parse(d),null);d.powerOn=true;d.inventory=['fuse'];assert.deepEqual(parse(d),d);
 d.circuits.disabled.push('circuit-tunnel');assert.equal(parse(d),null);
 d.secret={clue:true,open:true};d.pump={valve:true,drained:true};const {ATTIC_SOLUTION}=await import('../src/attic-puzzle.js');d.attic={clue:true,discs:[...ATTIC_SOLUTION],solved:true};d.circuits.nextShock=42;
 assert.deepEqual(parse(d),d);d.circuits.nextShock=NaN;assert.equal(parse(d),null);
});

test('door listening cooldown is optional, preserved and strictly validated',()=>{
 const old=sample();assert.ok(parse(old));const d=sample();d.listening={cooldown:12.5};assert.deepEqual(parse(d),d);
 for(const value of [null,{cooldown:-1},{cooldown:21},{cooldown:'1'},{cooldown:1,extra:true}]){d.listening=value;assert.equal(parse(d),null);}
});

test('guardian notebook round-trips, validates regions and does not fabricate old progress',()=>{
 const d=sample();assert.ok(parse(d));d.guardianStudy=['house','grounds'];assert.deepEqual(parse(d),d);
 for(const value of [null,['house','house'],['invalid']]){d.guardianStudy=value;assert.equal(parse(d),null);}
 d.guardianStudy=['depths'];assert.equal(parse(d),null);
});

test('walking plans validate bounds and accept legacy saves',()=>{
 const d=sample();assert.ok(parse(d));d.itinerary=Array.from({length:7},()=>[]);d.itinerary[2]=[{x:1,z:2}];assert.deepEqual(parse(d),d);
 d.itinerary[2]=[{x:100,z:2}];assert.equal(parse(d),null);d.itinerary=Array.from({length:6},()=>[]);assert.equal(parse(d),null);
});


test('respirator saves validate state and tunnel access; legacy saves remain valid',async()=>{
 const {newGasMask,collectMaskItem,useMaskBench,MASK_PARTS}=await import('../src/gas-mask.js');
 const {ATTIC_SOLUTION}=await import('../src/attic-puzzle.js');
 const d=sample();assert.ok(parse(d));let mask=newGasMask();mask=collectMaskItem(mask,MASK_PARTS[0].id);d.gasMask=mask;assert.deepEqual(parse(d).gasMask,mask);
 mask=collectMaskItem(mask,MASK_PARTS[1].id);d.gasMask=mask;assert.equal(parse(d),null);
 d.secret={clue:true,open:true};d.pump={valve:true,drained:true};d.attic={clue:true,discs:[...ATTIC_SOLUTION],solved:true};d.inventory=['fuse'];d.powerOn=true;
 d.gasMask=useMaskBench(mask,{monsterNear:false}).state;assert.deepEqual(parse(d).gasMask,d.gasMask);
 d.gasMask.active=true;d.gasMask.charge=0;assert.equal(parse(d),null);
});

test('obscurant state round-trips including cloud and rejects impossible passage access',async()=>{
 const {newSmokeDevice,collectSmokePart,craftSmokeDevice,releaseSmoke,SMOKE_PARTS}=await import('../src/smoke-device.js');
 const {ATTIC_SOLUTION}=await import('../src/attic-puzzle.js');const d=sample();assert.ok(parse(d));
 let s=newSmokeDevice();s=collectSmokePart(s,SMOKE_PARTS[0].id);d.smokeDevice=s;assert.deepEqual(parse(d).smokeDevice,s);
 s=collectSmokePart(s,SMOKE_PARTS[1].id);d.smokeDevice=s;assert.equal(parse(d),null);
 d.secret={clue:true,open:true};d.pump={valve:true,drained:true};d.attic={clue:true,discs:[...ATTIC_SOLUTION],solved:true};d.inventory=['fuse'];d.powerOn=true;
 s=collectSmokePart(s,SMOKE_PARTS[2].id);s=craftSmokeDevice(s,{monsterNear:false}).state;s=releaseSmoke(s,{hidden:false,floor:6,x:0,z:0}).state;d.smokeDevice=s;
 assert.deepEqual(parse(d).smokeDevice,s);d.smokeDevice.cloud.remaining=9;assert.equal(parse(d),null);
});

test('detector progress requires power and access and preserves alarm cooldown',async()=>{
 const {newWatchlights}=await import('../src/watchlights.js'),{ATTIC_SOLUTION}=await import('../src/attic-puzzle.js');const d=sample();assert.ok(parse(d));
 d.watchlights=newWatchlights();d.watchlights.disabled=['watch-yard'];assert.equal(parse(d),null);d.powerOn=true;d.inventory=['fuse'];assert.deepEqual(parse(d).watchlights,d.watchlights);
 d.watchlights.disabled.push('watch-tunnel');assert.equal(parse(d),null);d.secret={clue:true,open:true};d.pump={valve:true,drained:true};d.attic={clue:true,discs:[...ATTIC_SOLUTION],solved:true};d.watchlights.nextAlarm=20;
 assert.deepEqual(parse(d).watchlights,d.watchlights);d.watchlights.nextAlarm=-1;assert.equal(parse(d),null);
});

test('medical doses and cooldown survive checkpoints and inaccessible supplies are rejected',async()=>{
 const {newMedicalKit,collectMedicalSupply}=await import('../src/medical-kit.js'),{ATTIC_SOLUTION}=await import('../src/attic-puzzle.js');const d=sample();assert.ok(parse(d));
 let kit=collectMedicalSupply(newMedicalKit(),'aid-calm-cellar');d.medicalKit=kit;assert.deepEqual(parse(d).medicalKit,kit);
 kit=collectMedicalSupply(kit,'aid-calm-tunnel');d.medicalKit=kit;assert.equal(parse(d),null);
 d.powerOn=true;d.inventory=['fuse'];d.pump={valve:true,drained:true};d.attic={clue:true,discs:[...ATTIC_SOLUTION],solved:true};d.secret={clue:true,open:true};kit.nextUse=42;
 assert.deepEqual(parse(d).medicalKit,kit);d.medicalKit.calm=3;assert.equal(parse(d),null);
});

test('resource shuffle seed is optional for legacy slots and validated for new saves',()=>{
 const d=sample();assert.ok(parse(d));for(const seed of [0,1,12345,2147483647]){d.resourceSeed=seed;assert.equal(parse(d).resourceSeed,seed);}
 for(const seed of [-1,1.5,'42',2147483648]){d.resourceSeed=seed;assert.equal(parse(d),null);}
});


test('personal tasks are optional for old saves and validate all references',()=>{
 const d=sample();assert.ok(parse(d));d.personalTasks={nextId:2,tracked:1,items:[{id:1,title:'Вернуться',floor:2,point:{x:0,z:2},done:false}]};assert.deepEqual(parse(d),d);
 d.personalTasks.items[0].done=true;assert.equal(parse(d),null);d.personalTasks.tracked=null;assert.deepEqual(parse(d),d);d.personalTasks.items[0].title='<img>';assert.deepEqual(parse(d),d);
});


test('shelter survey is optional, round-trips and rejects duplicate or unknown sites',()=>{
 const d=sample();assert.ok(parse(d));d.shelterSurvey=[2,4,3];assert.deepEqual(parse(d),d);d.shelterSurvey=[2,2];assert.equal(parse(d),null);d.shelterSurvey=[1];assert.equal(parse(d),null);
});

test('yard course validates timestamps and retains backward compatibility',()=>{
 const d=sample();assert.ok(parse(d));d.stats={seconds:12,distance:0,visited:[0],hides:0,throws:0,encounters:0};d.yardTrial={status:'active',stage:1,deadline:100};assert.deepEqual(parse(d),d);
 for(const deadline of [12,102.1,-1]){d.yardTrial.deadline=deadline;assert.equal(parse(d),null);}d.yardTrial={status:'complete',stage:3,deadline:0};assert.deepEqual(parse(d),d);
});

test('dark challenge begins with flashlight off and inconsistent saves are rejected',()=>{
 const d=sample();d.contract={id:'noLight',violations:0};assert.equal(parse(d),null);d.player.flashlightOn=false;assert.deepEqual(parse(d),d);
 d.player.flashlightOn=true;d.contract.violations=1;assert.deepEqual(parse(d),d);
 for(const id of ['noSprint','noAid']){d.contract={id,violations:0};assert.deepEqual(parse(d),d);d.contract.violations=1;assert.deepEqual(parse(d),d);}
});
