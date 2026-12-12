import {test} from 'node:test';
import assert from 'node:assert/strict';
import {monsterStepAcoustics} from '../src/acoustics.js';
test('monster step sound has direction, falloff and wall damping',()=>{
  const origin={x:0,z:0};
  assert.equal(monsterStepAcoustics({x:4,z:0},origin,0).direction,'справа');
  assert.equal(monsterStepAcoustics({x:-4,z:0},origin,0).direction,'слева');
  assert.equal(monsterStepAcoustics({x:0,z:-4},origin,0).direction,'впереди');
  assert.equal(monsterStepAcoustics({x:0,z:4},origin,0).direction,'сзади');
  assert.equal(monsterStepAcoustics({x:0,z:-4},origin,Math.PI).direction,'сзади');
  assert.ok(monsterStepAcoustics({x:1,z:0},origin,0).gain>monsterStepAcoustics({x:10,z:0},origin,0).gain);
  assert.ok(monsterStepAcoustics({x:4,z:0},origin,0,true).gain<monsterStepAcoustics({x:4,z:0},origin,0).gain);
  assert.equal(monsterStepAcoustics({x:15,z:0},origin,0).gain,0);
});
