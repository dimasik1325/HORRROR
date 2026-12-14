import {test} from 'node:test';import assert from 'node:assert/strict';
import {newMotionAlarms,validMotionAlarms,toggleMotionAlarm,tripMotionAlarm,ALARM_COUNT} from '../src/motion-alarms.js';
const position={hidden:false,floor:2,x:0,z:0,monsterNear:false,visible:()=>true};
test('portable alarms can be placed and retrieved without bypassing walls or creating extra units',()=>{
 let s=newMotionAlarms();assert.ok(validMotionAlarms(s));
 assert.equal(toggleMotionAlarm(s,{...position,hidden:true}).event,'hidden');assert.equal(toggleMotionAlarm(s,{...position,monsterNear:true}).event,'danger');
 let r=toggleMotionAlarm(s,position);s=r.state;assert.equal(r.event,'placed');assert.equal(s.spare,ALARM_COUNT-1);
 assert.equal(toggleMotionAlarm(s,{...position,visible:()=>false}).event,'blocked');
 r=toggleMotionAlarm(s,position);assert.equal(r.event,'removed');assert.equal(r.state.spare,ALARM_COUNT);assert.ok(validMotionAlarms(r.state));
});
test('only a nearby Guardian on the matching floor trips an alarm, once',()=>{
 const placed=toggleMotionAlarm(newMotionAlarms(),position).state;
 assert.equal(tripMotionAlarm(placed,{floor:3,x:0,z:0}).alarm,null);assert.equal(tripMotionAlarm(placed,{floor:2,x:3,z:0}).alarm,null);
 const fired=tripMotionAlarm(placed,{floor:2,x:.2,z:0});assert.ok(fired.alarm);assert.equal(fired.state.spent,1);assert.equal(fired.state.spare,1);assert.ok(validMotionAlarms(fired.state));
 assert.equal(tripMotionAlarm(fired.state,{floor:2,x:0,z:0}).alarm,null);
});
test('rejects forged inventories, duplicated or out-of-bounds alarms',()=>{
 for(const bad of [{spare:2,armed:[],spent:1},{spare:1,armed:[{floor:2,x:NaN,z:0}],spent:0},{spare:0,spent:0,armed:[{floor:0,x:0,z:0},{floor:0,x:0,z:0}]},{spare:1,armed:[{floor:7,x:0,z:0}],spent:0}])assert.equal(validMotionAlarms(bad),false);
});
