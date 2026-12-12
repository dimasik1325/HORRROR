import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compassDirection} from '../src/compass.js';
test('compass matches camera heading and wraps across full rotations',()=>{
 assert.equal(compassDirection(0),'С');assert.equal(compassDirection(-Math.PI/2),'В');
 assert.equal(compassDirection(Math.PI),'Ю');assert.equal(compassDirection(Math.PI/2),'З');
 assert.equal(compassDirection(-Math.PI/4),'СВ');assert.equal(compassDirection(2*Math.PI),'С');
 assert.equal(compassDirection(NaN),'—');
});
