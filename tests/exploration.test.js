import {test} from 'node:test';import assert from 'node:assert/strict';
import {newExploration,validExploration,explorationCell,revealArea,MAP_COLS,MAP_ROWS} from '../src/exploration.js';
test('exploration reveals nearby cells once and keeps layers independent',()=>{
 const x=newExploration();assert.ok(validExploration(x));assert.equal(revealArea(x,2,{x:0,z:0}),true);assert.equal(x[2].length,9);
 assert.equal(revealArea(x,2,{x:0,z:0}),false);assert.equal(x[0].length,0);
 assert.equal(revealArea(x,2,{x:100,z:0}),false);assert.equal(explorationCell({x:NaN,z:0}),null);
 assert.equal(validExploration([[1,1],[],[],[],[]]),false);assert.equal(validExploration([[MAP_COLS*MAP_ROWS],[],[],[],[]]),false);
});

test('old exploration is copied and extended for the tunnel',async()=>{
 const {normalizeExploration}=await import('../src/exploration.js');const old=[[3],[],[],[],[]];
 const upgraded=normalizeExploration(old);assert.equal(upgraded.length,6);assert.deepEqual(upgraded[0],[3]);
 assert.equal(revealArea(upgraded,5,{x:0,z:0}),true);assert.equal(old.length,5);assert.deepEqual(old[0],[3]);
});
