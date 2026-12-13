import {test} from 'node:test';import assert from 'node:assert/strict';
import {CLOCK_PARTS,CLOCK_DELAY,CLOCK_RING,CLOCK_COOLDOWN,newClockDecoy,validClockDecoy,collectClockPart,craftClock,useClock,tickClock} from '../src/clock-decoy.js';
const position={hidden:false,floor:2,x:0,z:0};
function crafted(){let s=newClockDecoy();for(const p of CLOCK_PARTS)s=collectClockPart(s,p.id);return craftClock(s).state;}
test('three unique parts can be collected in any order and are required for crafting',()=>{
 let s=newClockDecoy();assert.ok(validClockDecoy(s));assert.equal(craftClock(s).event,'missing');
 for(const p of [...CLOCK_PARTS].reverse())s=collectClockPart(s,p.id);
 s=collectClockPart(s,CLOCK_PARTS[0].id);assert.equal(s.parts.length,3);assert.equal(craftClock(s).event,'crafted');
 assert.equal(craftClock(craftClock(s).state).event,'ready');
 assert.equal(validClockDecoy({...s,crafted:true,cooldown:CLOCK_COOLDOWN+1}),false);
 assert.equal(validClockDecoy({...newClockDecoy(),crafted:true}),false);
});
test('waiting clock can be recovered nearby but not from hiding or another floor',()=>{
 const s=crafted();let result=useClock(s,null,position);assert.equal(result.event,'placed');assert.equal(result.state.cooldown,CLOCK_COOLDOWN);
 assert.equal(useClock(result.state,result.active,{...position,floor:3}).event,'busy');
 assert.equal(useClock(result.state,result.active,{...position,x:2}).event,'busy');
 assert.equal(useClock(result.state,result.active,{...position,visible:false}).event,'busy');
 assert.equal(useClock(result.state,result.active,{...position,hidden:true}).event,'hidden');
 result=useClock(result.state,result.active,position);assert.equal(result.event,'cancelled');assert.equal(result.active,null);assert.equal(result.state.cooldown,0);
});
test('clock rings after active delay, finishes, then enforces remaining cooldown',()=>{
 let result=useClock(crafted(),null,position);let step=tickClock(result.state,result.active,CLOCK_DELAY-1);
 assert.equal(step.active.phase,'waiting');assert.equal(step.active.remaining,1);
 const paused=tickClock(step.state,step.active,0);assert.equal(paused.active.remaining,1);
 step=tickClock(paused.state,paused.active,1);assert.equal(step.event,'ring');assert.equal(step.active.phase,'ringing');
 assert.equal(useClock(step.state,step.active,position).event,'busy');
 step=tickClock(step.state,step.active,CLOCK_RING);assert.equal(step.event,'finished');assert.equal(step.active,null);
 assert.equal(useClock(step.state,null,position).event,'cooldown');
 step=tickClock(step.state,null,CLOCK_COOLDOWN);assert.equal(step.state.cooldown,0);assert.equal(useClock(step.state,null,position).event,'placed');
});
