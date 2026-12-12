import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newPumpState,validPumpState,closePumpValve,operatePump,movementWaterMultiplier} from '../src/pump-quest.js';
import {routeForOptional} from '../src/quest-routing.js';
test('flood drainage requires both the valve and house power and stays completed',()=>{
 let pump=newPumpState(); assert.ok(validPumpState(pump));
 assert.equal(operatePump(pump,false).event,'no-power');
 assert.equal(operatePump(pump,true).event,'open-valve');
 assert.equal(movementWaterMultiplier(2,{x:-5,z:-8},pump),.75);
 assert.equal(movementWaterMultiplier(2,{x:4,z:-8},pump),1);
 assert.equal(movementWaterMultiplier(3,{x:-5,z:-8},pump),1);
 pump=closePumpValve(pump); assert.equal(operatePump(pump,false).event,'no-power');
 const result=operatePump(pump,true); pump=result.state;
 assert.equal(result.event,'success'); assert.ok(validPumpState(pump));
 assert.equal(movementWaterMultiplier(2,{x:-5,z:-8},pump),1);
 assert.equal(operatePump(pump,true).event,'drained');
 assert.equal(validPumpState({valve:false,drained:true}),false);
});
test('drainage route tracks valve, power dependency, control and completion',()=>{
 let pump=newPumpState(),ctx={pump,floor:2,powerOn:false,mainMarker:[-4,4.8]};
 assert.match(routeForOptional('pump',ctx).label,/клапан/);
 ctx.pump=closePumpValve(pump); assert.match(routeForOptional('pump',ctx).label,/питани/);
 ctx.floor=0; assert.match(routeForOptional('pump',ctx).label,/питани/);
 ctx.powerOn=true; ctx.floor=2; assert.match(routeForOptional('pump',ctx).label,/насос/);
 ctx.pump=operatePump(ctx.pump,true).state; assert.equal(routeForOptional('pump',ctx).complete,true);
});
