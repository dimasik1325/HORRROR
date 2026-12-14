import {test} from 'node:test';import assert from 'node:assert/strict';
import {NavigationGrid} from '../src/navigation.js';
import {hazardZones,hazardPenaltyGrid,hazardDistance} from '../src/hazard-routing.js';
const state={powerOn:true,watchlights:{disabled:[]},circuits:{disabled:[]},clinic:{closed:[]},pump:{drained:false}};
test('risk snapshots respect floor, power and disabled mechanisms',()=>{
 assert.deepEqual(hazardZones({...state,floor:2}).map(z=>z.id),['circuit-cellar','flood']);
 assert.deepEqual(hazardZones({...state,floor:4}).map(z=>z.id),['watch-yard']);
 assert.equal(hazardZones({...state,floor:6}).length,4);
 assert.equal(hazardZones({...state,floor:4,powerOn:false}).length,0);
 assert.equal(hazardZones({...state,floor:2,pump:{drained:true},circuits:{disabled:['circuit-cellar']}}).length,0);
 assert.equal(hazardZones({...state,floor:6,watchlights:{disabled:['watch-clinic']},clinic:{closed:['clinic-valve-1','clinic-valve-2','clinic-valve-3']}}).length,0);
});
test('weighted route prefers a longer path with less exposure and can enter danger when unavoidable',()=>{
 const grid=new NavigationGrid([],0),start={x:-6,z:0},end={x:6,z:0},zones=[{type:'circle',x:0,z:0,r:2}];
 const normal=grid.search(start,end),safer=grid.search(start,end,false,hazardPenaltyGrid(grid,zones));
 assert.ok(normal.reached&&safer.reached);assert.equal(safer.weighted,true);assert.ok(hazardDistance(start,normal.path,zones)>3);assert.ok(hazardDistance(start,safer.path,zones)<.3);assert.ok(safer.path.length>normal.path.length);
 const inside=grid.search(start,{x:0,z:0},false,hazardPenaltyGrid(grid,zones));assert.ok(inside.reached);assert.ok(hazardDistance(start,inside.path,zones)>0);
});
test('unreachable targets still return a valid partial path without claiming safety',()=>{
 const grid=new NavigationGrid([{floor:0,minX:-.3,maxX:.3,minZ:-16,maxZ:8}],0),zones=[{type:'circle',x:-4,z:0,r:1}];
 const r=grid.search({x:-6,z:0},{x:6,z:0},false,hazardPenaltyGrid(grid,zones));assert.equal(r.reached,false);assert.equal(r.weighted,false);assert.ok(r.path.length>0);
});


test('blocked goal fallback is explicitly not marked as weighted even if nearby',()=>{
 const grid=new NavigationGrid([{floor:0,minX:-.2,maxX:.2,minZ:-.2,maxZ:.2}],0),zones=[{type:'circle',x:1,z:0,r:2}];
 const result=grid.search({x:3,z:0},{x:0,z:0},false,hazardPenaltyGrid(grid,zones));assert.equal(result.weighted,false);
});
