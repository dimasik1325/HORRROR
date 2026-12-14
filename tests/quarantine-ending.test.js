import {test} from 'node:test';import assert from 'node:assert/strict';
import {quarantineMissing,useQuarantine,tickQuarantine,QUARANTINE_CONFIRM_SECONDS} from '../src/quarantine-ending.js';
const ready={powerOn:true,clinic:{solved:true,closed:['a','b','c']},medicalCase:{solved:true},serviceLift:{yard:true,clinic:true},seconds:10,monsterNear:false};
test('quarantine requires independent story systems, gas safety and both lift ends',()=>{
 for(const [change,reason] of [[{powerOn:false},'power'],[{clinic:{solved:false,closed:[]}},'archive'],[{medicalCase:{solved:false}},'history'],[{clinic:{solved:true,closed:['a']}},'gas'],[{serviceLift:{yard:true,clinic:false}},'lift']])assert.equal(quarantineMissing({...ready,...change}),reason);
 assert.equal(quarantineMissing(ready),null);assert.equal(useQuarantine(null,{...ready,monsterNear:true}).event,'danger');
});
test('irreversible choice requires two interactions, expires or cancels on exit, and can be rearmed',()=>{
 const first=useQuarantine(null,ready);assert.equal(first.event,'armed');assert.equal(first.armed.expires,10+QUARANTINE_CONFIRM_SECONDS);
 assert.ok(tickQuarantine(first.armed,{seconds:15,floor:6,distance:1}));
 for(const change of [{seconds:23,floor:6,distance:1},{seconds:15,floor:5,distance:1},{seconds:15,floor:6,distance:2}])assert.equal(tickQuarantine(first.armed,change),null);
 assert.equal(useQuarantine(first.armed,{...ready,seconds:15}).event,'confirm');
 assert.equal(useQuarantine(first.armed,{...ready,seconds:23}).event,'armed');assert.equal(useQuarantine(first.armed,{...ready,seconds:15,monsterNear:true}).event,'danger');
});
