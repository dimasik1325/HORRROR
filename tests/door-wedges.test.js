import {test} from 'node:test';import assert from 'node:assert/strict';
import {MAX_WEDGES,newWedges,validWedges,collectWedge,toggleWedge} from '../src/door-wedges.js';
test('wedges are collected, hold only ordinary open doors, and return without duplication',()=>{
 let s=newWedges();s=collectWedge(s,'wedge-basement').state;s=collectWedge(s,'wedge-attic').state;
 assert.equal(s.carried,MAX_WEDGES);assert.equal(collectWedge(s,'wedge-yard').event,'full');
 for(const [i,c,e] of [[0,{open:true,visible:true},'locked'],[3,{open:false,visible:true},'closed'],[3,{open:true,visible:false},'blocked'],[3,{open:true,visible:true,monsterNear:true},'danger']])assert.equal(toggleWedge(s,i,c).event,e);
 s=toggleWedge(s,3,{open:true,visible:true}).state;assert.deepEqual(s.doors,[3]);assert.equal(s.carried,1);assert.ok(validWedges(s));
 s=toggleWedge(s,3,{open:true,visible:true}).state;assert.equal(s.carried,2);assert.equal(s.doors.length,0);assert.ok(validWedges(s));
});
test('full inventory prevents retrieval without losing the installed wedge',()=>{
 let s=newWedges();s=collectWedge(s,'wedge-basement').state;s=toggleWedge(s,3,{open:true,visible:true}).state;
 s=collectWedge(s,'wedge-attic').state;s=collectWedge(s,'wedge-yard').state;
 assert.equal(toggleWedge(s,3,{open:true,visible:true}).event,'full');assert.ok(validWedges(s));
 assert.equal(validWedges({...s,doors:[3,3]}),false);assert.equal(validWedges({...s,carried:0}),false);
});
