import {test} from 'node:test';import assert from 'node:assert/strict';
import {RESOURCE_GROUPS,RESOURCE_SEED_MAX,validResourceSeed,createResourceShuffler} from '../src/resource-shuffle.js';
function fixtures(){return RESOURCE_GROUPS.flatMap((g,f)=>g.map((id,i)=>({id,floor:f+2,pos:{x:i,z:f},group:{position:{x:i,z:f}}})));}
const layout=items=>items.map(i=>[i.pos.x,i.pos.z]);
test('seeded layouts are stable, reversible and never cross a floor or change a location set',()=>{
 const items=fixtures(),apply=createResourceShuffler(items),original=layout(items);apply(42);const a=layout(items);apply(42);assert.deepEqual(layout(items),a);
 for(let i=0;i<items.length;i++)assert.deepEqual(items[i].group.position,{x:items[i].pos.x,z:items[i].pos.z});
 for(let floor=0;floor<3;floor++)assert.deepEqual(a.slice(floor*3,floor*3+3).map(x=>x[0]).sort(),[0,1,2]);
 apply(0);assert.deepEqual(layout(items),original);apply(43);assert.notDeepEqual(layout(items),a);
});
test('seed validation and missing or cross-floor resources fail safely',()=>{
 assert.ok(validResourceSeed(0));assert.ok(validResourceSeed(RESOURCE_SEED_MAX));for(const v of [-1,1.2,NaN,RESOURCE_SEED_MAX+1,'3'])assert.equal(validResourceSeed(v),false);
 const items=fixtures();assert.throws(()=>createResourceShuffler(items.slice(1)));items[0].floor=6;assert.throws(()=>createResourceShuffler(items));
});

test('seed permutations use only valid location sets across many codes',()=>{
 const items=fixtures(),apply=createResourceShuffler(items),unique=new Set();
 for(let seed=1;seed<=100;seed++){apply(seed);const positions=layout(items);unique.add(JSON.stringify(positions));for(let f=0;f<3;f++)assert.deepEqual(positions.slice(f*3,f*3+3).map(x=>x[0]).sort(),[0,1,2]);}
 assert.ok(unique.size>25);
});
