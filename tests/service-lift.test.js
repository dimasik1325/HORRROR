import {test} from 'node:test';import assert from 'node:assert/strict';
import {newServiceLift,validServiceLift,useServiceLift,liftReady,liftTransitions,LIFT_ENDPOINTS} from '../src/service-lift.js';
test('shortcut requires power and separately enabling both accessible ends',()=>{
 let s=newServiceLift();assert.ok(validServiceLift(s));assert.equal(useServiceLift(s,4,{powerOn:false}).event,'power');
 assert.equal(useServiceLift(s,4,{powerOn:true,monsterNear:true}).event,'danger');
 let r=useServiceLift(s,4,{powerOn:true});s=r.state;assert.equal(r.event,'enabled');assert.equal(liftReady(s),false);assert.equal(useServiceLift(s,4,{powerOn:true}).event,'other');
 r=useServiceLift(s,6,{powerOn:true});s=r.state;assert.equal(r.event,'enabled');assert.equal(liftReady(s),true);assert.equal(liftTransitions(s).length,2);
 assert.deepEqual(useServiceLift(s,4,{powerOn:true}).destination,{floor:6,x:LIFT_ENDPOINTS[1].x,z:LIFT_ENDPOINTS[1].z});
 assert.deepEqual(useServiceLift(s,6,{powerOn:true}).destination,{floor:4,x:LIFT_ENDPOINTS[0].x,z:LIFT_ENDPOINTS[0].z});
 assert.equal(useServiceLift(s,7,{powerOn:true}).event,'invalid');assert.equal(useServiceLift(s,6,{powerOn:true,monsterNear:true}).event,'danger');
});
test('validates persistence and hides unavailable edges',()=>{
 assert.deepEqual(liftTransitions(newServiceLift()),[]);
 for(const bad of [null,{yard:false},{yard:'yes',clinic:false},{yard:true,clinic:true,extra:1}])assert.equal(validServiceLift(bad),false);
});
