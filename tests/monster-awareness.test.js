import {test} from 'node:test';
import assert from 'node:assert/strict';
import {awarenessStep,resetAwareness,SEARCH_DURATION} from '../src/monster-awareness.js';
const step=(state,overrides={})=>awarenessStep(state,{perceived:false,playerPosition:{x:99,z:99},dt:1,difficulty:'normal',...overrides});

test('monster chases a last observed point and does not follow unseen movement',()=>{
  let r=step({mode:'patrol'},{perceived:true,playerPosition:{x:2,z:3}});
  assert.equal(r.event,'detected'); assert.deepEqual(r.next.lastKnown,{x:2,z:3});
  r=step(r.next,{playerPosition:{x:9,z:8},dt:1});
  assert.equal(r.next.mode,'hunt'); assert.deepEqual(r.next.lastKnown,{x:2,z:3});
  r=step(r.next,{dt:2}); assert.equal(r.event,'searching'); assert.equal(r.next.mode,'search');
  assert.deepEqual(r.next.lastKnown,{x:2,z:3}); assert.equal(r.next.searchTimer,SEARCH_DURATION.normal);
  r=step(r.next,{dt:SEARCH_DURATION.normal}); assert.equal(r.event,'lost'); assert.equal(r.next.mode,'patrol'); assert.equal(r.next.lastKnown,null);
});
test('reacquisition interrupts search; difficulty controls search duration',()=>{
  let r=step({mode:'hunt',lastKnown:{x:1,z:1},loseTimer:0},{dt:3,difficulty:'easy'});
  assert.equal(r.next.searchTimer,SEARCH_DURATION.easy);
  r=step(r.next,{perceived:true,playerPosition:{x:-2,z:6}});
  assert.equal(r.next.mode,'hunt'); assert.deepEqual(r.next.lastKnown,{x:-2,z:6}); assert.equal(r.event,'detected');
  r=step(r.next,{dt:3,difficulty:'hard'}); assert.equal(r.next.searchTimer,SEARCH_DURATION.hard);
});
test('reset removes last known position and timers on load or floor change',()=>{
  const monster={mode:'patrol',lastKnown:{x:5,z:3},loseTimer:2,searchTimer:8}; resetAwareness(monster);
  assert.deepEqual(monster,{mode:'patrol',lastKnown:null,loseTimer:0,searchTimer:0});
});
