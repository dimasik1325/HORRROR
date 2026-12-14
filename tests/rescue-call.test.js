import {test} from 'node:test';import assert from 'node:assert/strict';
import {newRescue,validRescue,collectRescuePart,startRescueCall,tickRescueCall,RESCUE_PARTS,RESCUE_SECONDS} from '../src/rescue-call.js';
const context={powerOn:true,archiveSolved:true,monsterNear:false};
test('transmitter requires both pieces, power and archive; call completes in active time',()=>{
 let s=newRescue();assert.ok(validRescue(s));assert.equal(startRescueCall(s,null,context).event,'parts');
 for(const p of RESCUE_PARTS)s=collectRescuePart(s,p.id);
 assert.equal(startRescueCall(s,null,{...context,powerOn:false}).event,'power');
 assert.equal(startRescueCall(s,null,{...context,archiveSolved:false}).event,'archive');
 assert.equal(startRescueCall(s,null,{...context,monsterNear:true}).event,'danger');
 const start=startRescueCall(s,null,context);assert.equal(start.event,'started');assert.equal(startRescueCall(s,start.active,context).event,'busy');
 const partial=tickRescueCall(s,start.active,RESCUE_SECONDS-1);assert.equal(partial.state.called,false);assert.equal(partial.active.remaining,1);
 const finish=tickRescueCall(partial.state,partial.active,1);assert.equal(finish.event,'called');assert.ok(validRescue(finish.state));
 assert.equal(startRescueCall(finish.state,null,context).event,'called');
});
test('rejects duplicated, forged or impossible transmitter progress',()=>{
 const s=newRescue();assert.equal(collectRescuePart(s,'bad'),s);
 for(const bad of [null,{...s,called:true},{parts:['rescue-coil','rescue-coil'],called:false},{parts:['evil'],called:false},{...s,extra:true}])assert.equal(validRescue(bad),false);
});
