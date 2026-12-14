import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newChronicle,recordMilestone,validChronicle,filterChronicle,chronicleText,CHRONICLE_EVENTS,CHRONICLE_LIMIT} from '../src/chronicle.js';
test('milestones are unique, bounded to known kinds, ordered by active playtime and filterable',()=>{
 let events=newChronicle();events=recordMilestone(events,'blueKey',61.9,0);events=recordMilestone(events,'floor2',65,2);events=recordMilestone(events,'clock',70,2);
 assert.ok(validChronicle(events));assert.equal(chronicleText(events[0]),'0:01:01 · Нашёл синий ключ');
 assert.equal(recordMilestone(events,'blueKey',100,0),events);assert.equal(recordMilestone(events,'not-real',100,0),events);
 assert.equal(recordMilestone(events,'power',NaN,0),events);assert.equal(recordMilestone(events,'power',100,7),events);
 assert.deepEqual(filterChronicle(events).map(e=>e.id),['clock','floor2','blueKey']);
 assert.deepEqual(filterChronicle(events,'places').map(e=>e.id),['floor2']);
 assert.deepEqual(filterChronicle(events,'quests').map(e=>e.id),['clock']);
 assert.deepEqual(filterChronicle(events,'bad'),[]);assert.equal(events[0].id,'blueKey');
});
test('rejects malformed, forged, duplicate, oversized and out-of-order chronologies',()=>{
 assert.equal(validChronicle(null),false);assert.equal(validChronicle({}),false);
 const e={id:'blueKey',time:1,floor:0};assert.ok(validChronicle([e]));
 for(const bad of [[{...e,extra:'untrusted'}],[{...e,id:'toString'}],[{...e,time:-1}],[{...e,time:1.5}],[{...e,floor:-1}],[e,e],[e,{id:'power',time:0,floor:0}],Array(CHRONICLE_LIMIT+1).fill(e)])assert.equal(validChronicle(bad),false);
 let all=[];for(const id of Object.keys(CHRONICLE_EVENTS))all=recordMilestone(all,id,10,0);
 assert.ok(all.length<=CHRONICLE_LIMIT);assert.ok(validChronicle(all));
});
