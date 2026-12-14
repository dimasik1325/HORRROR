import {test} from 'node:test';import assert from 'node:assert/strict';
import {WATCHLIGHTS,WATCH_PERIOD,WATCH_COOLDOWN,newWatchlights,validWatchlights,watchAngle,watchSees,stepWatchlights,disableWatchlight} from '../src/watchlights.js';
test('rotating detector checks power, floor, motion, crouch, cone and unobstructed line',()=>{
 const c=WATCHLIGHTS[0],input={floor:c.floor,position:{x:c.x,z:c.z+3},seconds:0,powerOn:true,disabled:[],hidden:false,crouch:false,moving:true,visible:()=>true};
 assert.equal(watchAngle(c,WATCH_PERIOD),2*Math.PI);assert.ok(watchSees(c,input));
 for(const change of [{powerOn:false},{floor:0},{hidden:true},{crouch:true},{moving:false},{seconds:WATCH_PERIOD/2},{visible:()=>false},{disabled:[c.id]},{position:{x:c.x,z:c.z+6}}])assert.equal(watchSees(c,{...input,...change}),false);
});
test('detector alarm cooldown is persistent and deactivation requires safety and power',()=>{
 const c=WATCHLIGHTS[0],input={floor:c.floor,position:{x:c.x,z:c.z+3},seconds:0,powerOn:true,hidden:false,crouch:false,moving:true,visible:()=>true};let s=newWatchlights();
 const first=stepWatchlights(s,input);assert.equal(first.alarm.id,c.id);s=first.state;assert.equal(s.nextAlarm,WATCH_COOLDOWN);assert.ok(validWatchlights(s));
 assert.equal(stepWatchlights(s,{...input,seconds:1}).alarm,null);assert.equal(disableWatchlight(s,c.id,{powerOn:false,monsterNear:false}).event,'power');
 assert.equal(disableWatchlight(s,c.id,{powerOn:true,monsterNear:true}).event,'danger');s=disableWatchlight(s,c.id,{powerOn:true,monsterNear:false}).state;
 assert.equal(disableWatchlight(s,c.id,{powerOn:true,monsterNear:false}).event,'disabled');assert.equal(stepWatchlights(s,{...input,seconds:24}).alarm,null);
});
test('invalid saved detector states cannot invent progress or cooldowns',()=>{
 const s=newWatchlights();for(const bad of [null,{...s,disabled:['x']},{...s,disabled:['watch-yard','watch-yard']},{...s,nextAlarm:-1},{...s,nextAlarm:Infinity},{...s,extra:1}])assert.equal(validWatchlights(bad),false);
});
