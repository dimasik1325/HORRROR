import {test} from 'node:test';import assert from 'node:assert/strict';
import {newExploration,validExploration,explorationCell,revealArea,MAP_COLS,MAP_ROWS} from '../src/exploration.js';
test('exploration reveals nearby cells once and keeps layers independent',()=>{
 const x=newExploration();assert.ok(validExploration(x));assert.equal(revealArea(x,2,{x:0,z:0}),true);assert.equal(x[2].length,9);
 assert.equal(revealArea(x,2,{x:0,z:0}),false);assert.equal(x[0].length,0);
 assert.equal(revealArea(x,2,{x:100,z:0}),false);assert.equal(explorationCell({x:NaN,z:0}),null);
 assert.equal(validExploration([[1,1],[],[],[],[]]),false);assert.equal(validExploration([[MAP_COLS*MAP_ROWS],[],[],[],[]]),false);
});
