import {test} from 'node:test';import assert from 'node:assert/strict';
import {beginHideSearch,tickHideSearch,HIDE_SEARCH_SECONDS,HIDE_SEARCH_TIMEOUT,HIDE_SEARCH_RANGE} from '../src/hide-search.js';
const observed={active:true,sameFloor:true,visible:true,perceived:true,graceTimer:0,floor:2,position:{x:2,z:-1}};
const tick={hidden:true,active:true,sameFloor:true,distance:1,visible:true,dt:1};
test('search can begin only when the Guardian can actually see the player hide',()=>{
 const start=beginHideSearch(observed);assert.ok(start);assert.deepEqual([start.floor,start.x,start.z],[2,2,-1]);
 for(const change of [{active:false},{sameFloor:false},{visible:false},{perceived:false},{graceTimer:1},{floor:7},{position:{x:NaN,z:0}}])assert.equal(beginHideSearch({...observed,...change}),null);
});
test('inspection gives a warning and a full five seconds to leave',()=>{
 let s=beginHideSearch(observed),r=tickHideSearch(s,tick);assert.equal(r.event,'inspecting');assert.equal(r.search.remaining,HIDE_SEARCH_SECONDS-1);
 r=tickHideSearch(r.search,{...tick,hidden:false});assert.equal(r.event,'cancel');assert.equal(r.search,null);
 s=beginHideSearch(observed);r=tickHideSearch(s,{...tick,dt:HIDE_SEARCH_SECONDS-.1});assert.equal(r.event,'inspecting');
 r=tickHideSearch(r.search,{...tick,dt:.2});assert.equal(r.event,'found');
});
test('walls, distance, floor changes and timeout do not allow omniscient inspection',()=>{
 let s=beginHideSearch(observed),r=tickHideSearch(s,{...tick,visible:false,dt:3});assert.equal(r.search.remaining,HIDE_SEARCH_SECONDS);
 r=tickHideSearch(r.search,{...tick,distance:HIDE_SEARCH_RANGE,dt:1});assert.equal(r.search.inspecting,false);
 assert.equal(tickHideSearch(r.search,{...tick,sameFloor:false}).event,'cancel');
 assert.equal(tickHideSearch(s,{...tick,distance:20,dt:HIDE_SEARCH_TIMEOUT}).event,'abandoned');
});
