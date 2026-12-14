import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newMapPins,validMapPins,mapPixelToWorld,setMapPin} from '../src/map-pins.js';
import {NavigationGrid} from '../src/navigation.js';
test('personal marks are floor-specific, validated, and snapped out of obstacles',()=>{
 const grid=new NavigationGrid([{floor:2,minX:-1,maxX:1,minZ:-1,maxZ:1}],2), initial=newMapPins();
 const result=setMapPin(initial,2,{x:0,z:0},grid);
 assert.ok(validMapPins(result)); assert.equal(initial[2],null); assert.notDeepEqual(result[2],{x:0,z:0});
 const [x,z]=grid.toCell(result[2]); assert.equal(grid.cells[grid.id(x,z)],0);
 assert.equal(setMapPin(initial,7,{x:0,z:0},grid),null);
 assert.equal(setMapPin(initial,2,{x:Infinity,z:0},grid),null);
 assert.equal(validMapPins([{x:999,z:0},null,null,null,null]),false);
});
test('canvas coordinates transform consistently and reject margins',()=>{
 assert.deepEqual(mapPixelToWorld(300,425),{x:0,z:0});
 assert.equal(mapPixelToWorld(0,0),null);
});

test('old five-floor marks migrate without changing saved positions',async()=>{
 const {normalizeMapPins}=await import('../src/map-pins.js');
 const old=[{x:0,z:0},null,null,null,null];assert.ok(validMapPins(old));
 const updated=normalizeMapPins(old);assert.equal(updated.length,7);assert.equal(updated[5],null);assert.deepEqual(updated[0],old[0]);
});
