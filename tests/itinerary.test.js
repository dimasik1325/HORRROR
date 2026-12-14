import {test} from 'node:test';import assert from 'node:assert/strict';
import {newItinerary,validItinerary,addItineraryStop,removeItineraryStop,reachItineraryStop,itineraryRoute,ITINERARY_LIMIT} from '../src/itinerary.js';
const p=(x,z)=>({x,z});
test('bounded independent floor plans retain order and reject duplicate stops',()=>{
 let s=newItinerary();assert.ok(validItinerary(s));
 for(let i=0;i<ITINERARY_LIMIT;i++){const r=addItineraryStop(s,0,p(i,0));assert.equal(r.event,'added');s=r.state;}
 assert.equal(addItineraryStop(s,0,p(8,0)).event,'full');assert.equal(addItineraryStop(s,1,p(0,0)).event,'added');
 assert.equal(addItineraryStop(s,1,p(100,0)).event,'invalid');assert.equal(addItineraryStop(newItinerary(),9,p(0,0)).event,'invalid');
 let r=addItineraryStop(newItinerary(),0,p(1,1));assert.equal(addItineraryStop(r.state,0,p(1.1,1)).event,'duplicate');
 const prev=s;s=removeItineraryStop(s,0);assert.equal(s[0].length,3);assert.equal(prev[0].length,4);assert.deepEqual(s[1],[]);
});
test('only arrival at first stop on same floor advances',()=>{
 let s=addItineraryStop(newItinerary(),2,p(1,1)).state;s=addItineraryStop(s,2,p(3,1)).state;
 assert.equal(reachItineraryStop(s,0,p(1,1)).event,null);assert.equal(reachItineraryStop(s,2,p(3,1)).event,null);assert.equal(reachItineraryStop(s,2,p(1,1),false).event,null);
 const r=reachItineraryStop(s,2,p(1.1,1));assert.equal(r.event,'reached');assert.deepEqual(r.state[2],[p(3,1)]);assert.equal(s[2].length,2);
});
test('navigation stops at an obstructed leg instead of inventing a route',()=>{
 let calls=0;const grid={search:(from,to)=>{calls++;return {start:0,path:[to],reached:calls!==2}},toPosition:()=>p(0,0)};
 const route=itineraryRoute(grid,p(0,0),[p(1,0),p(2,0),p(3,0)]);assert.equal(route.length,2);assert.equal(route[1].reached,false);assert.equal(calls,2);
});
test('invalid route data and malformed floors are rejected',()=>{
 for(const v of [null,[],Array(7).fill(null),[...newItinerary().slice(0,6),[p(NaN,0)]],[...newItinerary().slice(0,6),[p(1,1),p(1,1)]]])assert.equal(validItinerary(v),false);
});


test('real navigation does not invent a second leg through an impassable wall',async()=>{
 const {NavigationGrid}=await import('../src/navigation.js');
 const grid=new NavigationGrid([{minX:-.2,maxX:.2,minZ:-16,maxZ:8,floor:0}],0);
 const legs=itineraryRoute(grid,p(-2,0),[p(-1,0),p(2,0),p(-3,0)]);
 assert.equal(legs.length,2);assert.equal(legs[0].reached,true);assert.equal(legs[1].reached,false);
});

test('a stop cannot be completed through a closed door despite proximity',async()=>{
 const {hasLineOfSight}=await import('../src/line-of-sight.js');
 const player=p(-.3,0),stop=p(.3,0),wall={minX:-.08,maxX:.08,minZ:-.8,maxZ:.8,floor:0};
 const state=addItineraryStop(newItinerary(),0,stop).state;
 assert.equal(reachItineraryStop(state,0,player,hasLineOfSight([wall],0,player,stop)).event,null);
 wall.disabled=true;assert.equal(reachItineraryStop(state,0,player,hasLineOfSight([wall],0,player,stop)).event,'reached');
});
