import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mapMarkers} from '../src/map-markers.js';
test('overlays are opt-in, floor-specific, exclude used or collected objects',()=>{
 const mk=(id,kind,floor=2,taken=false)=>({id,kind,floor,taken,pos:{x:1,z:2}});
 const items=[mk('bat','battery'),mk('taken','battery',2,true),mk('other','battery',3),mk('stone','stoneSupply'),mk('radio','radio'),mk('memory','memory'),mk('read','memory'),mk('rec','recording')];
 const ctx={floor:2,category:'none',seenMemories:new Set(['read']),usedRadios:new Set(['radio'])};
 assert.deepEqual(mapMarkers(items,ctx),[]);
 assert.deepEqual(mapMarkers(items,{...ctx,category:'resources'}).map(v=>v.id),['bat','stone']);
 assert.deepEqual(mapMarkers(items,{...ctx,category:'story'}).map(v=>v.id),['memory','rec']);
 assert.deepEqual(mapMarkers(items,{...ctx,category:'resources',floor:3}).map(v=>v.id),['other']);
});

test('optional resources overlay marks only active alarm wires',()=>{
 const items=[{id:'live',kind:'tripwire',floor:5,pos:{x:0,z:2},taken:false},{id:'off',kind:'tripwire',floor:5,pos:{x:3,z:-6},taken:true}];
 const ctx={floor:5,category:'resources',seenMemories:new Set(),usedRadios:new Set()};
 assert.deepEqual(mapMarkers(items,ctx).map(m=>m.id),['live']);assert.deepEqual(mapMarkers(items,{...ctx,category:'none'}),[]);
});

test('resource overlay marks only unused generators',()=>{
 const items=[{id:'a',kind:'dynamo',floor:2,pos:{x:1,z:2},taken:false},{id:'b',kind:'dynamo',floor:2,pos:{x:3,z:4},taken:true}];
 assert.deepEqual(mapMarkers(items,{floor:2,category:'resources',seenMemories:new Set(),usedRadios:new Set()}).map(m=>m.id),['a']);
});

test('map overlay legend uses readable symbols and counts without relying on color',async()=>{
 const {mapMarkerLegend}=await import('../src/map-markers.js');
 const items=[{id:'a',kind:'battery',floor:2,pos:{x:1,z:1}},{id:'b',kind:'battery',floor:2,pos:{x:2,z:1}},{id:'c',kind:'dynamo',floor:2,pos:{x:3,z:1}},{id:'d',kind:'memory',floor:2,pos:{x:4,z:1}}];
 const ctx={floor:2,category:'resources',seenMemories:new Set(),usedRadios:new Set()};
 const markers=mapMarkers(items,ctx);
 assert.equal(mapMarkerLegend(markers),'Б — батарейки: 2 · Г — генераторы: 1');
 assert.equal(mapMarkerLegend([]),'');assert.ok(markers.every(m=>m.symbol&&m.label));
});

test('work lights appear in the optional resource overlay with a distinct label',async()=>{
 const {mapMarkerLegend}=await import('../src/map-markers.js');
 const items=[{id:'light-basement',kind:'workLight',floor:2,pos:{x:1,z:1}}];
 const ctx={floor:2,category:'resources',seenMemories:new Set(),usedRadios:new Set()};
 const markers=mapMarkers(items,ctx);assert.equal(markers.length,1);assert.match(mapMarkerLegend(markers),/Л — рабочие лампы: 1/);
 assert.deepEqual(mapMarkers(items,{...ctx,category:'none'}),[]);
});

test('personal cache appears on the resource overlay with its own label',async()=>{
 const {mapMarkerLegend}=await import('../src/map-markers.js');const items=[{id:'stash-basement',kind:'stash',floor:2,pos:{x:9,z:5}}];
 const ctx={floor:2,category:'resources',seenMemories:new Set(),usedRadios:new Set()};
 const marks=mapMarkers(items,ctx);assert.equal(marks.length,1);assert.match(mapMarkerLegend(marks),/Т — личные тайники: 1/);
 assert.deepEqual(mapMarkers(items,{...ctx,floor:3}),[]);
});

test('clinic overlay distinguishes unread records and gas valves on the clinic floor',()=>{
 const items=[{id:'v',kind:'clinicValve',floor:6,pos:{x:6,z:3}},{id:'n',kind:'clinicNote',floor:6,pos:{x:-7,z:3}},{id:'read',kind:'clinicNote',floor:6,taken:true,pos:{x:7,z:-4}}];
 const ctx={floor:6,category:'resources',seenMemories:new Set(),usedRadios:new Set()};
 assert.deepEqual(mapMarkers(items,ctx).map(x=>x.id),['v']);
 assert.equal(mapMarkers(items,ctx)[0].symbol,'У');
 assert.deepEqual(mapMarkers(items,{...ctx,category:'story'}).map(x=>x.id),['n']);
 assert.deepEqual(mapMarkers(items,{...ctx,floor:5}),[]);
});
