import {test} from 'node:test';import assert from 'node:assert/strict';
import {newGrounding,validGrounding,startGrounding,tickGrounding,GROUNDING_COOLDOWN,GROUNDING_DURATION,GROUNDING_GAIN} from '../src/grounding.js';
const context={hidden:false,flashlightOn:false,moving:false,sanity:50,floor:2,monsterActive:false,sameFloor:true,monsterMode:'patrol',distance:20};
test('rest requires darkness, stillness and a safe distance from the Guardian',()=>{
 const s=newGrounding();assert.ok(validGrounding(s));
 for(const [change,event] of [[{hidden:true},'hidden'],[{flashlightOn:true},'light'],[{moving:true},'moving'],[{sanity:83},'calm'],[{monsterActive:true,distance:7},'danger'],[{monsterActive:true,monsterMode:'hunt'},'danger'],[{monsterActive:true,monsterMode:'search'},'danger']])assert.equal(startGrounding(s,null,{...context,...change}).event,event);
 assert.equal(startGrounding(s,null,{...context,monsterActive:true,sameFloor:false,distance:1,monsterMode:'hunt'}).event,'start');
});
test('grounding pauses with game time, can be interrupted, heals once and persists cooldown',()=>{
 const started=startGrounding(newGrounding(),null,context);assert.equal(started.event,'start');
 let r=tickGrounding(started.state,started.active,0,context);assert.equal(r.active.remaining,GROUNDING_DURATION);
 r=tickGrounding(r.state,r.active,2,context);assert.equal(r.sanity,50);assert.equal(r.active.remaining,GROUNDING_DURATION-2);
 for(const change of [{moving:true},{hidden:true},{flashlightOn:true},{floor:3},{monsterActive:true,distance:7}]){
  const canceled=tickGrounding(r.state,r.active,1,{...context,...change});assert.equal(canceled.event,'cancel');assert.equal(canceled.sanity,50);assert.equal(canceled.state.cooldown,0);
 }
 r=tickGrounding(r.state,r.active,GROUNDING_DURATION-2,context);assert.equal(r.event,'complete');assert.equal(r.sanity,50+GROUNDING_GAIN);assert.equal(r.state.cooldown,GROUNDING_COOLDOWN);assert.ok(validGrounding(r.state));
 assert.equal(startGrounding(r.state,null,context).event,'cooldown');
 r=tickGrounding(r.state,null,GROUNDING_COOLDOWN+1,context);assert.equal(r.state.cooldown,0);
});
test('cooldown validation rejects malformed state',()=>{
 for(const bad of [null,{},[],{cooldown:-1},{cooldown:91},{cooldown:NaN},{cooldown:0,extra:0}])assert.equal(validGrounding(bad),false);
});
